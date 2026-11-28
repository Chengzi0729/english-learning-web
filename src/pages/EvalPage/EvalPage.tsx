import { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Play,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ListChecks,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  fetchEvalQuestions,
  runEval,
  fetchEvalResult,
  type EvalQuestion,
  type EvalResult,
} from '@/lib/ai-client';

export default function EvalPage() {
  const [questions, setQuestions] = useState<EvalQuestion[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<EvalResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEvalQuestions()
      .then(setQuestions)
      .catch(() => setError('评测题目加载失败，请确认后端 8000 端口已启动。'))
      .finally(() => setQuestionsLoading(false));
  }, []);

  const onRun = async () => {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const runId = await runEval();
      const res = await fetchEvalResult(runId);
      setResult(res);
    } catch {
      setError('评测运行失败：后端未连接或生成超时，请稍后重试。');
    } finally {
      setRunning(false);
    }
  };

  const metrics = result?.metrics;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 font-serif text-2xl font-bold md:text-3xl">
          <ClipboardCheck className="h-6 w-6 text-primary" />
          评测中心
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          用内置英语测试题跑一遍 RAG 问答链路，统计通过率与答案相关度，用于检验答疑质量。
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* 指标概览 */}
      {metrics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">评测题数</p>
              <p className="mt-1 text-2xl font-bold">{metrics.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">通过题数</p>
              <p className="mt-1 text-2xl font-bold">{metrics.passed}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">通过率</p>
              <p className="mt-1 text-2xl font-bold">{(metrics.pass_rate * 100).toFixed(1)}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">平均相关度</p>
              <p className="mt-1 text-2xl font-bold">{metrics.avg_relevance.toFixed(3)}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 题目清单 + 运行 */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListChecks className="h-4 w-4 text-primary" /> 测试题目
            </CardTitle>
            <CardDescription>默认对全部题目运行评测；逐题检索并生成答案，耗时较长。</CardDescription>
          </div>
          <Button onClick={() => void onRun()} disabled={running || questionsLoading}>
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {running ? '评测运行中…' : '开始评测'}
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {questionsLoading ? (
            <p className="text-sm text-muted-foreground">题目加载中…</p>
          ) : (
            questions.map((q) => (
              <div key={q.id} className="flex items-start gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
                <Badge variant="secondary" className="shrink-0">
                  {q.category}
                </Badge>
                <span className="text-sm">{q.question}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* 逐题明细 */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">逐题结果</CardTitle>
            <CardDescription>score 为答案与参考答案的关键词重合度（0–1），≥ 0.5 记为通过。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.per_question.map((p) => (
              <div key={p.question_id} className="rounded-xl border p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{p.question}</p>
                  {p.passed ? (
                    <Badge variant="secondary" className="gap-1 text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" /> 通过
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 text-destructive">
                      <XCircle className="h-3.5 w-3.5" /> 未通过
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">相关度得分：{p.score.toFixed(3)}</p>
                <p className="mt-2 whitespace-pre-wrap rounded-lg bg-muted/40 px-3 py-2 text-sm leading-relaxed">
                  {p.answer}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
