import { useContext, useState } from 'react';
import { RoundScope } from './round';
import { decks, type Deck } from './exam-vocabulary';

const intervals = [1, 3, 7, 14, 30];
type RecordOfWord = { due: number; level: number; known?: boolean };
type Schedule = Record<string, RecordOfWord>;

export function localDay(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function rate(previous: RecordOfWord | undefined, known: boolean, day: number) {
  if (known && previous && previous.due > day) return { ...previous, known };
  const level = known ? Math.min((previous?.level ?? -1) + 1, intervals.length - 1) : 0;
  return { level, known, due: day + intervals[level] };
}

export function useCardReview() {
  const key = 'berry:reviews:v1:' + useContext(RoundScope);
  const [failed, warn] = useState(false);
  const [schedule, set] = useState<Schedule>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const records = JSON.parse(localStorage.getItem(key) || '{}');
      return Object.fromEntries(Object.entries(records).filter(([, value]) => {
        const r = value as RecordOfWord;
        return r && Number.isInteger(r.due) && Number.isInteger(r.level) && intervals[r.level];
      })) as Schedule;
    } catch { return {}; }
  });
  function mark(word: string, known: boolean) {
    const next = { ...schedule, [word]: rate(schedule[word], known, localDay()) };
    set(next);
    try { localStorage.setItem(key, JSON.stringify(next)); warn(false); }
    catch { warn(true); }
  }
  function plan(deck: Deck) {
    const day = localDay();
    const cards = decks[deck].map(([word], index) => ({ index, due: schedule[word]?.due }));
    const seen = cards.filter(c => c.due !== undefined).sort((a,b) => a.due - b.due);
    const due = seen.filter(c => c.due <= day);
    const fresh = cards.filter(c => c.due === undefined);
    const ready = [...due, ...fresh];
    return {
      queue: (ready.length ? ready : seen).slice(0, 8).map(c => c.index),
      studied: seen.length,
      known: seen.filter(c => schedule[decks[deck][c.index][0]].known === true).length,
      reviewed: seen.slice(0, 8).map(c => c.index),
      due: due.length, fresh: fresh.length,
      next: seen.find(c => c.due > day)?.due,
    };
  }
  return { plan, mark, failed };
}
