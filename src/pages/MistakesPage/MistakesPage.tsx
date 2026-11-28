import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { useStudyStore } from '@/store/study-context';

export default function MistakesPage() {
  const { state, resolveMistake, removeMistake } = useStudyStore();
  const mistakes = [...state.mistakes].reverse();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold md:text-3xl">错题本</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          阅读错题自动收集，做完记得回来看，错因比题量更重要。
        </p>
      </div>

      {mistakes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
          <CheckCircle2 className="h-10 w-10 text-success" />
          <p className="mt-4 text-base font-medium">错题本是空的</p>
          <p className="mt-1 text-sm text-muted-foreground">去阅读理解做一篇，答错的题会自动收进来。</p>
          <Link to="/reading" className="mt-6">
            <Button>去做阅读</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {mistakes.map((m) => (
            <Card key={m.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={m.sourceType === 'reading' ? 'secondary' : 'outline'}>
                    {m.sourceType === 'reading' ? '阅读' : '单词'}
                  </Badge>
                  <span className="text-sm font-medium">{m.sourceTitle}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{m.createdAt}</span>
                </div>
                <p className="text-sm leading-relaxed">{m.question}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-destructive/5 p-3 text-sm">
                    <span className="text-xs font-medium text-destructive">我的答案</span>
                    <p className="mt-1">{m.userAnswer}</p>
                  </div>
                  <div className="rounded-lg bg-success/10 p-3 text-sm">
                    <span className="text-xs font-medium text-success">正确答案</span>
                    <p className="mt-1">{m.correctAnswer}</p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      removeMistake(m.id);
                      toast.info('已删除');
                    }}
                  >
                    <Trash2 className="mr-1 h-4 w-4" /> 删除
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      resolveMistake(m.id);
                      toast.success('已掌握，移出错题本');
                    }}
                  >
                    <CheckCircle2 className="mr-1 h-4 w-4" /> 已掌握
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
