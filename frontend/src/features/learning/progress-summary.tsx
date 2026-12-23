import { useCardReview } from './card-review';
import type { Filter } from './smart-review';
import { ArrowRight, BookOpen, Headphones } from 'lucide-react';
import { Button, ProgressBar } from '@/components/ui';

type Skill = { name: string; correct: number; total: number };
type Action = () => void;
type Props = {
  completed: number;
  total: number;
  skills: Skill[];
  next?: { title: string; start: Action };
  review: (filter: Filter) => void;
  exam: Action;
  demo?: boolean;
};

export function ProgressSummary({ completed, total, skills, next, review, exam, demo }: Props) {
  const percent = total ? Math.round(completed * 100 / total) : 0;
  const missed = skills.filter(s => s.total && s.correct < s.total)
    .sort((a, b) => a.correct / a.total - b.correct / b.total);
  const lowest = missed[0];
  const focus = lowest && missed.filter(s => s.correct * lowest.total === lowest.correct * s.total);
  const allDone = total > 0 && completed === total;
  const action = lowest ? () => review(focus.length === 1 ? (lowest.name === 'Grammar' ? 'grammar' : 'listening') : 'all') : next?.start ?? exam;
  const label = lowest ? 'ดูข้อที่ควรทบทวน' : next ? (completed ? 'เรียนต่อ' : 'เริ่มบทแรก') : 'ไปห้องสอบ';
  const suggestion = lowest
    ? 'ทบทวน ' + focus.map(s => s.name).join(' และ ')
    : next?.title ?? (allDone ? 'ลองทดสอบความพร้อม' : 'ลองทำแบบฝึกในห้องสอบ');
  const reason = lowest
    ? focus.map(s => s.name + ' ยังพลาด ' + (s.total - s.correct) + ' จาก ' + s.total + ' ข้อ').join(' · ')
    : next ? 'ทำบทนี้แล้วกลับมาดูคะแนนรายทักษะได้ที่นี่'
      : allDone ? 'เรียนครบทุกบทแล้ว ลองนำสิ่งที่เรียนไปใช้กับโจทย์ชุดใหม่' : 'เริ่มฝึกตามเป้าหมายที่สนใจได้เลย';

  return <section aria-label="ภาพรวมการเรียน" className="grid min-w-0 gap-6">
    <div className="grid items-center gap-5 rounded-3xl bg-[#ffeff1] p-5 sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-7">
      <div className="flex items-center gap-4 sm:flex-col sm:text-center">
        <div className="grid size-20 shrink-0 place-items-center rounded-full sm:size-28"
          style={{ background: `conic-gradient(#bd2046 ${percent}%, #f3d4db 0)` }}>
          <b className="grid size-[83%] place-items-center rounded-full bg-white text-xl text-berry-dark sm:text-2xl">
            {total ? percent + '%' : '—'}
          </b>
        </div>
        <div><b>เรียนจบแล้ว</b><p>{completed} จาก {total} บท</p></div>
      </div>
      <div className="grid min-w-0 justify-items-start gap-2">
        <p className="text-sm font-bold text-berry-dark">Berry แนะนำ</p>
        <h2 className="text-xl font-bold sm:text-2xl">{suggestion}</h2>
        <p className="text-sm text-muted">{reason}</p>
        <Button className="mt-2 gap-2 px-4" onClick={action}>{label}<ArrowRight size={17} aria-hidden /></Button>
        {lowest && next && <Button variant="plain" className="px-0 text-sm" onClick={next.start}>เรียนต่อ · {next.title}</Button>}
      </div>
    </div>
    <div>
      <h2 className="text-xl font-bold">คะแนนรายทักษะ</h2>
      <p className="mt-1 text-sm text-muted">{demo ? 'จำนวนข้อที่ตอบถูกจากการฝึกล่าสุดของแต่ละบท' : 'จำนวนข้อที่ตอบถูกจากผลบทเรียนที่บันทึกไว้'}</p>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      {skills.map(skill => {
        const Icon = skill.name === 'Listening' ? Headphones : BookOpen;
        return <div key={skill.name} className="grid content-start gap-4 rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <Icon aria-hidden className="text-berry-dark" />
            {skill.total > 0 && <b className="text-2xl">{Math.round(skill.correct * 100 / skill.total)}%</b>}
          </div>
          {skill.total > 0 ? <ProgressBar label={skill.name} value={skill.correct} max={skill.total} /> :
            <div className="flex flex-wrap justify-between gap-2"><b>{skill.name}</b><span className="text-muted">ยังไม่ได้ฝึก</span></div>}
        </div>;
      })}
    </div>
    <VocabularySummary />
    {!skills.length && <p>ยังไม่มีข้อมูลรายทักษะ</p>}
  </section>;
}

function VocabularySummary() {
  const review = useCardReview();
  const stats = (['TOEIC', 'Exit Exam'] as const).map(name => ({ name, ...review.plan(name) }));
  const total = stats.reduce((n, deck) => n + deck.studied, 0);
  return <section aria-label="ผลการฝึกคำศัพท์" className="grid min-w-0 gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">คำศัพท์ของฉัน</h2>
      <b className="text-berry-dark">ฝึกแล้ว {total} / 100 คำ</b>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      {stats.map(({name, studied, fresh, known, due}) =>
        <div key={name} className={'grid gap-3 rounded-2xl p-5 ' + (name === 'TOEIC' ? 'bg-[#eee8ff]' : 'bg-[#ffe8ee]')}>
          <div className="flex flex-wrap justify-between gap-1">
            <b>{name}</b><span>{studied} / {studied + fresh} คำ</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-violet-600" style={{ width: studied * 100 / (studied + fresh) + '%' }} />
          </div>
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <b className="text-emerald-800">จำได้ {known} คำ</b>
            <b className="text-orange-900">ถึงวันทวน {due} คำ</b>
          </div>
        </div>)}
    </div>
    <p className="text-sm text-muted">นับจากบัตรคำชุดสอบในเบราว์เซอร์นี้ คำที่จำได้อิงจากการประเมินครั้งล่าสุด บัตรเก่าที่ไม่มีผลประเมินจะนับเมื่อฝึกอีกครั้ง</p>
  </section>;
}
