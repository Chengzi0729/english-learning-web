// 示例数据：词库、单词、句子、阅读文章、考试对比（内容依据调研整合稿，来源已分级）
import type { IExamSummary, IExamTableRow, IPassage, ISentence, IWord, IWordBook } from './types';
import wordsZsb from './words/zsb.json';
import wordsCet from './words/cet.json';
import wordsKaoyan from './words/kaoyan.json';
import wordsIelts from './words/ielts.json';
import wordsToefl from './words/toefl.json';

// EXPORTS: WORD_BOOKS, WORDS, SENTENCES, PASSAGES, EXAMS, EXAM_TABLE, getBookWords

export const WORD_BOOKS: IWordBook[] = [
  { id: 'zsb', name: '专升本', level: '按 4000 核心词备考（机构口径）', wordCount: 5000, color: '#0F766E' },
  { id: 'cet', name: '四六级', level: '官方词表 5418 词目', wordCount: 5000, color: '#2563EB' },
  { id: 'kaoyan', name: '考研', level: '官方大纲 5500 词', wordCount: 5000, color: '#7C3AED' },
  { id: 'ielts', name: '雅思', level: '6000–8000 词（机构口径）', wordCount: 5000, color: '#D97706' },
  { id: 'toefl', name: '托福', level: '8000–10000 词（机构口径）', wordCount: 5000, color: '#E11D48' },
];

export const WORDS: IWord[] = [
  ...(wordsZsb as IWord[]),
  ...(wordsCet as IWord[]),
  ...(wordsKaoyan as IWord[]),
  ...(wordsIelts as IWord[]),
  ...(wordsToefl as IWord[]),
];

export const SENTENCES: ISentence[] = [
  { id: 's1', category: '真题例句', examType: '专升本', en: 'The more you practice, the better your English will be.', cn: '你练习得越多，英语就会越好。', note: 'the + 比较级…，the + 比较级…，表示“越…越…”。' },
  { id: 's2', category: '写作句型', examType: '通用', en: 'It is widely acknowledged that education plays a vital role in personal development.', cn: '人们普遍认为教育在个人发展中起着重要作用。', note: 'It is + 过去分词 + that 从句，作文开头的万能句。' },
  { id: 's3', category: '日常表达', examType: '通用', en: 'Could you please elaborate on that point?', cn: '你能详细说明一下那一点吗？', note: 'elaborate on 表示“详细阐述”，口语与写作都常用。' },
  { id: 's4', category: '真题例句', examType: '四六级', en: 'Only by working hard can we achieve our goals.', cn: '只有通过努力，我们才能实现目标。', note: 'Only + 状语位于句首时，主句部分倒装（can we…）。' },
  { id: 's5', category: '写作句型', examType: '通用', en: 'From my perspective, the advantages outweigh the disadvantages.', cn: '在我看来，利大于弊。', note: 'outweigh 表示“超过”，议论文利弊分析的常用表达。' },
  { id: 's6', category: '真题例句', examType: '雅思', en: 'Although the cost is high, the long-term benefits are undeniable.', cn: '尽管成本很高，长期收益是不可否认的。', note: 'Although 引导让步状语从句，主句不能再用 but。' },
  { id: 's7', category: '真题例句', examType: '专升本', en: 'Practice is the key to mastering a foreign language.', cn: '练习是掌握一门外语的关键。', note: '动名词作介词宾语，the key to + doing。' },
  { id: 's8', category: '写作句型', examType: '通用', en: 'It is universally believed that a good habit can change one’s life.', cn: '人们普遍认为好习惯可以改变人生。', note: 'It is + 过去分词 + that 从句。' },
  { id: 's9', category: '真题例句', examType: '四六级', en: 'No sooner had he arrived than the meeting began.', cn: '他刚到会议就开始了。', note: 'No sooner…than…结构，主句部分倒装。' },
  { id: 's10', category: '日常表达', examType: '通用', en: 'I’d rather not take sides in this argument.', cn: '我宁愿在这场争论中不站队。', note: 'would rather not + 动词原形。' },
  { id: 's11', category: '真题例句', examType: '考研', en: 'It is not what we do once but what we do continuously that matters.', cn: '重要的不是做一次什么，而是持续做什么。', note: '强调句 It is…that…。' },
  { id: 's12', category: '真题例句', examType: '雅思', en: 'The government should invest more in renewable energy sources.', cn: '政府应加大在可再生能源上的投入。', note: 'invest in + n.；should + 动词原形表建议。' },
  { id: 's13', category: '写作句型', examType: '通用', en: 'There is no denying that the Internet has reshaped our daily lives.', cn: '不可否认互联网重塑了我们的日常生活。', note: 'There is no denying that…。' },
  { id: 's14', category: '真题例句', examType: '托福', en: 'The professor’s lecture illustrated how climate affects migration patterns.', cn: '教授的讲座说明了气候如何影响迁徙模式。', note: 'illustrate + 宾语从句。' },
  { id: 's15', category: '日常表达', examType: '通用', en: 'Would you mind if I borrowed your notes for a while?', cn: '你介意我借用一下你的笔记吗？', note: 'Would you mind if + 一般过去时（虚拟）。' },
  { id: 's16', category: '真题例句', examType: '专升本', en: 'The more we read, the more we realize how little we know.', cn: '我们读得越多，就越意识到自己知道的太少。', note: 'the + 比较级…, the + 比较级…。' },
  { id: 's17', category: '写作句型', examType: '通用', en: 'In conclusion, the benefits of lifelong learning far outweigh its costs.', cn: '总之，终身学习的好处远大于其成本。', note: 'In conclusion 引出结论段。' },
  { id: 's18', category: '真题例句', examType: '四六级', en: 'Not until the deadline passed did he submit his essay.', cn: '直到截止日期过去他才提交论文。', note: 'Not until + 从句放句首，主句倒装。' },
  { id: 's19', category: '真题例句', examType: '考研', en: 'The data, collected over five years, reveal a clear pattern.', cn: '五年来收集的数据揭示了清晰的模式。', note: '插入的过去分词短语作定语。' },
  { id: 's20', category: '真题例句', examType: '雅思', en: 'Cities are becoming increasingly crowded, which puts pressure on public services.', cn: '城市越来越拥挤，这给公共服务带来压力。', note: 'which 引导非限制性定语从句。' },
  { id: 's21', category: '日常表达', examType: '通用', en: 'Could you speak a little slower, please?', cn: '请你说慢一点好吗？', note: 'a little 修饰比较级 slower。' },
  { id: 's22', category: '写作句型', examType: '通用', en: 'It goes without saying that vocabulary is the foundation of English.', cn: '不言而喻，词汇是英语的基础。', note: 'It goes without saying that…。' },
  { id: 's23', category: '真题例句', examType: '托福', en: 'The researchers attribute the change to a rise in temperature.', cn: '研究人员将这一变化归因于气温升高。', note: 'attribute A to B 把 A 归因于 B。' },
  { id: 's24', category: '真题例句', examType: '专升本', en: 'Hardly had I entered the classroom when the bell rang.', cn: '我刚进教室铃就响了。', note: 'Hardly…when…，主句倒装。' },
  { id: 's25', category: '写作句型', examType: '通用', en: 'For one thing, it improves efficiency; for another, it saves costs.', cn: '一方面它提高效率，另一方面它节省成本。', note: 'For one thing…for another…。' },
  { id: 's26', category: '真题例句', examType: '四六级', en: 'It is high time that we took measures to protect the environment.', cn: '是我们采取措施保护环境的时候了。', note: 'It is high time that + 过去式（虚拟）。' },
  { id: 's27', category: '真题例句', examType: '考研', en: 'What distinguishes successful learners is their ability to reflect.', cn: '区分成功学习者的，是他们反思的能力。', note: 'What 引导主语从句。' },
  { id: 's28', category: '日常表达', examType: '通用', en: 'I’m afraid I can’t agree with you on that point.', cn: '恐怕在这一点上我不能同意你。', note: 'be afraid 在此表委婉拒绝。' },
  { id: 's29', category: '真题例句', examType: '雅思', en: 'Despite the initial setbacks, the project eventually succeeded.', cn: '尽管最初受挫，项目最终成功了。', note: 'Despite + 名词短语。' },
  { id: 's30', category: '写作句型', examType: '通用', en: 'Given the rapid development of technology, we should keep learning.', cn: '鉴于科技的快速发展，我们应该持续学习。', note: 'Given + 名词短语表“鉴于”。' },
  { id: 's31', category: '真题例句', examType: '托福', en: 'Without sufficient evidence, the conclusion remains questionable.', cn: '没有足够的证据，这个结论仍然存疑。', note: 'Without + 名词短语表条件。' },
  { id: 's32', category: '真题例句', examType: '专升本', en: 'It is necessary for college students to develop good study habits.', cn: '大学生有必要养成好的学习习惯。', note: 'It is necessary for sb. to do sth.。' },
  { id: 's33', category: '写作句型', examType: '通用', en: 'Last but not least, we should cultivate a positive attitude.', cn: '最后但同样重要的是，我们应该培养积极的态度。', note: 'Last but not least 用于列举末尾。' },
  { id: 's34', category: '真题例句', examType: '考研', en: 'So important is practice that no amount of theory can replace it.', cn: '实践如此重要，再多的理论也无法取代。', note: 'So + adj. 放句首引起倒装。' },
  { id: 's35', category: '日常表达', examType: '通用', en: 'Let me put it in another way.', cn: '让我换一种说法。', note: 'put it in another way。' },
  { id: 's36', category: '真题例句', examType: '雅思', en: 'Exposure to different cultures broadens one’s mind.', cn: '接触不同文化能开阔眼界。', note: 'exposure to + n.。' },
  { id: 's37', category: '写作句型', examType: '通用', en: 'From what has been discussed above, we may draw a conclusion.', cn: '综上所述，我们可以得出结论。', note: 'From what has been discussed above… 作文收尾句。' },
  { id: 's38', category: '真题例句', examType: '托福', en: 'The theory holds that learning is most effective when it is meaningful.', cn: '该理论认为学习在有意义时最有效。', note: 'hold that… 主张。' },
  { id: 's39', category: '真题例句', examType: '四六级', en: 'Much as I admire his courage, I doubt his plan.', cn: '尽管我佩服他的勇气，我怀疑他的计划。', note: 'Much as 引导让步状语从句。' },
  { id: 's40', category: '日常表达', examType: '通用', en: 'Keep up the good work; you’re making steady progress.', cn: '继续保持，你在稳步进步。', note: 'keep up 保持。' },
];

export const PASSAGES: IPassage[] = [
  {
    id: 'p1',
    title: 'The Power of Reading',
    examType: '专升本',
    difficulty: '易',
    wordCount: 260,
    source: '模拟题（依据浙江专升本阅读题型编写）',
    paragraphs: [
      'Reading is one of the most valuable habits a person can develop. It opens the door to new ideas and helps us understand the world better. Many successful people say that reading has changed their lives.',
      'However, in the age of short videos, fewer young people spend time on books. They prefer quick information to deep thinking. As a result, their ability to focus becomes weaker and weaker.',
      'The good news is that reading is a skill that can be trained. If you read for thirty minutes every day, you will soon notice improvements in both speed and comprehension. Start with something easy, and do not give up.',
    ],
    questions: [
      { id: 'p1q1', stem: 'What does the writer say about reading?', options: ['It is a waste of time.', 'It helps people understand the world.', 'It is only useful for students.', 'It makes people busier.'], answer: 1, explanation: '第一段指出阅读“帮助我们更好地理解世界”，故选 B。' },
      { id: 'p1q2', stem: 'Why do fewer young people read books today?', options: ['Books are too expensive.', 'They prefer quick information.', 'They have no free time.', 'Reading is too difficult.'], answer: 1, explanation: '第二段说年轻人“更喜欢快速信息而不是深度思考”，故选 B。' },
    ],
  },
  {
    id: 'p2',
    title: 'Digital Life and Concentration',
    examType: '四六级',
    difficulty: '中',
    wordCount: 330,
    source: '模拟题（依据 CET 仔细阅读题型编写）',
    paragraphs: [
      'Smartphones have made our lives more convenient, but they have also created a new problem: a shrinking attention span. Researchers find that many people check their phones every few minutes, even when they are not expecting an important message.',
      'The constant switching between tasks, known as task-switching, makes it harder for the brain to focus on one thing for a long time. Studies suggest that this habit may reduce the quality of deep work, such as reading a long article or solving a difficult problem.',
      'Experts recommend a simple solution: set aside “phone-free” periods every day. During these periods, put the phone in another room and give your full attention to one task. It may feel uncomfortable at first, but the ability to concentrate can be rebuilt with practice.',
    ],
    questions: [
      { id: 'p2q1', stem: 'What problem do smartphones bring according to the passage?', options: ['Higher phone prices.', 'Longer working hours.', 'A shrinking attention span.', 'More social activities.'], answer: 2, explanation: '第一段明确指出手机带来了“注意力时长缩短”的问题，故选 C。' },
      { id: 'p2q2', stem: 'What does “task-switching” refer to in the second paragraph?', options: ['Doing one task for a long time.', 'Constantly switching between tasks.', 'Skipping difficult tasks.', 'Working under pressure.'], answer: 1, explanation: '第二段用 task-switching 指代“在不同任务间频繁切换”，故选 B。' },
      { id: 'p2q3', stem: 'What is the experts’ advice on rebuilding concentration?', options: ['Use more apps.', 'Avoid difficult work.', 'Set aside phone-free periods.', 'Work faster.'], answer: 2, explanation: '第三段专家建议每天设置“无手机时段”，故选 C。' },
    ],
  },
  {
    id: 'p3',
    title: 'The Value of Slow Thinking',
    examType: '考研',
    difficulty: '难',
    wordCount: 380,
    source: '模拟题（依据考研英语阅读长难句风格编写）',
    paragraphs: [
      'In a culture that prizes speed, slow thinking is often dismissed as inefficiency. Yet the ability to pause, question assumptions, and examine evidence is precisely what separates careful judgment from impulsive reaction.',
      'Consider the way we consume news. A headline flashes across the screen, and within seconds an opinion forms. What is lost in this process is the second thought—the one that asks whether the source is reliable, whether the claim is complete, and whether alternative explanations exist.',
      'Educators argue that slow thinking is a skill that must be deliberately cultivated. It requires creating time for uncertainty, tolerating the discomfort of not knowing, and resisting the urge to close a question as soon as it opens. The reward, however, is substantial: decisions that survive both reflection and time.',
    ],
    questions: [
      { id: 'p3q1', stem: 'What does the author think of slow thinking in modern culture?', options: ['It is valued by most people.', 'It is often regarded as inefficient.', 'It is unnecessary for daily life.', 'It slows down personal growth.'], answer: 1, explanation: '首句即指出崇尚速度的文化常把慢思考看作低效，故选 B。' },
      { id: 'p3q2', stem: 'What is lost in the process of forming an opinion quickly?', options: ['The chance to share the news.', 'The second thought that checks the source.', 'The ability to read headlines.', 'The interest in current affairs.'], answer: 1, explanation: '第二段说快速形成观点时丢失的是“追问来源与完整性的第二次思考”，故选 B。' },
    ],
  },
  {
    id: 'p4',
    title: 'The Importance of Regular Exercise',
    examType: '专升本',
    difficulty: '易',
    wordCount: 280,
    source: '模拟题（依据浙江专升本阅读题型编写）',
    paragraphs: [
      'Exercise is one of the simplest ways to stay healthy, yet many people still find it hard to start. Doctors say that regular exercise can lower the risk of heart disease, improve sleep, and even reduce stress. Even thirty minutes of walking a day makes a real difference.',
      'Why do people give up so easily? The main reason is that they set goals that are too big. A plan that begins with “exercise two hours every day” rarely lasts. In contrast, small steps such as taking the stairs or walking to the bus stop are easier to keep.',
      'The key is consistency, not intensity. Choose an activity you enjoy, do it at the same time every day, and record your progress. When exercise becomes a habit, it no longer feels like a task. In the long run, steady effort beats sudden bursts of energy.',
    ],
    questions: [
      { id: 'p4q1', stem: 'What is the main idea of the passage?', options: ['Exercise is too difficult for most people.', 'Regular exercise is important and can be kept through small steps.', 'Only doctors should recommend exercise.', 'Walking is the only useful exercise.'], answer: 1, explanation: '全文围绕“规律运动重要且可通过小步骤坚持”展开，故选 B。' },
      { id: 'p4q2', stem: 'Why do many people give up exercise easily?', options: ['They are too busy to walk.', 'Their goals are too big to keep.', 'Exercise is not helpful.', 'Doctors discourage them.'], answer: 1, explanation: '第二段指出放弃的主因是“目标定得太大”，故选 B。' },
      { id: 'p4q3', stem: 'What does the writer suggest about building an exercise habit?', options: ['Exercise two hours every day.', 'Avoid recording your progress.', 'Start with small steps and stay consistent.', 'Only exercise on weekends.'], answer: 2, explanation: '第三段强调“坚持比强度重要”，建议小步开始并保持规律，故选 C。' },
      { id: 'p4q4', stem: 'What does “consistency” mean in the last paragraph?', options: ['Doing something regularly without stopping.', 'Doing something very fast.', 'Doing something alone.', 'Doing something only once.'], answer: 0, explanation: '从上下文看 consistency 指“持续、规律地做”，故选 A。' },
    ],
  },
  {
    id: 'p5',
    title: 'Remote Work: A Double-Edged Sword',
    examType: '四六级',
    difficulty: '中',
    wordCount: 340,
    source: '模拟题（依据 CET 仔细阅读题型编写）',
    paragraphs: [
      'Remote work has grown rapidly in recent years. For many employees, it means no long commutes and more time with family. Companies, in turn, can save money on office space and hire talent from anywhere. These advantages explain why so many firms have adopted flexible arrangements.',
      'Yet the picture is not entirely bright. Working from home blurs the line between work and life, and some workers report feeling lonely or missing the spontaneous communication that offices provide. Managers also complain that it is harder to build trust and to evaluate performance fairly when people cannot be observed directly.',
      'The solution is not to choose one extreme, but to design hybrid models that fit each team. Clear rules about availability, regular face-to-face meetings, and honest feedback systems all help. As one expert puts it, the future of work is not about where you sit, but about how well you cooperate.',
    ],
    questions: [
      { id: 'p5q1', stem: 'What advantage of remote work is mentioned in the first paragraph?', options: ['It increases office costs.', 'It saves commuting time for employees.', 'It reduces the need for technology.', 'It limits the pool of talent.'], answer: 1, explanation: '第一段提到远程工作“省去通勤、陪伴家人”，故选 B。' },
      { id: 'p5q2', stem: 'What problem do some remote workers face?', options: ['Too much face-to-face communication.', 'A clear line between work and life.', 'Loneliness and loss of spontaneous communication.', 'Lower salaries.'], answer: 2, explanation: '第二段提到居家办公带来孤独感和沟通缺失，故选 C。' },
      { id: 'p5q3', stem: 'Why do managers find evaluation difficult in remote work?', options: ['Employees work too hard.', 'Performance is hard to observe directly.', 'Meetings are too frequent.', 'Technology is unreliable.'], answer: 1, explanation: '第二段说管理者难以直接观察员工从而公平评价，故选 B。' },
      { id: 'p5q4', stem: 'What is the writer’s attitude towards the future of work?', options: ['It should return to offices completely.', 'It should rely only on remote work.', 'It should be a balanced hybrid model.', 'It is impossible to change.'], answer: 2, explanation: '第三段主张“混合模式”，故选 C。' },
    ],
  },
  {
    id: 'p6',
    title: 'The Paradox of Choice',
    examType: '考研',
    difficulty: '难',
    wordCount: 380,
    source: '模拟题（依据考研英语阅读长难句风格编写）',
    paragraphs: [
      'Conventional wisdom holds that more choice is always better, since freedom to choose is the foundation of a free society. Yet a growing body of research suggests that beyond a certain point, additional options stop liberating us and begin to paralyze us, a phenomenon known as the paradox of choice.',
      'When consumers face dozens of similar products, the cost of comparison rises sharply. Each decision forces them to weigh trade-offs, and the fear of making the wrong choice grows. Studies show that in such situations people are more likely to postpone the decision, or to feel less satisfied with whatever they finally pick, haunted by the thought of the road not taken.',
      'The implication is not that we should eliminate choice, but that we should learn to manage it. Setting personal criteria in advance, limiting options deliberately, and accepting “good enough” rather than perfect are strategies that restore both efficiency and peace of mind. In an age of endless alternatives, the ability to choose less may itself become a form of wisdom.',
    ],
    questions: [
      { id: 'p6q1', stem: 'What is the “paradox of choice” according to the passage?', options: ['More options always bring more satisfaction.', 'Too many options can paralyze and dissatisfy us.', 'Choice is the foundation of a free society.', 'Fewer options lead to worse decisions.'], answer: 1, explanation: '第一段给出定义：选项过多反而让人瘫痪、不满，故选 B。' },
      { id: 'p6q2', stem: 'Why do people feel less satisfied after choosing among many options?', options: ['They always choose the best product.', 'They worry about the choices they did not make.', 'They cannot afford the products.', 'They dislike comparing prices.'], answer: 1, explanation: '第二段说人们被“未走之路”困扰而满意度下降，故选 B。' },
      { id: 'p6q3', stem: 'Which of the following does the author recommend?', options: ['Eliminating all choices.', 'Setting criteria in advance and accepting good enough.', 'Always pursuing the perfect choice.', 'Comparing every possible option.'], answer: 1, explanation: '第三段建议预设标准、限制选项、接受“足够好”，故选 B。' },
      { id: 'p6q4', stem: 'What is the author’s attitude towards managing choice?', options: ['Doubtful.', 'Negative.', 'Supportive.', 'Indifferent.'], answer: 2, explanation: '作者把“少选”称为一种智慧，态度是支持的，故选 C。' },
    ],
  },
  {
    id: 'p7',
    title: 'Urban Green Spaces',
    examType: '雅思',
    difficulty: '中',
    wordCount: 320,
    source: '模拟题（依据雅思阅读题型编写）',
    paragraphs: [
      'Parks, gardens and tree-lined streets are often seen as luxuries in crowded cities, but a growing number of studies treat them as essential infrastructure. Green spaces cool the air, absorb rainwater, and provide habitats for wildlife. They also encourage residents to walk, cycle and socialize outdoors.',
      'The health benefits are equally striking. Research conducted in several large cities found that people living within a short walk of a park reported lower stress levels and better mental health. Children who play in green areas tend to be more active, and elderly residents use public gardens as places for exercise and conversation.',
      'Despite this evidence, many city governments still cut spending on green spaces when budgets are tight. Urban planners argue that the opposite approach is needed: integrating greenery into new housing projects, protecting existing parks, and involving local communities in their design. A city that invests in nature, they conclude, invests in the health of its citizens.',
    ],
    questions: [
      { id: 'p7q1', stem: 'Why are green spaces considered “essential infrastructure” in the passage?', options: ['They are expensive to build.', 'They cool the air and benefit health.', 'They attract tourists only.', 'They replace public transport.'], answer: 1, explanation: '第一段列举了降温、蓄水、栖息地等基础设施功能，故选 B。' },
      { id: 'p7q2', stem: 'What did the research in large cities show?', options: ['Parks increase stress levels.', 'Living near a park is linked to better mental health.', 'Children avoid green areas.', 'Elderly people dislike public gardens.'], answer: 1, explanation: '第二段研究显示靠近公园的人压力更低、心理更健康，故选 B。' },
      { id: 'p7q3', stem: 'What do urban planners suggest?', options: ['Cut spending on parks.', 'Ignore local communities.', 'Integrate greenery into housing projects.', 'Build fewer green spaces.'], answer: 2, explanation: '第三段规划者建议把绿化融入新建住房并保护公园，故选 C。' },
      { id: 'p7q4', stem: 'What is the main purpose of the passage?', options: ['To argue that green spaces are valuable and should be protected.', 'To describe how to build a park.', 'To compare cities around the world.', 'To criticize residents who use parks.'], answer: 0, explanation: '全文论证绿地价值并呼吁保护投入，故选 A。' },
    ],
  },
  {
    id: 'p8',
    title: 'How Birds Navigate',
    examType: '托福',
    difficulty: '难',
    wordCount: 360,
    source: '模拟题（依据托福学术阅读题型编写）',
    paragraphs: [
      'Every autumn, millions of birds travel thousands of kilometers to warmer regions, and scientists have long wondered how they find their way. Early researchers believed that birds relied mainly on landmarks such as rivers and coastlines. Later experiments, however, showed that many species can navigate even across open ocean where no landmarks exist.',
      'A series of carefully controlled studies revealed that birds use multiple cues in combination. During the day, they orient by the position of the sun, compensating for its movement across the sky. At night, the pattern of stars provides a reference. More surprisingly, experiments with artificial magnetic fields demonstrated that birds possess a sensitivity to the Earth’s magnetic field, which functions as a backup system in cloudy conditions.',
      'The significance of this research extends beyond ornithology. Understanding how animals process environmental information helps engineers design more reliable navigation systems for drones and autonomous vehicles. It also reminds us that even the most advanced technology may benefit from the simplicity and robustness of solutions that evolution has refined over millions of years.',
    ],
    questions: [
      { id: 'p8q1', stem: 'What did early researchers believe about bird navigation?', options: ['Birds rely on the Earth’s magnetic field.', 'Birds use landmarks such as rivers and coastlines.', 'Birds navigate by the stars only.', 'Birds cannot navigate over the ocean.'], answer: 1, explanation: '第一段说早期研究者认为鸟类主要靠地标导航，故选 B。' },
      { id: 'p8q2', stem: 'Which cue do birds use at night according to the passage?', options: ['The position of the sun.', 'The pattern of stars.', 'The smell of the ocean.', 'The direction of the wind.'], answer: 1, explanation: '第二段说明夜间鸟以星象为参照，故选 B。' },
      { id: 'p8q3', stem: 'What did the magnetic field experiments demonstrate?', options: ['Birds ignore magnetic fields.', 'Birds have a magnetic sense that works as a backup.', 'Magnetic fields confuse birds.', 'Only young birds use magnetic cues.'], answer: 1, explanation: '第二段实验证明鸟类有磁感且作为多云时的备用系统，故选 B。' },
      { id: 'p8q4', stem: 'Why is the research significant beyond ornithology?', options: ['It helps design navigation systems for drones.', 'It proves birds are intelligent.', 'It explains climate change.', 'It reduces the need for satellites.'], answer: 0, explanation: '第三段说研究有助于设计无人机等导航系统，故选 A。' },
    ],
  },
  {
    id: 'p9',
    title: 'Small Habits, Big Changes',
    examType: '专升本',
    difficulty: '易',
    wordCount: 280,
    source: '模拟题（依据浙江专升本阅读题型编写）',
    paragraphs: [
      'Many students want to improve their English but do not know where to start. They buy many books, download many apps, and then give up within a week. The problem is not that they lack ability; it is that they expect too much too quickly.',
      'Research on habit formation offers a different path. When a new behavior is very small, such as reading one page or memorizing five words, it is easy to repeat. Over time, these small actions add up. A student who learns just ten words a day will know more than three thousand words in a year—enough to make a real difference in an exam.',
      'The secret is to connect the new habit to an existing routine. For example, review five words right after dinner, or listen to English while taking a shower. Once the habit becomes automatic, you can gradually increase the amount. Remember: it is better to do a little every day than a lot once a week.',
    ],
    questions: [
      { id: 'p9q1', stem: 'Why do many students give up learning English quickly?', options: ['They lack the ability to learn.', 'They expect too much too quickly.', 'They have no books or apps.', 'They dislike English.'], answer: 1, explanation: '第一段指出放弃的原因是“期望过高、急于求成”，故选 B。' },
      { id: 'p9q2', stem: 'What does the research suggest about building habits?', options: ['Start with big goals.', 'Make the new behavior very small.', 'Avoid repeating actions.', 'Change everything at once.'], answer: 1, explanation: '第二段说行为越小越容易坚持，故选 B。' },
      { id: 'p9q3', stem: 'How many words will ten words a day bring in a year?', options: ['About 1,000.', 'About 3,000.', 'About 5,000.', 'About 10,000.'], answer: 1, explanation: '第二段计算每天 10 词一年超过 3000 词，故选 B。' },
      { id: 'p9q4', stem: 'What is the writer’s final advice?', options: ['Do a lot once a week.', 'Connect the habit to an existing routine.', 'Only study before exams.', 'Avoid increasing the amount.'], answer: 1, explanation: '第三段建议把新习惯与现有日常挂钩，故选 B。' },
    ],
  },
  {
    id: 'p10',
    title: 'Sleep and Memory',
    examType: '四六级',
    difficulty: '中',
    wordCount: 330,
    source: '模拟题（依据 CET 仔细阅读题型编写）',
    paragraphs: [
      'For decades, students have been told that a good night’s sleep before an exam is as important as reviewing notes. Recent research in neuroscience now explains why. During sleep, the brain does not simply rest; it actively processes the information learned during the day, moving key facts from short-term storage into long-term memory.',
      'One influential study asked participants to memorize word lists, then divided them into two groups. One group slept normally, while the other stayed awake all night. When tested the next day, the sleepers remembered significantly more words. Brain scans showed that during deep sleep, the same regions active during learning were reactivated, as if the brain were replaying the lesson.',
      'The practical message is clear: pulling an all-nighter is an inefficient way to study. Instead, students should space their learning over several days and protect their sleep, especially the night after studying new material. A short nap after a study session can also help. Memory, it turns out, is built as much in bed as at the desk.',
    ],
    questions: [
      { id: 'p10q1', stem: 'What does the brain do during sleep according to the passage?', options: ['It rests completely.', 'It processes and stores information learned during the day.', 'It forgets everything learned.', 'It produces new hormones only.'], answer: 1, explanation: '第一段说睡眠时大脑主动把短期信息转入长期记忆，故选 B。' },
      { id: 'p10q2', stem: 'What did the study with word lists find?', options: ['Sleepers remembered fewer words.', 'Both groups performed the same.', 'Sleepers remembered significantly more words.', 'Staying awake improved memory.'], answer: 2, explanation: '第二段实验显示睡觉组记住的单词显著更多，故选 C。' },
      { id: 'p10q3', stem: 'What does the author advise students to do?', options: ['Pull an all-nighter before exams.', 'Space learning over days and protect sleep.', 'Avoid naps after studying.', 'Study only at night.'], answer: 1, explanation: '第三段建议分散学习并保证睡眠、适当小憩，故选 B。' },
      { id: 'p10q4', stem: 'What is the main idea of the passage?', options: ['Sleep is a waste of study time.', 'Sleep plays a key role in memory formation.', 'Memory is fixed and cannot change.', 'Exams should be removed.'], answer: 1, explanation: '全文说明睡眠对记忆形成的关键作用，故选 B。' },
    ],
  },
];

export const EXAMS: IExamSummary[] = [
  {
    id: 'zsb', name: '专升本英语（浙江）', tagline: '得阅读者得天下，读写译占 100%', score: '150 分', duration: '150 分钟',
    vocab: '3500–4500（按 4000 备）', position: '介于省三级与四级之间',
    skills: [{ name: '阅读', percent: 40 }, { name: '综合测试', percent: 20 }, { name: '翻译', percent: 20 }, { name: '写作', percent: 20 }],
    keyPoint: '4000 核心词按“看到认识”循环 + 语法主干（时态语态/三大从句/非谓语/主谓一致）+ 浙江历年真题精练 + 限时模考。',
  },
  {
    id: 'cet', name: '大学英语四六级', tagline: '听力阅读并重，听读合计 70%', score: '710 分（常模）', duration: '四级 125 分钟 / 六级 130 分钟',
    vocab: '官方词表 5418 词目', position: '大学英语基础线（四级）',
    skills: [{ name: '听力', percent: 35 }, { name: '阅读', percent: 35 }, { name: '写作', percent: 15 }, { name: '翻译', percent: 15 }],
    keyPoint: '真题精听三步（听写—跟读—裸听）拉听力分；仔细阅读优先做；翻译背中国文化主题词；写作背模板 + 每周手写批改。',
  },
  {
    id: 'kaoyan', name: '考研英语（一/二）', tagline: '得阅读者得天下的极致，读写合计 80 分', score: '100 分', duration: '180 分钟',
    vocab: '官方大纲 5500 词', position: '选拔研究人才，难度最高',
    skills: [{ name: '阅读', percent: 50 }, { name: '写作', percent: 30 }, { name: '翻译', percent: 10 }, { name: '完形', percent: 10 }],
    keyPoint: '近 15–20 年阅读真题逐篇精读（每句能翻译、每选项能说清对错）；高频词结合真题语境记熟词僻义；大小作文模板 + 限时批改。',
  },
  {
    id: 'ielts', name: '雅思 IELTS（A 类）', tagline: '实时交流输出，口语必考计分', score: '9 分（四项平均）', duration: '2 小时 45 分',
    vocab: '6000–8000（机构口径）', position: '英语交流能力考试',
    skills: [{ name: '听力', percent: 25 }, { name: '阅读', percent: 25 }, { name: '写作', percent: 25 }, { name: '口语', percent: 25 }],
    keyPoint: '真题精听 + 听写；口语每天 2 分钟录音回听（背模板会被压分）；写作每周 2–3 篇批改；剑雅整套限时模考。',
  },
  {
    id: 'toefl', name: '托福 TOEFL iBT', tagline: '学术课堂综合应用，听力贯穿综合题', score: '120 分（四项各 30）', duration: '约 2 小时',
    vocab: '8000–10000（机构口径）', position: '英语学术课堂能力考试',
    skills: [{ name: '听力', percent: 25 }, { name: '阅读', percent: 25 }, { name: '写作', percent: 25 }, { name: '口语', percent: 25 }],
    keyPoint: '学术听力是生命线（听结构：论点/举例/转折）；综合口语框架内化 + 计时录音；打字速度；TPO 整套限时模考。',
  },
];

export const EXAM_TABLE: IExamTableRow[] = [
  { dimension: '满分', values: ['150 分', '710 分（常模）', '100 分', '9 分（四项平均）', '120 分（四项各 30）'] },
  { dimension: '时长', values: ['150 分钟', '125 / 130 分钟', '180 分钟', '2 小时 45 分', '约 2 小时'] },
  { dimension: '词汇量', values: ['3500–4500（按 4000 备）', '官方词表 5418 词目', '官方大纲 5500', '6000–8000（机构）', '8000–10000（机构）'] },
  { dimension: '听力', values: ['不考', '35%', '不考', '25%（等权）', '25%（贯穿综合题）'] },
  { dimension: '阅读', values: ['40%', '35%', '50%', '25%', '25%'] },
  { dimension: '写作', values: ['20%', '15%', '英一 30% / 英二 25%', '25%', '25%'] },
  { dimension: '翻译', values: ['20%', '15%', '英一 10% / 英二 15%', '无独立翻译', '无独立翻译'] },
  { dimension: '口语', values: ['不考', '选考不计分', '不考', '25% 真人对话', '25% 机考录音'] },
  { dimension: '难度定位', values: ['介于省三级与四级之间', '大学英语基础线', '选拔研究人才，最高', '交流能力考试', '学术课堂能力考试'] },
];

export function getBookWords(bookId: string): IWord[] {
  return WORDS.filter((w) => w.bookId === bookId);
}
