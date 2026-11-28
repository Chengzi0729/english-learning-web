import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, BookOpen, FileText, Flame, MessageSquare, Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { CSSProperties } from 'react';
import { useStudyStore } from '@/store/study-context';
import { WORD_BOOKS, getBookWords } from '@/data/mock';
import { calcStreak, lastNDays } from '@/lib/study-utils';

const CHART_COLORS = ['#0F766E', '#D97706', '#2563EB'];

export default function StatsPage() {
  const { state } = useStudyStore();
  const { records } = state;
  const streak = calcStreak(records);

  const totals = records.reduce(
    (acc, r) => ({
      words: acc.words + r.words,
      sentences: acc.sentences + r.sentences,
      readings: acc.readings + r.readings,
      correct: acc.correct + r.correct,
      total: acc.total + r.total,
    }),
    { words: 0, sentences: 0, readings: 0, correct: 0, total: 0 },
  );

  const hasData = totals.words + totals.sentences + totals.readings > 0;

  const trend = lastNDays(7).map((d) => {
    const rec = records.find((r) => r.date === d);
    return {
      date: d.slice(5),
      单词: rec?.words ?? 0,
      句子: rec?.sentences ?? 0,
      阅读: rec?.readings ?? 0,
    };
  });

  const skillData = [
    { name: '单词', value: totals.words },
    { name: '句子', value: totals.sentences },
    { name: '阅读', value: totals.readings },
  ];

  const accuracy = totals.total > 0 ? Math.round((totals.correct / totals.total) * 100) : null;

  const summary = [
    { label: '累计学习天数', value: String(records.length), icon: Target, color: 'bg-primary/10 text-primary' },
    { label: '累计单词', value: String(totals.words), icon: BookOpen, color: 'bg-primary/10 text-primary' },
    { label: '累计句子', value: String(totals.sentences), icon: MessageSquare, color: 'bg-accent/15 text-accent' },
    { label: '累计阅读', value: String(totals.readings), icon: FileText, color: 'bg-blue-500/10 text-blue-600' },
    { label: '阅读正确率', value: accuracy === null ? '—' : `${accuracy}%`, icon: BarChart3, color: 'bg-violet-500/10 text-violet-600' },
    { label: '连续打卡', value: `${streak} 天`, icon: Flame, color: 'bg-accent/15 text-accent' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold md:text-3xl">学习数据</h1>
        <p className="mt-1 text-sm text-muted-foreground">数据存在当前浏览器本地，换设备不共享。</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {summary.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.color}`}>
                <s.icon className="h-4 w-4" />
              </span>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {!hasData ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            还没有学习记录，先去背几个单词或读一篇文章，数据会自动出现在这里。
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">近 7 天学习量</CardTitle>
              <CardDescription>单词 · 句子 · 阅读每日数量</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="单词" stackId="a" fill={CHART_COLORS[0]} />
                  <Bar dataKey="句子" stackId="a" fill={CHART_COLORS[1]} />
                  <Bar dataKey="阅读" stackId="a" fill={CHART_COLORS[2]} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">技能分布</CardTitle>
              <CardDescription>累计学习构成</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={skillData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {skillData.map((entry, i) => (
                      <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">词书进度</CardTitle>
          <CardDescription>五套考试词书各 5000 词，按目标跟进学习进度</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {WORD_BOOKS.map((book) => {
            const bookWords = getBookWords(book.id);
            const learned = bookWords.filter((w) => state.learnedWords.includes(w.id)).length;
            const percent = bookWords.length ? Math.round((learned / bookWords.length) * 100) : 0;
            return (
              <div key={book.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: book.color }} />
                    {book.name}词书
                  </span>
                  <span className="text-muted-foreground">
                    已学 {learned}/{bookWords.length} 词 · 目标 {book.wordCount.toLocaleString()} 词
                  </span>
                </div>
                <Progress
                  value={percent}
                  style={{ '--progress-color': book.color } as CSSProperties}
                  className="[&>div]:bg-[var(--progress-color)]"
                />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
