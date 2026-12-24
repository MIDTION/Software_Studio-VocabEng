import { useContext, useEffect, useState } from 'react';
import { Check, Flag, Heart, LockKeyhole } from 'lucide-react';
import { Listen } from './listen';
import { Modal, Button } from '@/components/ui';
import { RoundScope } from './round';
import { interval, lesson, recover } from './trail';
import { useStudyPlan, type Goal } from './study-plan';
import { useTrailAccount } from './use-trail-account';

const goals: Goal[] = ['Exit Exam', 'TOEIC'];
const fresh = () => ({ version: 3, passed: 0, answers: [] as string[], pick: '', checked: false, errors: [] as number[] });
const initial = () => ({
  goal: goals[0], guided: true, hearts: 5, next: 0,
  'Exit Exam': fresh(), TOEIC: fresh(),
});
type Save = ReturnType<typeof initial>;
export type TrailState = Save;
function valid(s: Save) {
  return s && goals.includes(s.goal) && typeof s.guided === 'boolean' &&
    Number.isInteger(s.hearts) && s.hearts >= 0 && s.hearts <= 5 && Number.isFinite(s.next) &&
    goals.every(g => {
      const r = s[g];
      return r && Number.isInteger(r.passed) && r.passed >= 0 && r.passed <= 20 &&
        Array.isArray(r.answers) && r.answers.length <= 10 && typeof r.pick === 'string' &&
        Array.isArray(r.errors) && r.errors.every(i => Number.isInteger(i) && i >= 0 && i < 10);
    });
}


export function TrailStats() {
  const scope = useContext(RoundScope);
  const cloud = process.env.NEXT_PUBLIC_TRAIL_SYNC === 'true' && scope !== 'demo' && scope !== 'preview';
  const account = useTrailAccount(cloud,scope);
  const [local,set] = useState<Save>();
  useEffect(()=>{
    if(cloud) return;
    function load(){
      try {
        const value = JSON.parse(localStorage.getItem('berry:trail:v1:'+scope) ?? 'null') ?? initial();
        set(valid(value) ? value : undefined);
      } catch { set(undefined); }
    }
    load();
    window.addEventListener('storage',load);
    return ()=>window.removeEventListener('storage',load);
  },[cloud,scope]);
  const data = cloud ? account.snapshot?.state : local;
  if(!data) return <p>{account.error || (cloud?'กำลังโหลดผลด่าน…':'อ่านผลด่านไม่ได้')}</p>;
  const passed = goals.reduce((sum,g)=>sum+data[g].passed,0);
  return <p>ด่านสะสม · Exit Exam {data['Exit Exam'].passed}/20 · TOEIC {data.TOEIC.passed}/20 · {cloud?account.snapshot?.xp:passed*20} EXP จากด่าน</p>;
}

export function TrailMap() {
  const scope = useContext(RoundScope);
  const key = 'berry:trail:v1:' + scope;
  const cloud = process.env.NEXT_PUBLIC_TRAIL_SYNC === 'true' && scope !== 'demo' && scope !== 'preview';
  const account = useTrailAccount(cloud,scope);
  const planner = useStudyPlan();
  const [local, set] = useState<Save>();
  const data = cloud ? account.snapshot?.state : local;
  const [failed, warn] = useState(false);
  const [open, play] = useState(false);
  const [summary, showScore] = useState<number>();
  const [review, revisit] = useState<number>();
  const [practice, update] = useState(fresh);
  const [now, tick] = useState(0);
  useEffect(() => {
    if (cloud) {
      tick(Date.now());
      const timer = window.setInterval(() => tick(Date.now()), 15000);
      return () => window.clearInterval(timer);
    }
    function load() {
      try {
        const raw = localStorage.getItem(key);
        const value = raw ? JSON.parse(raw) : initial();
        if (!valid(value)) throw new Error('Invalid trail');
        // Keep old answers paired with their original questions until the round ends.
        for (const g of goals) {
          const r = value[g];
          if (!r.answers.length && !r.pick) r.version = 3;
          else r.version ??= 1;
        }
        set(value);
      } catch { warn(true); }
      tick(Date.now());
    }
    load();
    const sync = (e: StorageEvent) => { if (e.key === key) { play(false); load(); } };
    window.addEventListener('storage', sync);
    const timer = window.setInterval(() => tick(Date.now()), 30000);
    return () => { window.clearInterval(timer); window.removeEventListener('storage', sync); };
  }, [key,cloud]);
  const retry = account.error && <div role="alert" className="rounded-xl bg-blush p-3">{account.error}
    <Button disabled={account.pending} onClick={() => {play(false); void account.request();}}>โหลดจุดล่าสุด</Button>
  </div>;
  if (cloud && !data) return retry || <p role="status">กำลังโหลดด่านจากบัญชี…</p>;
  if (!data) return failed ? <p role="alert">อ่านข้อมูลเส้นทางไม่ได้ ลองเปิดพื้นที่เก็บข้อมูลแล้วโหลดใหม่</p> : null;
  const {goal, guided} = data;
  const current = data[goal];
  const free = review !== undefined;
  const stage = review ?? Math.min(19, current.passed);
  const run = free ? practice : current;
  const questions = lesson(goal, stage, guided, run.version);
  const {answers, checked, errors, pick} = run;
  const score = answers.filter((a,i) => a === questions[i].answer).length;
  const fixing = !free && answers.length === 10 && errors.length > 0 && score >= 8;
  const finished = answers.length === 10 && !fixing;
  const index = fixing ? errors[0] : Math.min(9, answers.length);
  const q = questions[index];
  const right = pick === q.answer;
  const clock = cloud ? Date.now()+account.offset : now;
  const {hearts, next} = recover(data.hearts, data.next, clock);
  const blocked = !free && !hearts && !checked && !fixing && !finished;
  const time = Math.max(0, Math.ceil((next-clock)/60000));
  const life = <span className="inline-flex items-center gap-1 text-sm font-bold text-berry-dark">
    <Heart size={17} fill="currentColor" aria-label="หัวใจ" /> {hearts}/5 {next > 0 && ' · +1 ใน ' + Math.floor(time/60) + ' ชม. ' + time%60 + ' นาที'}
  </span>;
  const save = (change: Partial<Save>) => {
    if (cloud) {
      if (change.goal) void account.request('goal',change.goal);
      else if (change.guided !== undefined) void account.request('guide',String(change.guided));
      return;
    }
    const value = {...data, hearts, next, ...change};
    try { localStorage.setItem(key, JSON.stringify(value)); warn(false); }
    catch { warn(true); }
    set(value);
  };
  function start(old?: number) {
    showScore(undefined);
    revisit(old);
    update(fresh());
    play(true);
  }
  function change(delta: Partial<typeof run>, cost = false) {
    const result = {...run, ...delta};
    if (free) return update(result);
    if (cloud) {
      if (delta.passed !== undefined) void account.request('retry');
      else if (delta.checked === true) void account.request('check');
      else if (delta.checked === false) void account.request('advance');
      else if (delta.pick) void account.request('pick',delta.pick);
      return;
    }
    const at = Date.now();
    tick(at);
    const life = recover(hearts, next, at);
    if (cost && life.hearts === 0) return;
    save({[goal]: result, ...life, ...(cost ? {hearts: life.hearts - 1, next: life.next || at + interval} : {})});
  }
  async function checkAnswer() {
    if (!pick || checked || account.pending) return;
    if (fixing ? !right : index !== 9) {
      change({checked:true}, !right && !fixing);
      return;
    }
    // The account API requires a confirmed check before advancing the round.
    if (cloud && !free) {
      const receipt = await account.request('check');
      if (!receipt || receipt.conflict || !receipt.state[goal].checked) return;
    }
    await advance(!right && !fixing);
  }
  async function advance(cost = false) {
    const nextAnswers = fixing ? answers : [...answers, pick];
    const missed = fixing ? errors.slice(1) : right ? errors : [...errors, index];
    if (nextAnswers.length === 10 && free) {
      planner?.finish('trail');
      update({...run, answers: nextAnswers, errors: missed, checked: false, pick: ''});
      return;
    }
    if (nextAnswers.length === 10 && !missed.length) {
      if (cloud) {
        const receipt = await account.request('advance');
        if (!receipt || receipt.conflict || receipt.state[goal].passed !== current.passed+1) return;
      } else save({[goal]: {...fresh(), passed: current.passed + 1}});
      planner?.finish('trail');
      showScore(nextAnswers.filter((a,i) => a === questions[i].answer).length);
      return;
    }
    change({answers: nextAnswers, errors: missed, checked: false, pick: ''}, cost);
  }
  const notice = cloud ? retry || (account.pending && <p role="status">กำลังซิงก์…</p>) :
    failed && <p role="alert">เซฟในเครื่องไม่ได้ อย่าเพิ่งปิดหน้านี้</p>;
  const done = current.passed;
  return <section aria-label="เส้นทางฝึกภาษา" className="my-5 grid min-w-0 gap-4 rounded-3xl bg-[#e3f5ef] p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-2xl font-bold">เส้นทางฝึกภาษา</h2>{life}
    </div>
    <div className="flex flex-wrap gap-2">
      {goals.map(g => <button key={g} disabled={account.pending} aria-pressed={goal===g} onClick={() => save({goal:g})}
        className="min-h-11 rounded-full bg-white px-4 font-bold aria-pressed:bg-ink aria-pressed:text-white">
        {g === 'TOEIC' ? g : 'KMITL Exit Exam'}</button>)}
      <label className="flex min-h-11 items-center gap-2 text-sm">ระดับการฝึก
        <select disabled={account.pending} className="min-h-11 rounded-xl bg-white px-2" value={guided ? 'help' : 'hard'}
          onChange={e => save({guided:e.target.value === 'help'})}>
          <option value="help">พื้นฐาน</option><option value="hard">ท้าทาย</option>
        </select>
      </label>
    </div>
    <p className="text-sm">ผ่านแล้ว {done}/20 ด่าน · แต้มเส้นทาง {account.snapshot?.xp ?? (data.TOEIC.passed + data['Exit Exam'].passed)*20} EXP · Streak {account.snapshot?.streak ?? planner?.streak ?? 0} วัน · {cloud?'ด่านในบัญชี':'บันทึกในเบราว์เซอร์นี้'}</p>
    {[0,10].map(offset => <div key={offset}>
      <h3 className="mb-2 font-bold">{offset ? 'ระดับ 2 · อ่านในบริบท' : 'ระดับ 1 · สร้างคลังคำ'} {offset > done && ' · ผ่านด่าน 10 เพื่อเปิด'}</h3>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {Array.from({length:10},(_,i) => {
          const n = offset+i;
          return <button key={n} disabled={n>done} aria-label={'ด่าน '+(n+1)+(n<done?' ทบทวน':n>done?' ล็อก':' เริ่ม')}
            onClick={() => start(n<done?n:undefined)}
            className={'grid min-h-12 place-items-center rounded-2xl border-b-4 font-bold motion-safe:transition-transform enabled:hover:-translate-y-1 enabled:active:translate-y-0 '+
              (n===done?'border-[#902044] bg-berry-dark text-white':n<done?'border-emerald-700 bg-emerald-100':'border-[#cadcd8] bg-white/60 text-slate-600')}>
            {n<done?<Check size={14}/>:n>done?<LockKeyhole size={13}/>:<Flag size={14}/>}{n+1}
          </button>;
        })}
      </div>
    </div>)}
    {notice}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm">{done===20?'ผ่านครบแล้ว เลือกด่านเพื่อทวนฟรี':done && !current.answers.length && !current.pick?'ผ่านด่าน '+done+' แล้ว · +20 EXP':'ตอบถูก 8/10 แล้วแก้ข้อผิดให้ครบ · 20 EXP ต่อด่าน'}</p>
      {done<20 && <Button onClick={() => start()}>{current.answers.length || current.pick ? 'เล่นต่อ' : 'เริ่มฝึก'} ด่าน {done+1} →</Button>}
    </div>
    {open && summary !== undefined && <Modal open title={'ผ่านด่าน '+done+' แล้ว'} onClose={() => play(false)}>
      <div className="grid gap-4 text-center">
        {notice}
        <Flag className="mx-auto text-berry-dark motion-safe:animate-bounce motion-safe:[animation-iteration-count:2]" size={36} />
        <p role="status" className="text-xl font-bold">ตอบครั้งแรกถูก {summary}/10 · +20 EXP</p>
        {summary < 10 && <p>แก้ข้อที่พลาดครบแล้ว</p>}
        {done === 10 && <b>ปลดล็อกระดับ 2 · อ่านในบริบท</b>}
        {done === 20 ? <b>จบเส้นทางแล้ว กลับมาทบทวนได้ทุกด่าน</b> :
          <Button onClick={() => start()}>ไปด่านถัดไป</Button>}
        <Button variant="secondary" onClick={() => play(false)}>พักไว้ก่อน</Button>
      </div>
    </Modal>}
    {open && summary === undefined && <Modal key={fixing?'fix-'+index:finished?'result':'questions'} open title={(free?'ทวนฟรี':'ด่าน')+' '+(stage+1)+(stage%10===9?' · สอบท้ายระดับ':'')} onClose={() => play(false)}>
      <div className="grid gap-4">
        {notice}
        {free ? <p>ไม่เสียหัวใจ · ไม่เพิ่มแต้ม</p> : life}
        {cloud && !free && !!account.error ? null : blocked ? <>
          <b>หัวใจหมดแล้ว พักหรือทวนฟรีได้เลย</b>
          <p>ฟื้น 1 ดวงทุก 5 ชั่วโมง เก็บข้อที่ค้างไว้ให้แล้ว</p>
          <Button onClick={() => start(stage)}>ทวนฟรี</Button>
        </> : finished ? <>
          <b>ตอบถูก {score}/10 ข้อ</b>
          {!free && <p>ต้องตอบถูกอย่างน้อย 8 ข้อเพื่อผ่านด่าน ลองทบทวนข้อที่พลาดแล้วเล่นอีกครั้ง</p>}
          {errors.map(i => <p key={i}>{questions[i].note}</p>)}
          <Button onClick={() => free ? play(false) : change({...fresh(), passed: current.passed})}>{free?'จบการทวน':'ลองอีกครั้ง'}</Button>
        </> : <>
          <progress className="h-2 w-full accent-rose-600" value={answers.length} max={10} aria-label="ความคืบหน้า" />
          {fixing && <p role="status" className="rounded-xl bg-blush p-3">
            ตอบถูก {score}/10 · แก้ข้อผิดฟรีอีก {errors.length} ข้อเพื่อผ่านด่าน
          </p>}
          <p className="text-sm font-bold text-berry-dark">{fixing?'ทวนข้อ '+(index+1):'ข้อ '+(index+1)+'/10'} · {q.skill}</p>
          <h3 className="text-xl font-bold">{q.prompt}</h3>
          {q.audio && <Listen key={'audio-'+index} word={q.audio}/>}
          {guided && !checked && <details key={'hint-'+index}><summary className="cursor-pointer text-sm underline">ดูคำใบ้</summary>
            {q.skill === 'Grammar' ? q.note : q.skill === 'Word building' ? 'ลองตัดส่วนหน้าคำออกแล้วเทียบความหมายกับคำเดิม'
              : q.audio ? 'ฟังซ้ำแล้วจับคำสำคัญ หากได้ยินเวลาให้แยกเวลาเดิมกับเวลาใหม่'
              : q.skill === 'Reading' ? 'มองหาคำบอกเวลา เงื่อนไข และคำเชื่อมที่เปลี่ยนความหมาย'
              : 'ลองแต่งประโยคสั้น ๆ ด้วยคำนี้ แล้วตัดตัวเลือกที่ใช้แทนกันไม่ได้'}
          </details>}
          {q.options.map(value => <button key={value} disabled={checked || account.pending} aria-pressed={pick===value}
            className={'min-h-12 rounded-2xl border-2 p-3 text-left motion-safe:transition-colors '+
              (checked && value===q.answer?'border-emerald-600 bg-emerald-50':pick===value?'border-berry bg-blush':'border-line enabled:hover:bg-blush')}
            onClick={() => change({pick:value})}>{value}</button>)}
          {checked && <div role="status"><b>{right?'ถูกต้อง':'เฉลย · '+q.answer}</b><p>{q.note}</p></div>}
          {!checked ? <Button disabled={!pick || account.pending} onClick={checkAnswer}>ตรวจคำตอบ</Button>
          : fixing && !right ? <Button onClick={() => change({pick:'',checked:false})}>แก้อีกครั้ง</Button>
          : <Button disabled={account.pending} onClick={()=>advance()}>{fixing || index===9?'สรุปผล':'ข้อต่อไป'}</Button>}
        </>}
      </div>
    </Modal>}
  </section>;
}
