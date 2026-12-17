import { useEffect, useState } from 'react';

export const menu = {
  dashboard: 'Dashboard',
  placement: 'Placement Test',
  mock: 'Mock Exam',
  mistakes: 'Mistake Review',
  cards: 'Flashcards',
  quests: 'Daily Quests',
  board: 'Leaderboard',
  shop: 'Berry Shop',
  profile: 'Profile',
};
export type Screen =
  | keyof typeof menu
  | 'map'
  | 'practice'
  | 'result'
  | 'roots'
  | 'closet'
  | 'freeze'
  | 'level';
export type Go = (page: Screen) => void;
export type Exam = 'placement' | 'mock';
export type RecordSet = { answers: number[]; submitted: boolean };
export const initial = () => ({
  name: 'MIDTION',
  style: 0,
  owned: [0],
  frozen: false,
  coins: 320,
  bonus: 0,
  claimed: [] as string[],
  saved: [] as string[],
  known: [] as string[],
  day: new Date().toDateString(),
  studied: [] as string[],
  lessons: [] as number[],
  exams: {} as Partial<Record<Exam, RecordSet>>,
});
export type Model = ReturnType<typeof initial>;
export type Update = (patch: Partial<Model>) => void;
const key = 'vocabeng:preview:v2';

export function useWorkspace() {
  const [model, set] = useState(initial);
  const [ready, setReady] = useState(false);
  const [failed, fail] = useState(false);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (data) set({ ...initial(), ...data });
    } catch {
      fail(true);
    }
    setReady(true);
  }, []);
  function update(patch: Partial<Model>) {
    const next = { ...model, ...patch };
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      fail(false);
    } catch {
      fail(true);
    }
  }
  return { model, update, failed, ready };
}

export function today(model: Model) {
  const day = new Date().toDateString();
  return model.day === day
    ? { day, lessons: model.lessons, studied: model.studied, claimed: model.claimed }
    : { day, lessons: [], studied: [], claimed: [] };
}
export const unique = <T>(items: T[], value: T) => Array.from(new Set([...items, value]));
