import { createContext, useContext, useState } from 'react';
import { Button } from '@/components/ui';
import { useDraft } from './learning-session';

export const RoundScope = createContext('preview');

export function useRound<T extends { index: number }>(
  mode: string, initial: T, valid: (value: T) => boolean,
) {
  const scope = useContext(RoundScope);
  const [state, save, clear] = useDraft('round:' + scope + ':' + mode, initial,
    d => Number.isInteger(d.index) && d.index >= 0 && valid(d));
  const [waiting, wait] = useState(state !== initial);
  const prompt = waiting && <div className="grid gap-4 py-3">
    <h3 className="text-xl font-bold">ฝึกต่อจากข้อที่ {state.index + 1} ไหม?</h3>
    <p>เก็บคำตอบไว้ในแท็บนี้แล้ว ถ้าเริ่มใหม่จะล้างเฉพาะชุดนี้</p>
    <Button onClick={() => wait(false)}>ฝึกต่อ</Button>
    <Button variant="secondary" onClick={() => { update(initial, true); wait(false); }}>เริ่มใหม่</Button>
  </div>;
  function update(next: Partial<T>, finished = false) {
    save({ ...state, ...next });
    if (finished) clear();
  }
  return [state, update, prompt] as const;
}
