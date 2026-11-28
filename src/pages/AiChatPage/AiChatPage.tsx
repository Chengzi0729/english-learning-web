import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bot,
  Globe,
  BookOpen,
  Loader2,
  SendHorizonal,
  Sparkles,
  AlertTriangle,
  Link2,
  Plus,
  Trash2,
  MessageSquare,
  MoreHorizontal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import {
  chatStream,
  listSessions,
  fetchSessionMessages,
  deleteSession,
  IS_LOCAL_BACKEND,
  type Citation,
  type ChatMode,
  type RetrievalHit,
  type SearchHit,
  type SessionSummary,
  type HistoryMessage,
} from '@/lib/ai-client';

interface ChatMsg {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  citations: Citation[];
  pending?: boolean;
}

const SUGGESTIONS = [
  '帮我解释 acquire 这个单词的意思、词性和常见搭配',
  'much as 引导的让步状语从句怎么用？举个例句',
  '帮我检查这句作文有没有语法问题：The more you practice, the better English you will be.',
  '专升本英语阅读细节题有什么解题技巧？',
];

let msgSeq = 0;
const nextId = () => ++msgSeq;

const toChatMsg = (m: HistoryMessage): ChatMsg => ({
  id: m.id,
  role: m.role,
  content: m.content,
  citations: m.citations ?? [],
  pending: false,
});

export default function AiChatPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ChatMode>('web');
  const [webSearch, setWebSearch] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchHits, setSearchHits] = useState<SearchHit[]>([]);
  const [retrievalHits, setRetrievalHits] = useState<RetrievalHit[]>([]);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const sessionRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const loadSessions = useCallback(async () => {
    try {
      const list = await listSessions();
      setSessions(list);
    } catch {
      /* 历史列表加载失败不阻断当前对话 */
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const startNewChat = () => {
    sessionRef.current = null;
    setActiveSessionId(null);
    setMessages([]);
    setError(null);
    setSearchHits([]);
    setRetrievalHits([]);
  };

  const openSession = async (id: number) => {
    try {
      const history = await fetchSessionMessages(id);
      sessionRef.current = id;
      setActiveSessionId(id);
      setMessages(history.map(toChatMsg));
      setError(null);
    } catch {
      setError('历史会话加载失败，请稍后重试。');
    }
  };

  const askDelete = (id: number) => {
    // 等下拉菜单先完全关闭，再弹出确认框，避免 Radix 浮层焦点/栈竞态
    window.setTimeout(() => setPendingDeleteId(id), 0);
  };

  const performDelete = async (id: number) => {
    try {
      await deleteSession(id);
      if (activeSessionId === id) startNewChat();
      await loadSessions();
    } catch {
      setError('会话删除失败，请稍后重试。');
    }
  };

  const patchAssistant = (id: number, patch: Partial<ChatMsg>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;

    setError(null);
    setSearchHits([]);
    setRetrievalHits([]);

    const userMsg: ChatMsg = { id: nextId(), role: 'user', content: text, citations: [] };
    const assistantId = nextId();
    const assistantMsg: ChatMsg = {
      id: assistantId,
      role: 'assistant',
      content: '',
      citations: [],
      pending: true,
    };
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setLoading(true);

    try {
      await chatStream(sessionRef.current, text, mode, webSearch, {
        onSession: (sid) => {
          sessionRef.current = sid;
          setActiveSessionId(sid);
        },
        onSearch: (payload) => setSearchHits(payload.hits),
        onRetrieval: (hits) => setRetrievalHits(hits),
        onDelta: (delta) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + delta } : m)),
          );
        },
        onDone: ({ content, citations }) => {
          patchAssistant(assistantId, { content, citations, pending: false });
          void loadSessions();
        },
        onError: (msg) => {
          patchAssistant(assistantId, { content: msg, pending: false });
          setError(msg);
        },
      });
    } catch {
      patchAssistant(assistantId, { content: 'AI 服务异常，请重新发送问题。', pending: false });
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  return (
    <div className="flex h-[calc(100vh-7.5rem)] min-h-0 gap-4 overflow-hidden">
      {/* 桌面端历史会话侧栏 */}
      <aside className="chat-session-aside hidden w-60 min-h-0 shrink-0 flex-col rounded-xl border bg-card md:flex">
        <div className="border-b p-3">
          <Button onClick={startNewChat} className="w-full justify-start" variant="outline" size="sm">
            <Plus className="mr-1.5 h-4 w-4" /> 新建会话
          </Button>
        </div>
        <ScrollArea className="flex-1 min-h-0 min-w-0 p-2">
          <div className="space-y-1">
            {sessions.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-muted-foreground">暂无历史会话</p>
            )}
            {sessions.map((s) => (
              <div
                key={s.id}
                role="button"
                tabIndex={0}
                onClick={() => void openSession(s.id)}
                onKeyDown={(e) => e.key === 'Enter' && void openSession(s.id)}
                className={`group flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  activeSessionId === s.id ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                }`}
              >
                <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{s.title || '未命名会话'}</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="会话操作"
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" sideOffset={4}>
                    <DropdownMenuItem variant="destructive" onClick={() => askDelete(s.id)}>
                      <Trash2 className="h-3.5 w-3.5" /> 删除
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      {/* 主对话区 */}
      <div className="flex min-w-0 min-h-0 flex-1 flex-col gap-4">
        {/* 头部：标题 + 模式切换 + 移动端历史选择 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-serif text-2xl font-bold md:text-3xl">
              <Sparkles className="h-6 w-6 text-primary" />
              AI 答疑助手
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              单词、语法、翻译、作文随问随答；接入大模型后端，流式输出。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="切换历史会话"
              className="h-9 rounded-lg border bg-card px-2 text-sm md:hidden"
              value={activeSessionId ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                if (v) void openSession(Number(v));
                else startNewChat();
              }}
            >
              <option value="">新会话</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title || '未命名会话'}
                </option>
              ))}
            </select>
            {activeSessionId !== null && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="删除当前会话"
                className="md:hidden"
                onClick={() => askDelete(activeSessionId)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Badge
              role="button"
              aria-pressed={mode === 'web'}
              variant={mode === 'web' ? 'default' : 'outline'}
              className="cursor-pointer gap-1.5"
              onClick={() => setMode('web')}
            >
              <Globe className="h-3.5 w-3.5" /> 联网问答
            </Badge>
            <Badge
              role="button"
              aria-pressed={mode === 'kb'}
              variant={mode === 'kb' ? 'default' : 'outline'}
              className={`gap-1.5 ${IS_LOCAL_BACKEND ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
              onClick={() => {
                if (IS_LOCAL_BACKEND) setMode('kb');
              }}
              title={IS_LOCAL_BACKEND ? undefined : '公网版暂不支持知识库答疑，请使用联网问答'}
            >
              <BookOpen className="h-3.5 w-3.5" /> 知识库答疑
            </Badge>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* 搜索 / 检索依据面板 */}
        {mode === 'web' && searchHits.length > 0 && (
          <Card className="border-primary/15">
            <CardContent className="space-y-1.5 py-3">
              <p className="text-xs font-semibold text-muted-foreground">联网来源（{searchHits.length}）</p>
              {searchHits.map((h, i) => (
                <a
                  key={i}
                  href={h.link}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-1.5 text-sm text-primary hover:underline"
                >
                  <Link2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    [{i + 1}] {h.title}
                  </span>
                </a>
              ))}
            </CardContent>
          </Card>
        )}
        {mode === 'kb' && retrievalHits.length > 0 && (
          <Card className="border-primary/15">
            <CardContent className="space-y-2 py-3">
              <p className="text-xs font-semibold text-muted-foreground">检索依据（{retrievalHits.length}）</p>
              {retrievalHits.map((h, i) => (
                <div key={h.chunk_id} className="rounded-lg bg-muted/50 px-3 py-2 text-xs">
                  <p className="font-medium">{h.source || `片段 ${i + 1}`}</p>
                  <p className="mt-0.5 line-clamp-2 text-muted-foreground">{h.content}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* 消息区 */}
        <ScrollArea className="flex-1 min-h-0 rounded-xl border bg-muted/20">
          <div ref={scrollRef} className="space-y-4 p-4">
            {messages.length === 0 && (
              <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 rounded-2xl border bg-gradient-to-b from-secondary/60 to-card px-4 py-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm">
                  <Bot className="h-7 w-7" />
                </div>
                <div>
                  <p className="font-semibold">有什么英语问题，直接问我</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    可以问单词释义、语法用法、长难句分析，或让我批改作文句子。
                  </p>
                </div>
                <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void send(s)}
                      className="relative rounded-xl border bg-card px-4 py-2.5 pl-5 text-left text-sm transition-all hover:border-primary/30 hover:shadow-md"
                    >
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary/60" />
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[90%] min-w-[220px] resize-x overflow-auto break-words rounded-2xl px-4 py-3 text-sm ${
                    m.role === 'user'
                      ? 'rounded-br-md bg-primary text-primary-foreground'
                      : 'rounded-bl-md border bg-card'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Bot className="h-3.5 w-3.5" /> AI 答疑
                    </p>
                  )}
                  {m.pending && !m.content ? (
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" /> 正在思考…
                    </span>
                  ) : (
                    <div className="prose-chat leading-relaxed">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                  )}
                  {m.citations.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.citations.map((c) =>
                        c.url ? (
                          <a
                            key={c.ref}
                            href={c.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary hover:underline"
                          >
                            <Link2 className="h-3 w-3" /> [{c.ref}] {c.source}
                          </a>
                        ) : (
                          <span
                            key={c.ref}
                            className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                          >
                            [{c.ref}] {c.source}
                          </span>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* 输入区 */}
        <div className="flex shrink-0 items-end gap-2">
          {mode === 'web' && (
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={webSearch}
                onChange={(e) => setWebSearch(e.target.checked)}
                className="accent-primary"
              />
              联网搜索
            </label>
          )}
          <Textarea
            aria-label="输入英语问题"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="输入你的英语问题，Enter 发送，Shift+Enter 换行"
            rows={2}
            className="flex-1 resize-none"
          />
          <Button onClick={() => void send()} disabled={loading || !input.trim()} size="lg">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizonal className="h-4 w-4" />}
            发送
          </Button>
        </div>
      </div>

      <AlertDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
      >
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>删除后，该对话将不可恢复</AlertDialogTitle>
            <AlertDialogDescription>
              删除后该会话及其全部消息将无法找回，请确认是否继续。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="border-destructive-border bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (pendingDeleteId !== null) void performDelete(pendingDeleteId);
                setPendingDeleteId(null);
              }}
            >
              删除该对话
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
