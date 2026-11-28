import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { PASSAGES } from '@/data/mock';
import { useStudyStore } from '@/store/study-context';

export default function ReadingDetailPage() {
  const { id } = useParams();
  const passage = PASSAGES.find((p) => p.id === id);
  const { submitReading } = useStudyStore();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!passage) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <p className="text-lg font-semibold">未找到这篇文章</p>
        <p className="mt-2 text-sm text-muted-foreground">它可能已被移除或链接有误。</p>
        <Link to="/reading" className="mt-6 inline-block">
          <Button>返回文章列表</Button>
        </Link>
      </div>
    );
  }

  const allAnswered = passage.questions.every((q) => answers[q.id] !== undefined);
  const score = passage.questions.filter((q) => answers[q.id] === q.answer).length;

  const handleSubmit = () => {
    const results = passage.questions.map((q) => ({
      question: q.stem,
      userAnswer: answers[q.id] !== undefined ? q.options[answers[q.id]] : '未作答',
      correctAnswer: q.options[q.answer],
      isCorrect: answers[q.id] === q.answer,
    }));
    submitReading(passage.title, results);
    setSubmitted(true);
    toast.success(`完成《${passage.title}》，答对 ${score}/${passage.questions.length} 题`);
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/reading">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" /> 返回文章列表
          </Button>
        </Link>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">{passage.examType}</Badge>
          <Badge variant="outline">{passage.difficulty}</Badge>
          <Badge variant="outline">{passage.wordCount} 词</Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl md:text-2xl">{passage.title}</CardTitle>
          <p className="text-xs text-muted-foreground">{passage.source}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {passage.paragraphs.map((para, i) => (
            <p key={i} className="text-sm leading-7 text-muted-foreground">
              {para}
            </p>
          ))}
        </CardContent>
      </Card>

      {submitted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-primary">
              {score} / {passage.questions.length}
            </span>
            <span className="text-sm text-muted-foreground">
              {score === passage.questions.length ? '全对，继续保持' : '错题已自动收进错题本'}
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={handleRetry}>
            <RotateCcw className="mr-1 h-4 w-4" /> 再做一遍
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {passage.questions.map((q, qi) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.answer;
          return (
            <Card key={q.id}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                    {qi + 1}
                  </span>
                  <p className="font-medium leading-relaxed">{q.stem}</p>
                </div>
                <RadioGroup
                  value={picked !== undefined ? String(picked) : undefined}
                  onValueChange={(v) => {
                    if (!submitted) setAnswers((prev) => ({ ...prev, [q.id]: Number(v) }));
                  }}
                  className="gap-2"
                >
                  {q.options.map((opt, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-lg border px-3 py-2">
                      <RadioGroupItem value={String(i)} id={`${q.id}-${i}`} disabled={submitted} />
                      <Label htmlFor={`${q.id}-${i}`} className="text-sm font-normal">
                        {String.fromCharCode(65 + i)}. {opt}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                {submitted && (
                  <div
                    className={`flex items-start gap-2 rounded-lg p-3 text-sm ${
                      isCorrect ? 'bg-success/10 text-success' : 'bg-destructive/5 text-destructive'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div>
                      {!isCorrect && (
                        <p>
                          正确答案：{String.fromCharCode(65 + q.answer)}. {q.options[q.answer]}
                        </p>
                      )}
                      <p className={isCorrect ? '' : 'mt-1 text-muted-foreground'}>{q.explanation}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <Button size="lg" onClick={handleSubmit} disabled={!allAnswered}>
            交卷
          </Button>
        </div>
      )}
    </div>
  );
}
