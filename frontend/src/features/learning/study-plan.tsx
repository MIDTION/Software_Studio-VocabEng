import { RoundScope } from './round';
import { localDay } from './card-review';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Goal = 'Exit Exam' | 'TOEIC';
export type Activity = Goal | 'cards' | 'translate' | 'listen';
export type Plan = { goal: Goal; minutes: 5 | 10 | 15 };
type Credit = Activity | 'trail' | 'unitDaily';
type State = { plan?: Plan; day: string; done: Credit[]; streak?: number; last?: number };
type Context = State & {
  save: (plan: Plan) => void;
  finish: (activity: Credit) => boolean;
  clear: () => void;
  failed: boolean;
};
const PlanContext = createContext<Context | null>(null);
export const useStudyPlan = () => useContext(PlanContext);
const today = () => new Date().toDateString();
const empty = (): State => ({ day: today(), done: [] });

function read(key: string): State {
  const value = JSON.parse(localStorage.getItem(key) ?? 'null');
  const plan = value?.plan;
  if (!plan && !value?.last) return empty();
  if (plan && (!['Exit Exam','TOEIC'].includes(plan.goal) || ![5,10,15].includes(plan.minutes))) return empty();
  const done = value.day === today() && Array.isArray(value.done) ? value.done : [];
  const last = Number.isInteger(value.last) ? value.last : done.length ? localDay() : undefined;
  const streak = Number.isInteger(value.streak) && value.streak > 0 ? value.streak : done.length ? 1 : 0;
  return { plan, day: today(), done, last, streak };
}

export function StudyPlanProvider({ scope, children }: { scope: string; children: ReactNode }) {
  const key = 'vocabeng:plan:v1:' + scope;
  const [state, setState] = useState<State>();
  const [failed, warn] = useState(false);
  useEffect(() => {
    try { setState(read(key)); } catch { warn(true); setState(empty()); }
    const refresh = () => setState(prev => prev && prev.day !== today() ? { ...prev, ...empty() } : prev);
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [key]);

  function store(next: State) {
    setState(next);
    try {
      if (next.plan || next.last) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      warn(false);
    } catch { warn(true); }
  }
  function finish(activity: Credit) {
    if (!state || (!state.plan && activity !== 'trail' && activity !== 'unitDaily')) return false;
    const day = today();
    const done = state.day === day ? state.done : [];
    if (done.includes(activity)) return false;
    const last = localDay();
    const streak = state.last === last ? state.streak : state.last === last - 1 ? (state.streak ?? 0) + 1 : 1;
    store({ ...state, day, done: [...done, activity], last, streak });
    return true;
  }
  return <RoundScope.Provider value={scope}><PlanContext.Provider value={state ? {
    ...state, streak: state.last !== undefined && localDay() - state.last <= 1 ? state.streak : 0,
    failed, finish, save: plan => store({ ...state, plan }), clear: () => store(empty()),
  } : null}>{children}</PlanContext.Provider></RoundScope.Provider>;
}
