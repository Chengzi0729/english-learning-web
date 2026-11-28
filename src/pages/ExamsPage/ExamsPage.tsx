import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EXAMS, EXAM_TABLE } from '@/data/mock';
import ExamCard from './ExamCard';

const CORE_ITEMS = [
  {
    title: '词汇是底座，认读优先',
    desc: '词汇量从 4000（专升本）到 10000（托福）不等；国内考试“看到认识”就能应付 70% 以上的题，写作翻译才要求拼写产出。',
  },
  {
    title: '语法 / 长难句决定理解上限',
    desc: '考研阅读、雅思托福听力、专升本翻译写作——长难句读不懂，技巧全白搭；国内考试尤其如此。',
  },
  {
    title: '真题精练 > 海量刷题',
    desc: '每类考试的提分第一关键几乎都是“真题精读 / 精听 + 总结错因”，刷题不总结等于白刷。',
  },
  {
    title: '输入输出双轮驱动',
    desc: '国内考试翻译写作占 20–45% 分值；国际考试听说读写严格等权，口语必须开口练。',
  },
  {
    title: '按目标定主线，不平均用力',
    desc: '时间是最大约束：先打透主线考试，四级词汇与专升本重叠、考研阅读与专升本衔接，雅思托福另开战线。',
  },
];

const PLAN_ITEMS = [
  { stage: '当前主线', target: '专升本', desc: '150 分统考，阅读 60%、输出 40%：4000 核心词每日循环 + 语法主干 + 浙江历年真题 + 每周翻译写作批改。' },
  { stage: '顺带衔接', target: '四六级', desc: '词表与专升本重叠度高，补听力 35% 与段落翻译即可，不必单独重开战线。' },
  { stage: '上岸之后', target: '考研英语二', desc: '阅读 50 分是重心，与专升本阅读能力直接衔接；六级与考研词汇高度重叠，可并行推进。' },
  { stage: '外企 / 出国', target: '雅思、托福', desc: '听说必须单列时间攻，不是“顺带”能拿下的；建议主线落地后再开战线。' },
];

const SOURCE_NOTE = [
  '词汇量数字中，仅考研 5500 与四六级官方词表 5418 词目有官方依据；专升本 / 雅思 / 托福词汇量均为机构口径，官方不公布词表。',
  '“四级 425 分及格线”是社会约定俗成口径，官方只公布常模参照 710 分制、无及格线。',
  '浙江专升本英语考纲结构来自高校招生网转载的考纲全文与 2025 真题分值交叉印证。',
];

export default function ExamsPage() {
  return (
    <div className="min-w-0 space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold md:text-3xl">考试攻略</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          五类考试全景对比，数据来源已分级：官方考纲 / 机构口径。
        </p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="space-y-3 p-6">
          <Badge className="bg-primary/10 text-primary">一句话核心结论</Badge>
          <p className="font-serif text-base leading-relaxed md:text-lg">
            学英语最重要的是：词汇打底 + 真题精练 + 语法（长难句）不放松，这三点五类考试无一例外。
          </p>
          <p className="text-sm text-muted-foreground">
            但技能侧重分两派：国内选拔型考试（专升本 / 四六级 / 考研）重“阅读理解深度”，读写译合计最高占 80 分，靠“看懂”提分；
            国际能力型考试（雅思 / 托福）重“实时交流输出”，听说读写四项等权、口语必考并计入总分，靠“用出来”提分。
          </p>
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-2">
        {EXAMS.map((exam) => (
          <ExamCard key={exam.id} exam={exam} />
        ))}
      </section>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-base">横向对比表</CardTitle>
        </CardHeader>
        <CardContent className="min-w-0">
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">维度</TableHead>
                  {EXAMS.map((exam) => (
                    <TableHead key={exam.id} className="whitespace-nowrap">
                      {exam.name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {EXAM_TABLE.map((row) => (
                  <TableRow key={row.dimension}>
                    <TableCell className="whitespace-nowrap font-medium">{row.dimension}</TableCell>
                    {row.values.map((v, i) => (
                      <TableCell key={i} className="whitespace-nowrap">
                        {v}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">学英语最重要的 5 件事</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {CORE_ITEMS.map((item, i) => (
                <li key={item.title} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">按目标怎么选主线</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {PLAN_ITEMS.map((p) => (
                <li key={p.stage} className="rounded-lg border p-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{p.stage}</Badge>
                    <span className="text-sm font-semibold">{p.target}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardContent className="space-y-2 p-6">
          <p className="text-sm font-semibold">来源注记</p>
          {SOURCE_NOTE.map((note) => (
            <p key={note} className="text-xs leading-relaxed text-muted-foreground">
              · {note}
            </p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
