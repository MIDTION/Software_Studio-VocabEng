import { useCardReview } from './card-review';
import { Round as CardRound } from './exam-flashcards';
import type { Deck } from './exam-vocabulary';
import { useState } from 'react';
import { CheckCircle2, Clock3, Target } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { useStudyPlan, type Activity, type Plan } from './study-plan';
import { MiniTest } from './exam-center';
import type { LearningOverviewResponse } from '@api/learning';
import { LanguageDrill } from './language-drill';

const titles: Record<Activity, string> = {
  'Exit Exam': 'ภาษาอังกฤษในมหาวิทยาลัย',
  TOEIC: 'เติมประโยคในที่ทำงาน',
  listen: 'ฟังแล้วพิมพ์',
  translate: 'แปลประโยค',
  cards: 'ทวนคำศัพท์',
};

function Settings({ initial, save }: { initial?: Plan; save: (plan: Plan) => void }) {
  const [goal, choose] = useState(initial?.goal ?? 'Exit Exam');
  const [minutes, duration] = useState<Plan['minutes']>(initial?.minutes ?? 10);
  return <div className="grid gap-5">
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="mb-2 font-bold">เตรียมสอบอะไร?</legend>
      {(['Exit Exam','TOEIC'] as const).map(name => <Button key={name} aria-pressed={goal === name}
        className="px-1" variant={goal === name ? 'primary' : 'secondary'} onClick={() => choose(name)}>{name}</Button>)}
    </fieldset>
    <fieldset className="grid grid-cols-3 gap-2">
      <legend className="mb-2 font-bold">มีเวลาเรียนวันละกี่นาที?</legend>
      {([5,10,15] as const).map(n => <Button key={n} aria-pressed={minutes === n}
        className="px-1" variant={minutes === n ? 'primary' : 'secondary'} onClick={() => duration(n)}>{n} นาที</Button>)}
    </fieldset>
    <p className="text-sm text-muted">ประมาณ {minutes / 5} กิจกรรมต่อวัน · แผนนี้เก็บในเบราว์เซอร์นี้เท่านั้น เปลี่ยนได้ทุกเมื่อ</p>
    <Button onClick={() => save({goal,minutes})}>บันทึกแผน</Button>
  </div>;
}

type Skills = LearningOverviewResponse['skills'];

function recommend({grammar, listening}: Skills, plan: Plan) {
  const baseline: Activity[] = plan.goal === 'TOEIC'
    ? ['TOEIC', 'listen', 'translate'] : ['Exit Exam', 'translate', 'listen'];
  if (!grammar?.total || !listening?.total) {
    return { order: baseline, reason: 'เริ่มตามเป้าหมายสอบก่อน เมื่อมีผลทั้ง Grammar และ Listening แล้ว Berry จะช่วยจัดลำดับให้' };
  }
  const difference = grammar.correct * listening.total - listening.correct * grammar.total;
  if (!difference) {
    return { order: baseline, reason: 'ทั้งสองทักษะมีสัดส่วนตอบถูกเท่ากัน วันนี้ฝึกตามเป้าหมายสอบได้เลย' };
  }
  const order: Activity[] = difference > 0
    ? ['listen', plan.goal, 'translate']
    : [plan.goal, 'listen', 'translate'];
  return {
    order,
    reason: difference > 0
      ? 'เน้น Listening เพราะสัดส่วนตอบถูกต่ำกว่า ลองฟังแล้วพิมพ์เพื่อจับคำที่พลาด'
      : 'เน้น Grammar เพราะสัดส่วนตอบถูกต่ำกว่า ลองเติมคำในประโยคตามเป้าหมายสอบ',
  };
}

export function DailyPlan({ skills }: { skills: Skills }) {
  const state = useStudyPlan();
  const [editing, edit] = useState(false);
  const [playing, play] = useState<Activity>();
  const review = useCardReview();
  const [batch, setBatch] = useState<{ deck: Deck; cards: number[] }>();
  if (!state) return null;
  const {plan, done} = state;
  const recommendation = plan && recommend(skills, plan);
  const preferred = plan?.goal ?? 'Exit Exam';
  const other = preferred === 'TOEIC' ? 'Exit Exam' : 'TOEIC';
  const first = review.plan(preferred);
  const second = review.plan(other);
  const total = first.due + second.due;
  const deck = first.due || (!second.due && first.reviewed.length) ? preferred : other;
  const selected = deck === preferred ? first : second;
  function start(id: Activity) {
    if (id === 'cards') {
      const cards = selected.due ? selected.queue.slice(0, selected.due) : selected.reviewed;
      setBatch(cards.length ? { deck, cards } : { deck: preferred, cards: first.queue });
    }
    play(id);
  }
  const activities: Activity[] = [...(recommendation?.order ?? [])];
  if (done.includes('cards')) activities.push('cards');
  else if (total) activities.unshift('cards');
  // Keep completed work in today's time budget even if a new lesson changes the ranking.
  const completed = activities.filter(id => done.includes(id));
  const pending = activities.filter(id => !done.includes(id));
  const tasks = [...completed, ...pending].slice(0, (plan?.minutes ?? 0) / 5);
  const count = tasks.filter(id => done.includes(id)).length;
  const close = () => play(undefined);
  return <>
    {total > 0 && <button onClick={() => start('cards')}
      className="mt-4 flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#ede9ff] px-5 py-4 text-left text-ink hover:bg-[#e3ddff]">
      <span className="grid gap-1">
        <b>วันนี้มีคำศัพท์รอทบทวน {total} คำนะ!</b>
        <span className="text-sm">{deck} · รอบนี้ {Math.min(selected.due, 8)} คำ</span>
      </span>
      <span className="rounded-full bg-ink px-4 py-2 font-bold text-white">เริ่มทวนเลย →</span>
    </button>}
    <section aria-label="แผนเรียนวันนี้" className="mt-6 grid scroll-mt-44 gap-4 rounded-3xl border border-line bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Target className="shrink-0 text-berry-dark" aria-hidden />
        <div>
          <h2 className="text-xl font-bold">{plan ? 'แผนวันนี้ · ' + plan.goal : 'วางแผนเรียนกับ Berry'}</h2>
          <p className="text-sm text-muted">{plan ? `วันละ ${plan.minutes} นาที · ทำแล้ว ${count} จาก ${tasks.length} กิจกรรม` : 'เลือกเป้าหมายสอบและเวลาที่มี เพื่อจัดชุดฝึกให้เหมาะกับคุณ'}</p>
        </div>
      </div>
      <Button variant={plan ? 'plain' : 'secondary'} onClick={() => edit(true)}>{plan ? 'ปรับแผน' : 'ตั้งเป้าหมาย'}</Button>
    </div>
    {state.failed && <p role="alert">เก็บแผนในเครื่องไม่ได้ การเปลี่ยนแปลงจะอยู่จนกว่าจะรีเฟรช</p>}
    {plan && <>
      <p className="text-sm text-berry-dark">
        <strong>เรียนต่อเนื่อง {state.streak ?? 0} วัน</strong> · จบอย่างน้อยวันละ 1 กิจกรรม
      </p>
      <div className="grid gap-2 rounded-2xl bg-[#e4f4ef] p-4 text-sm">
        <b>Berry แนะนำจากผลบทเรียน</b>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {(['grammar', 'listening'] as const).map(key => {
            const result = skills[key];
            return <span key={key}>
              {key === 'grammar' ? 'Grammar' : 'Listening'} · {result?.total
                ? `ถูก ${result.correct} จาก ${result.total} ข้อ` : 'ยังไม่ได้ฝึก'}
            </span>;
          })}
        </div>
        <p>{recommendation?.reason}</p>
      </div>
      {count === tasks.length && <b role="status" className="text-success">วันนี้ทำครบแผนแล้ว! กลับมาฝึกซ้ำได้เสมอ</b>}
      <div className="grid gap-2">
        {tasks.map(id => {
          const finished = done.includes(id);
          const Icon = finished ? CheckCircle2 : Clock3;
          return <button key={id} onClick={() => start(id)}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-paper p-4 text-left hover:bg-blush">
            <span className="flex items-center gap-2">
              <Icon size={18} className={finished ? 'shrink-0 text-success' : 'shrink-0 text-muted'} aria-hidden />
              <b>{titles[id]}</b>
            </span>
            <span className="text-sm font-bold text-berry-dark">{finished ? 'ทำแล้ว · ฝึกซ้ำ' : 'ประมาณ 5 นาที · เริ่มฝึก'} →</span>
          </button>;
        })}
      </div>
    </>}
    {editing && <Modal open title="แผนเรียนรายวัน" onClose={() => edit(false)}>
      <Settings initial={plan} save={value => { state.save(value); edit(false); }} />
    </Modal>}
    {playing && <Modal open title={titles[playing]} onClose={close}>
      {playing === 'cards' ? batch && <>
        {review.failed && <p role="alert">บันทึกวันทวนในเครื่องไม่ได้</p>}
        <CardRound {...batch} rate={review.mark} back={close} finish={() => state.finish('cards')} />
      </> : playing === 'listen' || playing === 'translate'
        ? <LanguageDrill listen={playing === 'listen'} close={close} />
        : <MiniTest daily goal={playing} close={close} finishLabel="กลับแผนวันนี้" />}
    </Modal>}
  </section></>;
}
