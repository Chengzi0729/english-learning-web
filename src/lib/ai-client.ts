// AI 问答客户端：对接本地 netqa FastAPI 后端（默认 127.0.0.1:8000），解析 SSE 流式事件。
// 事件契约与后端 D:\netqa\backend\app\routers\chat.py 保持一致。
// 线上部署后端时，可通过 VITE_API_BASE 环境变量覆盖为公网后端地址。

export const AI_API_BASE =
  import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api/v1';

/** 后端是否指向本机（默认本地后端）；注入公网后端地址后为 false。 */
export const IS_LOCAL_BACKEND = /^(http:\/\/127\.0\.0\.1|http:\/\/localhost)/.test(AI_API_BASE);

export interface Citation {
  ref: number;
  chunk_id: number;
  source: string;
  text: string;
  url: string;
}

export interface SearchHit {
  title: string;
  link: string;
  snippet: string;
}

export interface RetrievalHit {
  chunk_id: number;
  score: number;
  source: string;
  content: string;
  rank_change: number;
}

export type ChatMode = 'web' | 'kb';

/** 统一 JSON 请求：后端不可达时给出中文提示，非 2xx 时返回状态码。 */
async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let resp: Response;
  try {
    resp = await fetch(url, init);
  } catch {
    throw new Error('无法连接后端服务，请稍后重试。');
  }
  if (!resp.ok) throw new Error(`请求失败（HTTP ${resp.status}）`);
  return (await resp.json()) as T;
}

/** 无返回体的写请求：统一网络错误提示。 */
async function requestVoid(url: string, init?: RequestInit): Promise<void> {
  let resp: Response;
  try {
    resp = await fetch(url, init);
  } catch {
    throw new Error('无法连接后端服务，请稍后重试。');
  }
  if (!resp.ok) throw new Error(`请求失败（HTTP ${resp.status}）`);
}

export interface StreamCallbacks {
  onSession?: (sessionId: number) => void;
  onSearch?: (payload: { hits: SearchHit[]; query: string; notice: string | null }) => void;
  onRetrieval?: (hits: RetrievalHit[]) => void;
  onDelta: (text: string) => void;
  onDone: (payload: { content: string; citations: Citation[] }) => void;
  onError?: (msg: string) => void;
}

interface ChatRequestBody {
  session_id: number | null;
  message: string;
  mode: ChatMode;
  web_search: boolean;
}

/**
 * 发起一轮问答，流式回调更新消息。
 * 后端不可达 / 非 200 时走 onError，由页面展示降级提示。
 */
export async function chatStream(
  sessionId: number | null,
  message: string,
  mode: ChatMode,
  webSearch: boolean,
  cb: StreamCallbacks,
): Promise<void> {
  let resp: Response;
  try {
    resp = await fetch(`${AI_API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: sessionId,
        message,
        mode,
        web_search: webSearch,
      } satisfies ChatRequestBody),
    });
  } catch {
    cb.onError?.('无法连接 AI 后端服务，请稍后重试。');
    return;
  }

  if (!resp.ok || !resp.body) {
    cb.onError?.(`AI 后端返回异常（HTTP ${resp.status}），请稍后重试。`);
    return;
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let finished = false;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });

      let idx: number;
      while ((idx = buf.indexOf('\n\n')) >= 0) {
        const raw = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        const lines = raw.split('\n');
        const event = lines.find((l) => l.startsWith('event:'))?.slice(6).trim() || 'message';
        const dataLine = lines.find((l) => l.startsWith('data:'))?.slice(5).trim();
        if (!dataLine) continue;

        let data: Record<string, unknown>;
        try {
          data = JSON.parse(dataLine);
        } catch {
          continue;
        }

        if (event === 'session') {
          cb.onSession?.(Number(data.session_id));
        } else if (event === 'search') {
          cb.onSearch?.({
            hits: (data.hits as SearchHit[]) || [],
            query: String(data.query || ''),
            notice: (data.notice as string | null) ?? null,
          });
        } else if (event === 'retrieval') {
          cb.onRetrieval?.((data.hits as RetrievalHit[]) || []);
        } else if (event === 'delta') {
          cb.onDelta(String(data.text || ''));
        } else if (event === 'done') {
          finished = true;
          cb.onDone({
            content: String(data.content || ''),
            citations: (data.citations as Citation[]) || [],
          });
        }
      }
    }
  } catch {
    cb.onError?.('AI 回答中途中断，请重新发送问题。');
    return;
  }

  // 流已结束但后端未正常发出 done 事件：按收尾处理，避免页面一直停在“正在思考”。
  if (!finished) {
    cb.onDone({ content: buf.trim() ? '回答生成不完整，请重试。' : '', citations: [] });
  }
}

// ---------- 系统配置（设置页） ----------

export interface AppConfig {
  model_mode: 'api' | 'local';
  deepseek_model: string;
  deepseek_base_url: string;
  deepseek_key_configured: boolean;
  ollama_model: string;
  ollama_base_url: string;
  embedding_model: string;
  reranker_model: string;
  top_k: number;
  alpha: number;
  use_rerank: boolean;
  chunk_size: number;
  chunk_overlap: number;
  search_provider: 'serper' | 'bocha';
  search_api_key_configured: boolean;
}

export interface ConfigPatch {
  model_mode?: 'api' | 'local';
  deepseek_api_key?: string;
  deepseek_base_url?: string;
  deepseek_model?: string;
  ollama_base_url?: string;
  ollama_model?: string;
  search_provider?: 'serper' | 'bocha';
  search_api_key?: string;
  top_k?: number;
  alpha?: number;
  use_rerank?: boolean;
  chunk_size?: number;
  chunk_overlap?: number;
}

/** 读取后端配置（敏感 Key 仅返回是否已配置，不回传明文）。 */
export async function fetchConfig(): Promise<AppConfig> {
  return requestJson<AppConfig>(`${AI_API_BASE}/config`);
}

/** 保存配置到后端；Key 字段留空表示不修改已保存的值。 */
export async function updateConfig(patch: ConfigPatch): Promise<AppConfig> {
  return requestJson<AppConfig>(`${AI_API_BASE}/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
}

// ---------- 学习状态持久化（后端 SQLite，localStorage 作离线缓存） ----------

export interface StudyStatePayload {
  learnedWords: string[];
  knownWords: string[];
  masteredSentences: string[];
  mistakes: unknown[];
  records: unknown[];
}

/** 读取后端保存的学习状态；无记录或后端不可达时返回 null。 */
export async function fetchStudyState(): Promise<StudyStatePayload | null> {
  const data = await requestJson<{ state: StudyStatePayload | null }>(`${AI_API_BASE}/study-state`);
  return data.state ?? null;
}

/** 把学习状态保存到后端。 */
export async function putStudyState(state: StudyStatePayload): Promise<void> {
  await requestVoid(`${AI_API_BASE}/study-state`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ state }),
  });
}

// ---------- 答疑历史会话 ----------

export interface SessionSummary {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface HistoryMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  citations: Citation[];
}

/** 列出历史会话（最近更新在前）。 */
export async function listSessions(): Promise<SessionSummary[]> {
  return requestJson<SessionSummary[]>(`${AI_API_BASE}/sessions`);
}

/** 拉取指定会话的历史消息。 */
export async function fetchSessionMessages(sessionId: number): Promise<HistoryMessage[]> {
  return requestJson<HistoryMessage[]>(`${AI_API_BASE}/sessions/${sessionId}/messages`);
}

/** 删除会话及其消息。 */
export async function deleteSession(sessionId: number): Promise<void> {
  await requestVoid(`${AI_API_BASE}/sessions/${sessionId}`, { method: 'DELETE' });
}

// ---------- 评测中心 ----------

export interface EvalQuestion {
  id: number;
  category: string;
  question: string;
}

export interface EvalPerQuestion {
  question_id: number;
  question: string;
  answer: string;
  passed: number;
  score: number;
}

export interface EvalMetrics {
  total: number;
  passed: number;
  pass_rate: number;
  avg_relevance: number;
}

export interface EvalResult {
  run_id: number;
  metrics: EvalMetrics;
  per_question: EvalPerQuestion[];
}

export async function fetchEvalQuestions(): Promise<EvalQuestion[]> {
  return requestJson<EvalQuestion[]>(`${AI_API_BASE}/eval/questions`);
}

export async function runEval(questionIds?: number[]): Promise<number> {
  const data = await requestJson<{ run_id: number }>(`${AI_API_BASE}/eval/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question_ids: questionIds ?? null }),
  });
  return data.run_id;
}

export async function fetchEvalResult(runId: number): Promise<EvalResult> {
  return requestJson<EvalResult>(`${AI_API_BASE}/eval/results/${runId}`);
}
