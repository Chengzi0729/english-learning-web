// 词汇量自测：按五档难度抽样 → 各档正确率 × 档容量 → 累加出预估词汇量
// EXPORTS: VOCAB_BANDS, PER_BAND, IVocabTestItem, IVocabBandResult, IVocabTestResult, buildVocabTest, estimateVocab, recommendBook
import { getBookWords } from '@/data/mock';

export const PER_BAND = 10;

export const VOCAB_BANDS = [
  { key: 'zsb', label: '基础段', range: '0–1500', size: 1500, book: '专升本' },
  { key: 'cet', label: '中段', range: '1500–3000', size: 1500, book: '四六级' },
  { key: 'kaoyan', label: '高阶', range: '3000–4500', size: 1500, book: '考研' },
  { key: 'ielts', label: '学术一档', range: '4500–6000', size: 1500, book: '雅思' },
  { key: 'toefl', label: '学术二档', range: '6000–7500', size: 1500, book: '托福' },
] as const;

export interface IVocabTestItem {
  id: string;
  bandKey: string;
  bandIndex: number;
  word: string;
  phonetic: string;
  meaning: string;
}

export interface IVocabBandResult {
  key: string;
  label: string;
  range: string;
  size: number;
  correct: number;
  total: number;
  accuracy: number;
  counted: boolean;
}

export interface IVocabTestResult {
  estimate: number;
  bands: IVocabBandResult[];
  level: string;
  advice: string;
  createdAt: string;
}

function shuffle<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** 每档随机抽 PER_BAND 个词，拼成一轮测试题 */
export function buildVocabTest(): IVocabTestItem[] {
  return VOCAB_BANDS.flatMap((band, bandIndex) => {
    const pool = getBookWords(band.key);
    const picked = shuffle(pool).slice(0, PER_BAND);
    return picked.map((w) => ({
      id: w.id,
      bandKey: band.key,
      bandIndex,
      word: w.word,
      phonetic: w.phonetic,
      meaning: w.meaning,
    }));
  });
}

/**
 * 估算规则：每档容量 1500 词，答题正确率 × 容量后累加。
 * 若某档正确率低于 30%，视为该档及以上还没掌握，更高档位不计分（避免瞎猜把量估高）。
 */
export function estimateVocab(answers: { bandKey: string; known: boolean }[]): IVocabTestResult {
  const bands: IVocabBandResult[] = [];
  let blocked = false;

  for (const band of VOCAB_BANDS) {
    const group = answers.filter((a) => a.bandKey === band.key);
    const correct = group.filter((a) => a.known).length;
    const total = group.length;
    const accuracy = total ? correct / total : 0;
    const counted = !blocked && total > 0;
    if (counted && accuracy < 0.3) blocked = true;
    bands.push({
      key: band.key,
      label: band.label,
      range: band.range,
      size: band.size,
      correct,
      total,
      accuracy: Math.round(accuracy * 1000) / 1000,
      counted,
    });
  }

  const estimate = Math.round(bands.reduce((sum, b) => (b.counted ? sum + b.size * b.accuracy : sum), 0) / 10) * 10;

  const { level, advice } = describeLevel(estimate);
  return { estimate, bands, level, advice, createdAt: new Date().toISOString() };
}

export function describeLevel(estimate: number): { level: string; advice: string } {
  if (estimate < 1200) {
    return {
      level: '基础起步段',
      advice: '先把专升本前 60 个基础词翻透：认读优先，别急着背拼写，每天 20 词循环 3 天。',
    };
  }
  if (estimate < 2500) {
    return {
      level: '专升本中段 / 四级起步',
      advice: '基础够用但不够稳：用专升本词书过一遍 4000 词，同时开始做真题阅读，边读边补词。',
    };
  }
  if (estimate < 3800) {
    return {
      level: '四级通过区间',
      advice: '词汇量接近四级要求：重点转向仔细阅读和听力真题，单词每天保持 20 词复习即可。',
    };
  }
  if (estimate < 5200) {
    return {
      level: '考研 / 六级区间',
      advice: '已进入长难句与真题精读阶段：考研词书挑不会的过第二遍，阅读按篇精读并整理错题。',
    };
  }
  if (estimate < 6500) {
    return {
      level: '雅思 6 分 / 托福起步',
      advice: '词汇已不是瓶颈：雅思补话题词与写作表达，托福重点攻学术听力和 TPO 阅读。',
    };
  }
  return {
    level: '雅思托福区间',
    advice: '词汇储备充足：把时间放在听说输出（跟读、口语录音、写作批改），词汇只做维护性复习。',
  };
}

/** 根据预估词汇量推荐最贴合的词书（band key 与词书 id 一致）。 */
export function recommendBook(estimate: number): { bookId: string; bookName: string } {
  let bandKey: string;
  if (estimate < 2500) bandKey = 'zsb';
  else if (estimate < 3800) bandKey = 'cet';
  else if (estimate < 5200) bandKey = 'kaoyan';
  else if (estimate < 6500) bandKey = 'ielts';
  else bandKey = 'toefl';
  const band = VOCAB_BANDS.find((b) => b.key === bandKey) ?? VOCAB_BANDS[0];
  return { bookId: band.key, bookName: band.book };
}
