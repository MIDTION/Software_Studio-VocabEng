import { RoundScope } from './round';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Goal = 'Exit Exam' | 'TOEIC';
export type Activity = Goal | 'cards' | 'translate' | 'listen';
export type Plan = { goal: Goal; minutes: 5 | 10 | 15 };
type State = { plan?: Plan; day: string; done: Activity[] };
type Context = State & {
  save: (plan: Plan) => void;
  finish: (activity: Activity) => void;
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
  if (!plan || !['Exit Exam','TOEIC'].includes(plan.goal) || ![5,10,15].includes(plan.minutes)) return empty();
  const done = value.day === today() && Array.isArray(value.done) ? value.done : [];
  return { plan, day: today(), done };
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
      if (next.plan) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      warn(false);
    } catch { warn(true); }
  }
  function finish(activity: Activity) {
    if (!state?.plan) return;
    const done = state.day === today() ? state.done : [];
    if (!done.includes(activity)) store({ ...state, day: today(), done: [...done, activity] });
  }
  return <RoundScope.Provider value={scope}><PlanContext.Provider value={state ? {
    ...state, failed, finish, save: plan => store({ ...state, plan }), clear: () => store(empty()),
  } : null}>{children}</PlanContext.Provider></RoundScope.Provider>;
}
