// 学习状态共享：Context 与 hook（不含组件，组件在 StudyProvider）
// EXPORTS: IReadingResultItem, IStudyState, IStudyStore, StudyContext, useStudyStore
import { createContext, useContext } from 'react';
import type { IMistake, IStudyRecord } from '@/data/types';

export interface IStudyState {
  /** 已学过的单词 id（防止重复统计） */
  learnedWords: string[];
  /** 标记为“认识”的单词 id */
  knownWords: string[];
  /** 已掌握的句子 id */
  masteredSentences: string[];
  mistakes: IMistake[];
  records: IStudyRecord[];
}

export interface IReadingResultItem {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface IStudyStore {
  state: IStudyState;
  /** 背单词：记录学习并把“认识”状态存档 */
  markWord: (wordId: string, known: boolean) => void;
  /** 批量把自测中认识的词并入已学/认识表，不计入打卡记录 */
  markKnownBatch: (wordIds: string[]) => void;
  /** 记句子：标记掌握状态 */
  markSentence: (id: string, mastered: boolean) => void;
  /** 交阅读答案：判分、写入今日记录、错题入错题本 */
  submitReading: (passageTitle: string, results: IReadingResultItem[]) => void;
  /** 错题本：标记已掌握（移除） */
  resolveMistake: (id: string) => void;
  /** 错题本：删除 */
  removeMistake: (id: string) => void;
}

export const StudyContext = createContext<IStudyStore | null>(null);

export function useStudyStore(): IStudyStore {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error('useStudyStore 必须在 StudyProvider 内使用');
  }
  return ctx;
}
