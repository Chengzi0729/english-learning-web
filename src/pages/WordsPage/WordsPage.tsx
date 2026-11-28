import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Gauge, RefreshCcw, RotateCcw, Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { useStudyStore } from '@/store/study-context';
import { WORD_BOOKS, getBookWords } from '@/data/mock';
import { speakEn } from '@/lib/speak';

type SessionPhase = 'pick' | 'learn' | 'done';

export default function WordsPage() {
  const { state, markWord } = useStudyStore();
  const [searchParams] = useSearchParams();
  const initialBook =
    WORD_BOOKS.find((b) => b.id === searchParams.get('book'))?.id ?? WORD_BOOKS[0].id;
  const [phase, setPhase] = useState<SessionPhase>('pick');
  const [bookId, setBookId] = useState<string>(initialBook);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [unknownCount, setUnknownCount] = useState(0);

  const book = WORD_BOOKS.find((b) => b.id === bookId) ?? WORD_BOOKS[0];
  const words = getBookWords(bookId);
  const current = words[index];

  const startSession = (id: string) => {
    setBookId(id);
    setIndex(0);
    setKnownCount(0);
    setUnknownCount(0);
    setFlipped(false);
    setPhase('learn');
    const first = getBookWords(id)[0];
    if (first) void speakEn(first.word);
  };

  const mark = (isKnown: boolean) => {
    if (!current) return;
    markWord(current.id, isKnown);
    if (isKnown) setKnownCount((n) => n + 1);
    else setUnknownCount((n) => n + 1);
    if (index + 1 >= words.length) {
      setPhase('done');
      toast.success(`完成《${book.name}》一组学习`);
    } else {
      setIndex((i) => i + 1);
      setFlipped(false);
      const next = words[index + 1];
      if (next) void speakEn(next.word);
    }
  };

  const backToPick = () => {
    setPhase('pick');
    setFlipped(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold md:text-3xl">背单词</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          词汇是底座，认读优先 —— 按考试目标选一本词书，翻卡循环。
        </p>
      </div>

      <Link
        to="/vocab-test"
        className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-sm transition-shadow hover:shadow-sm"
      >
        <span className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-primary" />
          不确定该从哪本词书开始？先花 3 分钟测一下词汇量
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </Link>

      {phase === 'pick' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORD_BOOKS.map((b) => {
            const bookWords = getBookWords(b.id);
            const learned = bookWords.filter((w) => state.learnedWords.includes(w.id)).length;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => startSession(b.id)}
                className="text-left"
              >
                <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
                  <CardContent className="relative flex h-full flex-col gap-3 overflow-hidden p-5">
                    <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: b.color }} />
                    <div className="flex items-center justify-between">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                        style={{ backgroundColor: b.color }}
                      >
                        {b.name.slice(0, 1)}
                      </span>
                      <Badge variant="outline">已收录 {bookWords.length} 词</Badge>
                    </div>
                    <div>
                      <p className="text-base font-semibold">{b.name}词书</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{b.level}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                      <span>已学 {learned}/{bookWords.length}</span>
                      <span className="flex items-center gap-1">
                        开始学习 <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </div>
      )}

      {phase === 'learn' && current && (
        <div className="mx-auto max-w-xl space-y-6">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={backToPick}>
              <RotateCcw className="mr-1 h-4 w-4" /> 换词书
            </Button>
            <Badge style={{ backgroundColor: book.color }} className="border-0">
              {book.name}
            </Badge>
            <span className="text-sm text-muted-foreground">
              第 {index + 1} / {words.length} 词
            </span>
          </div>

          <Progress
            value={Math.round((index / words.length) * 100)}
            style={{ '--progress-color': book.color } as CSSProperties}
            className="[&>div]:bg-[var(--progress-color)]"
          />

          {/* 翻卡 */}
          <div
            role="button"
            tabIndex={0}
            className="[perspective:1200px]"
            aria-label={flipped ? '返回单词面' : '翻面查看释义'}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            <div
              className={`relative h-72 w-full cursor-pointer transition-transform duration-500 [transform-style:preserve-3d] ${
                flipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl border bg-card p-8 text-center shadow-sm [backface-visibility:hidden]">
                <div className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl" style={{ backgroundColor: book.color }} />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-3 top-3 h-9 w-9"
                  aria-label="播放发音"
                  onClick={async (e) => {
                    e.stopPropagation();
                    const ok = await speakEn(current.word);
                    if (!ok) toast.error('发音失败，请检查网络后重试');
                  }}
                >
                  <Volume2 className="h-5 w-5" />
                </Button>
                <p className="text-3xl font-bold">{current.word}</p>
                <p className="text-muted-foreground">{current.phonetic}</p>
                <p className="text-xs uppercase tracking-widest text-muted-foreground/70">点击卡片翻面查看释义</p>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl bg-primary p-8 text-center text-primary-foreground shadow-lg [transform:rotateY(180deg)] [backface-visibility:hidden]">
                <p className="text-lg font-semibold">{current.meaning}</p>
                {current.example && (
                  <>
                    <p className="max-w-md text-sm leading-relaxed opacity-90">{current.example}</p>
                    <p className="max-w-md text-sm text-primary-foreground/80">{current.exampleCn}</p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" size="lg" className="text-destructive" onClick={() => mark(false)}>
              不认识
            </Button>
            <Button size="lg" onClick={() => mark(true)}>
              <Check className="mr-1 h-4 w-4" /> 认识
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            已认识 {knownCount} · 不认识 {unknownCount}
          </p>
        </div>
      )}

      {phase === 'done' && (
        <div className="mx-auto max-w-md">
          <Card>
            <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="h-7 w-7" />
              </div>
              <div>
                <p className="text-lg font-semibold">《{book.name}》本组完成</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  认识 {knownCount} 个 · 不认识 {unknownCount} 个，不认识的可以回首页再看错题本。
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={backToPick}>
                  换个词书
                </Button>
                <Button onClick={() => startSession(bookId)}>
                  <RefreshCcw className="mr-1 h-4 w-4" /> 再来一组
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
