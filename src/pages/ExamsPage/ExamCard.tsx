import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { IExamSummary } from '@/data/types';

export default function ExamCard({ exam }: { exam: IExamSummary }) {
  return (
    <Card className="h-full min-w-0">
      <CardContent className="flex h-full flex-col gap-4 p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-serif text-base font-bold">{exam.name}</p>
            <Badge variant="outline">{exam.position}</Badge>
          </div>
          <p className="mt-1 text-sm font-medium text-primary">{exam.tagline}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-muted p-2">
            <p className="text-xs text-muted-foreground">满分</p>
            <p className="mt-0.5 text-sm font-semibold">{exam.score}</p>
          </div>
          <div className="rounded-lg bg-muted p-2">
            <p className="text-xs text-muted-foreground">时长</p>
            <p className="mt-0.5 text-sm font-semibold">{exam.duration}</p>
          </div>
          <div className="rounded-lg bg-muted p-2">
            <p className="text-xs text-muted-foreground">词汇量</p>
            <p className="mt-0.5 text-sm font-semibold">{exam.vocab}</p>
          </div>
        </div>
        <div className="space-y-2">
          {exam.skills.map((s) => (
            <div key={s.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">{s.name}</span>
                <span className="font-medium">{s.percent}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${s.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">提分关键：</span>
          {exam.keyPoint}
        </p>
      </CardContent>
    </Card>
  );
}
