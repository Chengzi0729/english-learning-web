import { cloneElement, isValidElement, useEffect, useId, useState } from 'react';
import {
  Brain,
  Database,
  Globe,
  Loader2,
  Palette,
  RotateCcw,
  Save,
  Trash2,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  fetchConfig,
  updateConfig,
  type AppConfig,
  type ConfigPatch,
} from '@/lib/ai-client';
import {
  THEME_PRESETS,
  applyTheme,
  resetTheme,
  getStoredThemeId,
  getStoredMode,
  setMode,
  DEFAULT_THEME_ID,
  type ThemeMode,
} from '@/lib/theme';

interface FormState {
  modelMode: 'api' | 'local';
  deepseekKey: string;
  deepseekBaseUrl: string;
  deepseekModel: string;
  ollamaBaseUrl: string;
  ollamaModel: string;
  searchProvider: 'serper' | 'bocha';
  searchKey: string;
  topK: string;
  alpha: string;
  useRerank: boolean;
  chunkSize: string;
  chunkOverlap: string;
}

const EMPTY_FORM: FormState = {
  modelMode: 'api',
  deepseekKey: '',
  deepseekBaseUrl: 'https://api.deepseek.com',
  deepseekModel: 'deepseek-chat',
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:7b',
  searchProvider: 'serper',
  searchKey: '',
  topK: '5',
  alpha: '0.7',
  useRerank: true,
  chunkSize: '512',
  chunkOverlap: '64',
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const control = isValidElement(children)
    ? cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        id,
        'aria-labelledby': labelId,
      })
    : children;
  return (
    <div className="space-y-1.5">
      <Label id={labelId} htmlFor={id}>{label}</Label>
      {control}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const selectClass =
  'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/20';

export default function SettingsPage() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [backendDown, setBackendDown] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [themeId, setThemeId] = useState(getStoredThemeId);
  const [mode, setModeState] = useState<ThemeMode>(getStoredMode);

  useEffect(() => {
    fetchConfig()
      .then((c) => {
        setConfig(c);
        setBackendDown(false);
        setForm({
          modelMode: c.model_mode,
          deepseekKey: '',
          deepseekBaseUrl: c.deepseek_base_url,
          deepseekModel: c.deepseek_model,
          ollamaBaseUrl: c.ollama_base_url,
          ollamaModel: c.ollama_model,
          searchProvider: c.search_provider,
          searchKey: '',
          topK: String(c.top_k),
          alpha: String(c.alpha),
          useRerank: c.use_rerank,
          chunkSize: String(c.chunk_size),
          chunkOverlap: String(c.chunk_overlap),
        });
      })
      .catch(() => setBackendDown(true))
      .finally(() => setLoading(false));
  }, []);

  const patchForm = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  const onSave = async () => {
    setSaving(true);
    setMessage(null);
    const patch: ConfigPatch = {
      model_mode: form.modelMode,
      deepseek_base_url: form.deepseekBaseUrl.trim(),
      deepseek_model: form.deepseekModel.trim(),
      ollama_base_url: form.ollamaBaseUrl.trim(),
      ollama_model: form.ollamaModel.trim(),
      search_provider: form.searchProvider,
      top_k: Number(form.topK),
      alpha: Number(form.alpha),
      use_rerank: form.useRerank,
      chunk_size: Number(form.chunkSize),
      chunk_overlap: Number(form.chunkOverlap),
    };
    if (form.deepseekKey.trim()) patch.deepseek_api_key = form.deepseekKey.trim();
    if (form.searchKey.trim()) patch.search_api_key = form.searchKey.trim();

    try {
      const updated = await updateConfig(patch);
      setConfig(updated);
      setForm((prev) => ({ ...prev, deepseekKey: '', searchKey: '' }));
      setMessage({ type: 'ok', text: '配置已保存，对新一轮问答生效。' });
    } catch {
      setMessage({ type: 'err', text: '保存失败：后端未连接或返回异常，请确认 8000 端口服务已启动。' });
    } finally {
      setSaving(false);
    }
  };

  const pickTheme = (id: string) => {
    applyTheme(id);
    setThemeId(id);
  };

  const onResetTheme = () => {
    resetTheme();
    applyTheme(DEFAULT_THEME_ID);
    setThemeId(DEFAULT_THEME_ID);
    setModeState('light');
  };

  const toggleMode = () => {
    const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    setModeState(next);
  };

  const clearLocalData = () => {
    localStorage.removeItem('english-learning-web:study');
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold md:text-3xl">设置</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          配置模型接入、联网搜索与外观主题；API Key 只保存在本地后端，不会下发到浏览器。
        </p>
      </div>

      {backendDown && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          后端服务未连接（127.0.0.1:8000）。外观主题可正常修改，模型配置需启动后端后保存。
        </div>
      )}

      {/* 模型与 API */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Brain className="h-4 w-4 text-primary" /> 模型与 API
          </CardTitle>
          <CardDescription>选择云端 DeepSeek 或本地 Ollama，填入对应接入信息。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="模型来源">
            <select
              className={selectClass}
              value={form.modelMode}
              onChange={(e) => patchForm({ modelMode: e.target.value as 'api' | 'local' })}
            >
              <option value="api">云端 DeepSeek（API）</option>
              <option value="local">本地 Ollama</option>
            </select>
          </Field>

          {form.modelMode === 'api' ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="DeepSeek API Key"
                hint={config?.deepseek_key_configured ? '已配置，留空表示不修改。' : '尚未配置。'}
              >
                <Input
                  type="password"
                  autoComplete="off"
                  placeholder="sk-..."
                  value={form.deepseekKey}
                  onChange={(e) => patchForm({ deepseekKey: e.target.value })}
                />
              </Field>
              <Field label="DeepSeek 模型名">
                <Input
                  value={form.deepseekModel}
                  onChange={(e) => patchForm({ deepseekModel: e.target.value })}
                  placeholder="deepseek-chat"
                />
              </Field>
              <Field label="API Base URL" hint="DeepSeek 兼容 OpenAI 接口，一般无需修改。">
                <Input
                  value={form.deepseekBaseUrl}
                  onChange={(e) => patchForm({ deepseekBaseUrl: e.target.value })}
                  placeholder="https://api.deepseek.com"
                />
              </Field>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Ollama 地址">
                <Input
                  value={form.ollamaBaseUrl}
                  onChange={(e) => patchForm({ ollamaBaseUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                />
              </Field>
              <Field label="Ollama 模型名">
                <Input
                  value={form.ollamaModel}
                  onChange={(e) => patchForm({ ollamaModel: e.target.value })}
                  placeholder="qwen2.5:7b"
                />
              </Field>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <Field label="检索返回条数 Top K">
              <Input
                type="number"
                min={1}
                max={20}
                value={form.topK}
                onChange={(e) => patchForm({ topK: e.target.value })}
              />
            </Field>
            <Field label="向量 / 关键词权重 α" hint="0=纯关键词，1=纯向量。">
              <Input
                type="number"
                step={0.1}
                min={0}
                max={1}
                value={form.alpha}
                onChange={(e) => patchForm({ alpha: e.target.value })}
              />
            </Field>
            <Field label="启用重排序">
              <div className="flex h-9 items-center gap-2">
                <Switch
                  aria-label="启用重排序"
                  checked={form.useRerank}
                  onCheckedChange={(v) => patchForm({ useRerank: v })}
                />
                <span className="text-sm text-muted-foreground">{form.useRerank ? '开启' : '关闭'}</span>
              </div>
            </Field>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={() => void onSave()} disabled={saving || backendDown}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              保存模型配置
            </Button>
            {message && (
              <span className={message.type === 'ok' ? 'text-sm text-success' : 'text-sm text-destructive'}>
                {message.text}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 联网搜索 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="h-4 w-4 text-primary" /> 联网搜索
          </CardTitle>
          <CardDescription>仅在“联网问答”模式下使用，用于补充知识库之外的最新信息。</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="搜索服务商">
            <select
              className={selectClass}
              value={form.searchProvider}
              onChange={(e) => patchForm({ searchProvider: e.target.value as 'serper' | 'bocha' })}
            >
              <option value="serper">Serper（Google 结果）</option>
              <option value="bocha">Bocha（博查）</option>
            </select>
          </Field>
          <Field
            label="搜索 API Key"
            hint={config?.search_api_key_configured ? '已配置，留空表示不修改。' : '尚未配置。'}
          >
            <Input
              type="password"
              autoComplete="off"
              placeholder="搜索服务 Key"
              value={form.searchKey}
              onChange={(e) => patchForm({ searchKey: e.target.value })}
            />
          </Field>
        </CardContent>
      </Card>

      {/* 外观主题 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="h-4 w-4 text-primary" /> 外观主题
          </CardTitle>
          <CardDescription>点击色板即时换肤，选择自动保存在本机浏览器。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">明暗模式</p>
              <p className="text-xs text-muted-foreground">浅色 / 深色界面，选择自动保存在本机浏览器。</p>
            </div>
            <div className="flex items-center rounded-lg border p-1">
              <button
                type="button"
                onClick={() => mode !== 'light' && toggleMode()}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors ${
                  mode === 'light' ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                }`}
              >
                <Sun className="h-4 w-4" /> 浅色
              </button>
              <button
                type="button"
                onClick={() => mode !== 'dark' && toggleMode()}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors ${
                  mode === 'dark' ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                }`}
              >
                <Moon className="h-4 w-4" /> 深色
              </button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {THEME_PRESETS.map((t) => {
              const active = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => pickTheme(t.id)}
                  className={`flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-all hover:shadow-md ${
                    active ? 'border-primary ring-2 ring-primary/20' : 'border-card-border'
                  }`}
                >
                  <span className="flex -space-x-1.5">
                    <span
                      className="h-6 w-6 rounded-full border-2 border-card"
                      style={{ backgroundColor: t.swatch.primary }}
                    />
                    <span
                      className="h-6 w-6 rounded-full border-2 border-card"
                      style={{ backgroundColor: t.swatch.accent }}
                    />
                  </span>
                  <span className="flex-1 text-sm font-medium">{t.name}</span>
                  {active && <Badge variant="secondary">使用中</Badge>}
                </button>
              );
            })}
          </div>
          <Button variant="outline" onClick={onResetTheme}>
            <RotateCcw className="h-4 w-4" /> 恢复默认主题
          </Button>
        </CardContent>
      </Card>

      {/* 数据与状态 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="h-4 w-4 text-primary" /> 数据与状态
          </CardTitle>
          <CardDescription>查看当前后端接入状态，或清除本机保存的学习记录。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {config ? (
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">模型：{config.model_mode === 'api' ? 'DeepSeek' : 'Ollama'}</Badge>
              <Badge variant="outline">
                {config.deepseek_key_configured ? 'DeepSeek Key 已配置' : 'DeepSeek Key 未配置'}
              </Badge>
              <Badge variant="outline">嵌入模型：{config.embedding_model}</Badge>
              <Badge variant="outline">重排模型：{config.reranker_model}</Badge>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{loading ? '正在读取后端状态…' : '后端未连接，状态不可用。'}</p>
          )}
          <div className="flex items-center gap-3 border-t pt-4">
            <Button variant="destructive" onClick={clearLocalData}>
              <Trash2 className="h-4 w-4" /> 清除本地学习记录
            </Button>
            <span className="text-xs text-muted-foreground">
              清空已学单词、掌握句子、错题与打卡记录，页面将刷新；不影响后端知识库。
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
