// 学习状态 Provider：后端 SQLite 为主持久层，localStorage 作离线缓存兜底
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { StudyContext } from '@/store/study-context';
import type { IStudyState, IStudyStore } from '@/store/study-context';
import type { IMistake, IStudyRecord } from '@/data/types';
import { todayStr } from '@/lib/study-utils';
import { fetchStudyState, putStudyState } from '@/lib/ai-client';

const NS = 'english-learning-web';

function loadState(): IStudyState {
  try {
    const raw = localStorage.getItem(`${NS}:study`);
    if (raw) {
      const parsed = JSON.parse(raw) as IStudyState;
      if (parsed && Array.isArray(parsed.records)) return parsed;
    }
  } catch {
    /* 隐私模式等场景静默降级 */
  }
  return { learnedWords: [], knownWords: [], masteredSentences: [], mistakes: [], records: [] };
}

function hasData(s: IStudyState): boolean {
  return (
    s.learnedWords.length > 0 ||
    s.knownWords.length > 0 ||
    s.masteredSentences.length > 0 ||
    s.mistakes.length > 0 ||
    s.records.length > 0
  );
}

export default function StudyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<IStudyState>(loadState);
  const hydratedRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  // 启动时从后端拉取学习状态；后端为空则把本地记录首次同步上去
  useEffect(() => {
    let cancelled = false;
    fetchStudyState()
      .then((remote) => {
        if (cancelled) return;
        if (remote && hasData(remote as IStudyState)) {
          setState(remote as IStudyState);
        } else if (hasData(stateRef.current)) {
          putStudyState(stateRef.current).catch(() => {});
        }
        hydratedRef.current = true;
      })
      .catch(() => {
        if (!cancelled) hydratedRef.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 本地缓存（离线兜底）
  useEffect(() => {
    try {
      localStorage.setItem(`${NS}:study`, JSON.stringify(state));
    } catch {
      /* 隐私模式等场景静默降级 */
    }
  }, [state]);

  // 防抖同步到后端
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = setTimeout(() => {
      putStudyState(state).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [state]);

  const store = useMemo<IStudyStore>(() => {
    const recordDelta = (delta: Partial<Omit<IStudyRecord, 'date'>>) => {
      setState((prev) => {
        const date = todayStr();
        const idx = prev.records.findIndex((r) => r.date === date);
        const base: IStudyRecord =
          idx >= 0 ? prev.records[idx] : { date, words: 0, sentences: 0, readings: 0, correct: 0, total: 0 };
        const merged: IStudyRecord = {
          date,
          words: base.words + (delta.words ?? 0),
          sentences: base.sentences + (delta.sentences ?? 0),
          readings: base.readings + (delta.readings ?? 0),
          correct: base.correct + (delta.correct ?? 0),
          total: base.total + (delta.total ?? 0),
        };
        const records = [...prev.records];
        if (idx >= 0) records[idx] = merged;
        else records.push(merged);
        return { ...prev, records };
      });
    };

    return {
      state,
      markWord: (wordId, known) => {
        setState((prev) => ({
          ...prev,
          learnedWords: prev.learnedWords.includes(wordId) ? prev.learnedWords : [...prev.learnedWords, wordId],
          knownWords: known && !prev.knownWords.includes(wordId) ? [...prev.knownWords, wordId] : prev.knownWords,
        }));
        recordDelta({ words: 1 });
      },
      markKnownBatch: (wordIds) => {
        if (wordIds.length === 0) return;
        setState((prev) => {
          const learned = new Set(prev.learnedWords);
          const known = new Set(prev.knownWords);
          for (const id of wordIds) {
            learned.add(id);
            known.add(id);
          }
          return {
            ...prev,
            learnedWords: [...learned],
            knownWords: [...known],
          };
        });
      },
      markSentence: (id, mastered) => {
        setState((prev) => ({
          ...prev,
          masteredSentences: mastered
            ? prev.masteredSentences.includes(id)
              ? prev.masteredSentences
              : [...prev.masteredSentences, id]
            : prev.masteredSentences.filter((s) => s !== id),
        }));
        if (mastered) recordDelta({ sentences: 1 });
      },
      submitReading: (passageTitle, results) => {
        const correct = results.filter((r) => r.isCorrect).length;
        const newMistakes: IMistake[] = results
          .filter((r) => !r.isCorrect)
          .map((r, i) => ({
            id: `m-${Date.now()}-${i}`,
            sourceType: 'reading' as const,
            sourceTitle: passageTitle,
            question: r.question,
            userAnswer: r.userAnswer,
            correctAnswer: r.correctAnswer,
            createdAt: todayStr(),
          }));
        setState((prev) => ({
          ...prev,
          mistakes: [...prev.mistakes, ...newMistakes],
        }));
        recordDelta({ readings: 1, correct, total: results.length });
      },
      resolveMistake: (id) => {
        setState((prev) => ({ ...prev, mistakes: prev.mistakes.filter((m) => m.id !== id) }));
      },
      removeMistake: (id) => {
        setState((prev) => ({ ...prev, mistakes: prev.mistakes.filter((m) => m.id !== id) }));
      },
    };
  }, [state]);

  return <StudyContext.Provider value={store}>{children}</StudyContext.Provider>;
}
