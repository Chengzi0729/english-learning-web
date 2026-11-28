// 业务实体类型定义
// EXPORTS: IWordBook, IWord, ISentence, IQuestion, IPassage, IMistake, IStudyRecord, IExamSkill, IExamSummary, IExamTableRow, MistakeSourceType

export interface IWordBook {
  id: string;
  name: string;
  level: string;
  wordCount: number;
  color: string;
}

export interface IWord {
  id: string;
  bookId: string;
  word: string;
  phonetic: string;
  meaning: string;
  example?: string;
  exampleCn?: string;
}

export interface ISentence {
  id: string;
  category: string;
  examType: string;
  en: string;
  cn: string;
  note: string;
}

export interface IQuestion {
  id: string;
  stem: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface IPassage {
  id: string;
  title: string;
  examType: string;
  difficulty: '易' | '中' | '难';
  wordCount: number;
  source: string;
  paragraphs: string[];
  questions: IQuestion[];
}

export type MistakeSourceType = 'reading' | 'word';

export interface IMistake {
  id: string;
  sourceType: MistakeSourceType;
  sourceTitle: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  createdAt: string;
}

export interface IStudyRecord {
  date: string;
  words: number;
  sentences: number;
  readings: number;
  correct: number;
  total: number;
}

export interface IExamSkill {
  name: string;
  percent: number;
}

export interface IExamSummary {
  id: string;
  name: string;
  tagline: string;
  score: string;
  duration: string;
  vocab: string;
  skills: IExamSkill[];
  keyPoint: string;
  position: string;
}

export interface IExamTableRow {
  dimension: string;
  values: string[];
}
