import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  Gauge,
  RotateCcw,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useStudyStore } from '@/store/study-context';
import { PER_BAND, VOCAB_BANDS, buildVocabTest, estimateVocab, recommendBook } from '@/lib/vocab-test';
import type { IVocabTestItem, IVocabTestResult } from '@/lib/vocab-test';

const HISTORY_KEY = 'english-learning-web:vocab-test-history';
const BAND_COLORS = ['#0F766E', '#2563EB', '#7C3AED', '#D97706', '#E11D48'];

type Phase = 'idle' | 'testing' | 'result';

interface TestAnswer {
  bandKey: string;
  known: boolean;
  wordId: string;
}

function readHistory(): IVocabTestResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as IVocabTestResult[]).slice(0, 5) : [];
  } catch {
    return [];
  }
}

export default function VocabTestPage() {
  const { markKnownBatch } = useStudyStore();
  const [phase, setPhase] = useState<Phase>('idle');
  const [items, setItems] = useState<IVocabTestItem[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [result, setResult] = useState<IVocabTestResult | null>(null);
  const [history, setHistory] = useState<IVocabTestResult[]>(() => readHistory());

  const total = items.length || PER_BAND * VOCAB_BANDS.length;
  const rec = result ? recommendBook(result.estimate) : null;

  const start = () => {
    setItems(buildVocabTest());
    setIndex(0);
    setAnswers([]);
    setResult(null);
    setPhase('testing');
  };

  const answer = (known: boolean) => {
    const current = items[index];
    if (!current) return;
    const nextAnswers: TestAnswer[] = [...answers, { bandKey: current.bandKey, known, wordId: current.id }];
    setAnswers(nextAnswers);
    if (index + 1 >= items.length) {
      const nextResult = estimateVocab(nextAnswers);
      // 把本轮认识的词回写到学习记录（不计入打卡次数）
      markKnownBatch(nextAnswers.filter((a) => a.known).map((a) => a.wordId));
      setResult(nextResult);
      setPhase('result');
      const nextHistory = [nextResult, ...history].slice(0, 5);
      setHistory(nextHistory);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
      } catch {
        // 本地存储不可用时不影响本次结果展示
      }
    } else {
      setIndex((i) => i + 1);
    }
  };

  const current = items[index];
  const chartData = (result?.bands ?? []).map((b) => ({
    name: b.range,
    accuracy: Math.round(b.accuracy * 100),
    counted: b.counted,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold md:text-3xl">测词汇量</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          五档难度各抽 10 词，共 {PER_BAND * VOCAB_BANDS.length} 题，3 分钟估出你大概的词汇量。
        </p>
      </div>

      {phase === 'idle' && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Gauge className="h-4 w-4 text-primary" />
                测试规则
              </CardTitle>
              <CardDescription>只认词形，不背释义 —— 结果偏保守</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Timer, title: '约 3 分钟', desc: `共 ${PER_BAND * VOCAB_BANDS.length} 词，每词 3 秒凭第一反应` },
                  { icon: BookOpen, title: '五档难度', desc: '专升本 → 四六级 → 考研 → 雅思 → 托福' },
                  { icon: TrendingUp, title: '按档加权', desc: '每档 1500 词，正确率 × 容量后累加' },
                ].map((step) => (
                  <div key={step.title} className="rounded-xl border bg-muted/30 p-4">
                    <step.icon className="h-4 w-4 text-primary" />
                    <p className="mt-2 text-sm font-semibold">{step.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.desc}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                答「认识」的标准是：看到词能想起中文意思。想不起来就算不认识，否则估出来的量会偏高。
                某档正确率低于 30% 时，更高档位不再计分。
              </p>
              <Button size="lg" onClick={start}>
                开始测试 <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          {history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">历史记录</CardTitle>
                <CardDescription>最近 {history.length} 次，存在当前浏览器本地</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {history.map((h) => (
                  <div key={h.createdAt} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                    <span className="text-muted-foreground">{new Date(h.createdAt).toLocaleDateString('zh-CN')}</span>
                    <span className="font-semibold">{h.estimate.toLocaleString()} 词</span>
                    <Badge variant="outline">{h.level}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {phase === 'testing' && current && (
        <div className="mx-auto max-w-xl space-y-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              第 {index + 1} / {total} 词
            </span>
            <span>
              {VOCAB_BANDS[current.bandIndex]?.book} 档 · {VOCAB_BANDS[current.bandIndex]?.range} 词
            </span>
          </div>
          <Progress value={Math.round((index / total) * 100)} />

          <Card>
            <CardContent className="flex h-60 flex-col items-center justify-center gap-3 p-8 text-center">
              <p className="text-4xl font-bold tracking-tight">{current.word}</p>
              <p className="text-muted-foreground">{current.phonetic}</p>
              <p className="text-xs text-muted-foreground/80">先别看答案，凭第一反应判断</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" size="lg" className="text-destructive" onClick={() => answer(false)}>
              <X className="mr-1 h-4 w-4" /> 不认识
            </Button>
            <Button size="lg" onClick={() => answer(true)}>
              <Check className="mr-1 h-4 w-4" /> 认识
            </Button>
          </div>
        </div>
      )}

      {phase === 'result' && result && (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-primary to-primary/75 p-6 text-primary-foreground md:p-8">
              <p className="text-xs uppercase tracking-widest text-primary-foreground/80">预估词汇量</p>
              <p className="mt-1 font-serif text-4xl font-bold md:text-5xl">
                {result.estimate.toLocaleString()}
                <span className="ml-2 text-base font-normal text-primary-foreground/85">词</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge className="border-0 bg-white/20 text-primary-foreground hover:bg-white/25">{result.level}</Badge>
                <span className="text-sm text-primary-foreground/85">{result.createdAt.slice(0, 10)} 测试</span>
              </div>
            </div>
            <CardContent className="space-y-4 p-5">
              <p className="text-sm leading-relaxed">{result.advice}</p>
              {rec && (
                <p className="text-sm text-muted-foreground">
                  结合你的词汇量，建议从
                  <span className="mx-1 font-semibold text-primary">《{rec.bookName}》词书</span>
                  开始巩固。
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                <Button onClick={start} variant="outline">
                  <RotateCcw className="mr-1 h-4 w-4" /> 再测一次
                </Button>
                {rec && (
                  <Link to={`/words?book=${rec.bookId}`}>
                    <Button>
                      学习《{rec.bookName}》词书 <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">各档正确率</CardTitle>
                <CardDescription>每档抽 10 词，低于 30% 的档位不再向上计分</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={11} unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, '正确率']} />
                    <Bar dataKey="accuracy" radius={[4, 4, 0, 0]} minPointSize={6}>
                      {chartData.map((d, i) => (
                        <Cell key={d.name} fill={d.counted ? BAND_COLORS[i % BAND_COLORS.length] : '#CBD5E1'} />
                      ))}
                      <LabelList dataKey="accuracy" position="top" formatter={(value) => `${value}%`} fontSize={11} fill="#475569" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">分档明细</CardTitle>
                <CardDescription>灰条表示该档未计入（正确率不足或在前一档中断）</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {result.bands.map((b) => (
                  <div key={b.key} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.counted ? '#0F766E' : '#CBD5E1' }} />
                        {b.range} 词
                      </span>
                      <span className="text-muted-foreground">
                        答对 {b.correct}/{b.total} · {Math.round(b.accuracy * 100)}%
                      </span>
                    </div>
                    <Progress value={Math.round(b.accuracy * 100)} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
