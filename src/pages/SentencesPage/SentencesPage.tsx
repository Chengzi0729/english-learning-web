import { useState } from 'react';
import { Check, Eye, EyeOff, Lightbulb, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { useStudyStore } from '@/store/study-context';
import { SENTENCES } from '@/data/mock';
import type { ISentence } from '@/data/types';

const FILTERS = ['全部', '真题例句', '写作句型', '日常表达'] as const;
type SentenceFilter = (typeof FILTERS)[number];

function SentenceCard({
  sentence,
  mastered,
  onMaster,
  onUnmaster,
}: {
  sentence: ISentence;
  mastered: boolean;
  onMaster: () => void;
  onUnmaster: () => void;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <Badge variant="outline">{sentence.category}</Badge>
          <Badge variant="secondary">{sentence.examType}</Badge>
          {mastered && (
            <Badge className="ml-auto bg-success/15 text-success">已掌握</Badge>
          )}
        </div>
        <p className="font-serif text-base font-medium leading-relaxed md:text-lg">{sentence.en}</p>
        {revealed ? (
          <div className="space-y-2 rounded-lg bg-muted p-3 text-sm">
            <p className="text-muted-foreground">{sentence.cn}</p>
            <p className="text-xs text-muted-foreground/80">
              <Lightbulb className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />
              {sentence.note}
            </p>
          </div>
        ) : (
          <button
            type="button"
            className="flex w-fit items-center gap-1 text-sm text-primary"
            onClick={() => setRevealed(true)}
          >
            <Eye className="h-4 w-4" /> 显示译文与点拨
          </button>
        )}
        <div className="mt-auto flex items-center gap-2 pt-2">
          {mastered ? (
            <Button variant="ghost" size="sm" onClick={() => { setRevealed(false); onUnmaster(); }}>
              <RotateCcw className="mr-1 h-4 w-4" /> 取消掌握
            </Button>
          ) : (
            <Button size="sm" onClick={() => { setRevealed(false); onMaster(); }}>
              <Check className="mr-1 h-4 w-4" /> 掌握了
            </Button>
          )}
          {revealed && (
            <Button variant="ghost" size="sm" onClick={() => setRevealed(false)}>
              <EyeOff className="mr-1 h-4 w-4" /> 收起译文
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function SentencesPage() {
  const { state, markSentence } = useStudyStore();
  const [filter, setFilter] = useState<SentenceFilter>('全部');

  const masteredSet = new Set(state.masteredSentences);
  const list = SENTENCES.filter((s) => filter === '全部' || s.category === filter);

  const handleMaster = (id: string, en: string) => {
    markSentence(id, true);
    toast.success('已标记掌握：' + en);
  };
  const handleUnmaster = (id: string) => {
    markSentence(id, false);
    toast.info('已取消掌握');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold md:text-3xl">记句子</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            真题例句 + 写作句型，掌握一个少一个。
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          已掌握 <span className="font-semibold text-primary">{state.masteredSentences.length}</span> / {SENTENCES.length} 句
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center text-sm text-muted-foreground">
          该分类下暂无句子。
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((s) => (
            <SentenceCard
              key={s.id}
              sentence={s}
              mastered={masteredSet.has(s.id)}
              onMaster={() => handleMaster(s.id, s.en)}
              onUnmaster={() => handleUnmaster(s.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
