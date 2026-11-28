// 学习记录相关的日期与统计工具函数
// EXPORTS: todayStr, dateKey, calcStreak, lastNDays, getTodayRecord
import type { IStudyRecord } from '@/data/types';

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function todayStr(): string {
  return dateKey(new Date());
}

/** 连续打卡天数：今天有记录则从今天起算，否则从昨天往前数 */
export function calcStreak(records: IStudyRecord[]): number {
  const active = new Set(
    records.filter((r) => r.words + r.sentences + r.readings > 0).map((r) => r.date),
  );
  const cursor = new Date();
  if (!active.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  for (;;) {
    if (!active.has(dateKey(cursor))) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** 返回最近 n 天的日期键（升序） */
export function lastNDays(n: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    out.push(dateKey(d));
  }
  return out;
}

export function getTodayRecord(records: IStudyRecord[]): IStudyRecord {
  const key = todayStr();
  return records.find((r) => r.date === key) ?? { date: key, words: 0, sentences: 0, readings: 0, correct: 0, total: 0 };
}
