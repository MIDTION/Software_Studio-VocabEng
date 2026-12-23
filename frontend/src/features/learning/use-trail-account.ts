import {useCallback, useEffect, useRef, useState} from 'react';
import {getBrowserClient} from '@/lib/supabase/client';
import type {TrailState} from './trail-map';

type Action = 'read'|'goal'|'guide'|'pick'|'check'|'advance'|'retry';
type Snapshot = { state: TrailState; revision:number; xp:number; streak:number; serverTime:number; conflict:boolean };

export function useTrailAccount(enabled:boolean, scope:string) {
  const [snapshot, show] = useState<Snapshot>();
  const [pending, wait] = useState(false);
  const [error, report] = useState('');
  const lock = useRef(false);
  const current = useRef<Snapshot | undefined>(undefined);
  const [offset, setOffset] = useState(0);
  const request = useCallback(async (action:Action='read',value='')=>{
    if(!enabled || lock.current) return;
    lock.current=true;
    wait(true);
    try {
      const {data,error} = await getBrowserClient().rpc('trail_v2',{
        p_revision:current.current?.revision ?? 0,p_action:action,p_value:value,
      });
      if(error || !data?.state || !Number.isInteger(data.revision)) throw Error('Unavailable');
      const result:Snapshot=data;
      setOffset(result.serverTime-Date.now());
      current.current=result;
      show(result);
      report(result.conflict ? 'อีกหน้าต่างบันทึกก่อนแล้ว โหลดจุดล่าสุดให้แล้ว กรุณาตรวจอีกครั้ง' : '');
      return result;
    } catch {
      report('ยังไม่ยืนยันผลจากบัญชี ตรวจการเชื่อมต่อแล้วโหลดจุดล่าสุดก่อนเล่นต่อ');
    } finally {
      lock.current=false;
      wait(false);
    }
  },[enabled,scope]);
  useEffect(()=>{
    if(!enabled) return;
    const refresh=()=>{void request();};
    refresh();
    window.addEventListener('focus',refresh);
    return ()=>window.removeEventListener('focus',refresh);
  },[enabled,request]);
  return {snapshot,request,error,pending,offset};
}
