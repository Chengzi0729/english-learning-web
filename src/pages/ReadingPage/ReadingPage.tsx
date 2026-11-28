import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PASSAGES } from '@/data/mock';

const FILTERS = ['全部', '专升本', '四六级', '考研', '雅思', '托福'] as const;
type ExamFilter = (typeof FILTERS)[number];

const DIFFICULTY_COLOR: Record<string, string> = {
  易: 'bg-success/15 text-success',
  中: 'bg-warning/15 text-warning',
  难: 'bg-destructive/10 text-destructive',
};

export default function ReadingPage() {
  const [filter, setFilter] = useState<ExamFilter>('全部');
  const list = PASSAGES.filter((p) => filter === '全部' || p.examType === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold md:text-3xl">阅读理解</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          真题精练大于海量刷题 —— 按考试类型挑一篇，做完看解析、错题自动入库。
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
          该考试类型暂无文章，先看看别的。
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((p) => (
            <Card key={p.id} className="h-full">
              <CardContent className="flex h-full flex-col gap-3 p-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="secondary">{p.examType}</Badge>
                    <Badge className={DIFFICULTY_COLOR[p.difficulty]}>{p.difficulty}</Badge>
                    <Badge variant="outline">{p.wordCount} 词</Badge>
                  </div>
                </div>
                <p className="text-base font-semibold">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.source}</p>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">{p.questions.length} 道题</span>
                  <Link to={`/reading/${p.id}`}>
                    <Button size="sm">
                      开始练习 <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
