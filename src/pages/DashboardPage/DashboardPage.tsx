import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { ArrowRight, BookOpen, FileText, Flame, MessageSquare, Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useStudyStore } from '@/store/study-context';
import { WORD_BOOKS, getBookWords } from '@/data/mock';
import { calcStreak, getTodayRecord } from '@/lib/study-utils';

const DAILY_TARGET = { words: 20, sentences: 5, readings: 1 };

const QUICK_ENTRIES = [
  {
    path: '/words',
    title: '背单词',
    desc: '按词书翻卡学习，认识 / 不认识直接标记',
    icon: BookOpen,
    color: 'bg-primary/10 text-primary',
  },
  {
    path: '/sentences',
    title: '记句子',
    desc: '真题例句 + 写作句型，边看边背边掌握',
    icon: MessageSquare,
    color: 'bg-accent/15 text-accent',
  },
  {
    path: '/reading',
    title: '阅读理解',
    desc: '按考试类型刷阅读，自动收集错题',
    icon: FileText,
    color: 'bg-blue-500/10 text-blue-600',
  },
];

export default function DashboardPage() {
  const { state } = useStudyStore();
  const streak = calcStreak(state.records);
  const today = getTodayRecord(state.records);

  const wordPercent = Math.min(100, Math.round((today.words / DAILY_TARGET.words) * 100));
  const sentencePercent = Math.min(100, Math.round((today.sentences / DAILY_TARGET.sentences) * 100));
  const readingPercent = Math.min(100, Math.round((today.readings / DAILY_TARGET.readings) * 100));

  const recentMistakes = state.mistakes.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* 主视觉 */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/75 p-6 text-primary-foreground shadow-md md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-accent/25 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-widest text-primary-foreground/75">
              英语学习系统
            </p>
            <h1 className="mt-2 font-serif text-2xl font-bold md:text-3xl">今天也要坚持学英语</h1>
            <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">
              词汇打底 + 真题精练 + 语法不放松 —— 五类考试无一例外。
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 backdrop-blur">
            <Flame className="h-5 w-5" />
            <span className="text-sm text-primary-foreground/85">连续打卡</span>
            <span className="text-2xl font-bold">{streak}</span>
            <span className="text-sm text-primary-foreground/85">天</span>
          </div>
        </div>
      </section>

      {/* 今日目标 */}
      <section>
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Target className="h-4 w-4 text-primary" />
                今日目标
              </CardTitle>
              <CardDescription>背 20 词 · 记 5 句 · 读 1 篇，完成即可打卡</CardDescription>
            </div>
            <Link to="/stats">
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                查看数据 <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">单词</span>
                  <span className="font-medium">
                    {today.words} / {DAILY_TARGET.words}
                  </span>
                </div>
                <Progress value={wordPercent} />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">句子</span>
                  <span className="font-medium">
                    {today.sentences} / {DAILY_TARGET.sentences}
                  </span>
                </div>
                <Progress value={sentencePercent} className="[&>div]:bg-accent" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">阅读</span>
                  <span className="font-medium">
                    {today.readings} / {DAILY_TARGET.readings}
                  </span>
                </div>
                <Progress value={readingPercent} className="[&>div]:bg-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 快捷入口 */}
      <section className="grid gap-4 md:grid-cols-3">
        {QUICK_ENTRIES.map((entry) => (
          <Link key={entry.path} to={entry.path} className="group">
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex items-start gap-4 p-5">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${entry.color}`}>
                  <entry.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{entry.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{entry.desc}</p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* 词库进度 */}
        <section>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-base">词书进度</CardTitle>
              <CardDescription>五本考试词书，按目标选一本先打透</CardDescription>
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
                        {book.name}
                      </span>
                      <span className="text-muted-foreground">
                        已学 {learned}/{bookWords.length} 词
                      </span>
                    </div>
                    <Progress value={percent} style={{ '--progress-color': book.color } as CSSProperties} className="[&>div]:bg-[var(--progress-color)]" />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </section>

        {/* 最近错题 */}
        <section>
          <Card className="h-full">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">最近错题</CardTitle>
                <CardDescription>从阅读理解里自动收集，记得回来复习</CardDescription>
              </div>
              <Link to="/mistakes">
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  全部错题 <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentMistakes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-sm text-muted-foreground">还没有错题，去阅读理解练一篇吧</p>
                  <Link to="/reading" className="mt-3">
                    <Button size="sm">开始阅读</Button>
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {recentMistakes.map((m) => (
                    <li key={m.id} className="rounded-lg border p-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{m.sourceType === 'reading' ? '阅读' : '单词'}</Badge>
                        <span className="text-xs text-muted-foreground">{m.sourceTitle}</span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm">{m.question}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
