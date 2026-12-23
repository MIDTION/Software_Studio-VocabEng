import { useRound } from './round';
import { useState } from 'react';
import { Modal } from '@/components/ui';
import { Berry } from './berry';
import type { Filter } from './smart-review';
import { DailyPlan } from './daily-plan';
import { TrailMap } from './trail-map';
import type { LearningOverviewResponse } from '@api/learning';
import styles from './island-home.module.css';

const exercises = [
  { thai: 'เธอตรวจกล่องจดหมายของเธอ', words: ['her', 'checks', 'She', 'inbox'], hint: 'She เป็นเอกพจน์ ใช้ checks ใน Present Simple' },
  { thai: 'การประชุมถูกเลื่อนออกไป', words: ['postponed', 'been', 'The meeting', 'has'], hint: 'has been + กริยาช่องที่ 3 บอกว่าสิ่งนั้นถูกกระทำแล้ว' },
  { thai: 'คุณช่วยส่งรายงานให้ฉันได้ไหม', words: ['me', 'the report', 'send', 'Could you'], hint: 'Could you + กริยารูปพื้นฐาน ใช้ขอความช่วยเหลืออย่างสุภาพ' },
];
const solutions = [[2,1,0,3], [2,3,1,0], [3,2,0,1]];

export function SentencePractice({ close }: { close: () => void }) {
  const [{ index, picked, checked }, update, prompt] = useRound('order',
    { index: 0, picked: [] as number[], checked: false },
    d => d.index < exercises.length && Array.isArray(d.picked) &&
      d.picked.every(i => Number.isInteger(i) && !!exercises[d.index].words[i]));
  if (prompt) return prompt;
  const { words, thai, hint } = exercises[index];
  const correct = checked && picked.every((id, i) => solutions[index][i] === id);
  function edit(ids: number[]) {
    update({ picked: ids, checked: false });
  }
  return <div className={styles.practice}>
    <small>ข้อ {index + 1} / {exercises.length} · ฝึกฟรี ไม่บันทึกคะแนน</small>
    <h3 className="text-xl font-bold">{thai}</h3>
    <p>เลือกคำให้ตรงกับคำแปล กดคำที่เลือกแล้วเพื่อเอาออก</p>
    <div className={styles.answer} aria-label="คำตอบ">
      {picked.map(id => <button key={id} disabled={correct} onClick={() => edit(picked.filter(n => n !== id))}>{words[id]}</button>)}
    </div>
    <div className="flex flex-wrap gap-2">
      {words.map((word, id) => <button key={id} disabled={picked.includes(id)} onClick={() => edit([...picked,id])}>{word}</button>)}
    </div>
    <p role="status">{checked && <><b>{correct ? 'ถูกต้อง!' : 'ลองเรียงใหม่อีกครั้ง'}</b> {hint}</>}</p>
    {correct ? <button className={styles.primary} onClick={() => {
      if (index === exercises.length - 1) return close();
      update({ index: index + 1, picked: [], checked: false });
    }}>{index === exercises.length - 1 ? 'จบการฝึก' : 'ข้อต่อไป →'}</button> :
      <button className={styles.primary} disabled={picked.length !== words.length} onClick={() => update({ checked: true }, index === exercises.length - 1 && picked.every((id, i) => solutions[index][i] === id))}>ตรวจคำตอบ</button>}
  </div>;
}

type Link = [string, string, () => void];
type Props = {
  review: (skill: Filter) => void;
  skills: LearningOverviewResponse['skills'];
  lesson: string;
  completed: number;
  total: number;
  start: () => void;
  links: Link[];
  look?: number;
};

export function IslandHome({ lesson, completed, total, start, links, look = 3, skills, review }: Props) {
  const [practice, show] = useState(false);
  const missed = (['grammar', 'listening'] as const).filter(key => skills[key]?.correct < skills[key]?.total);
  const [first, second] = missed;
  const gap = second ? skills[first].correct * skills[second].total - skills[second].correct * skills[first].total : -1;
  const focus: Filter = gap === 0 ? 'all' : gap < 0 ? first : second;
  const reviewLabel = focus === 'all' ? 'ทบทวนทั้งสองทักษะ' : focus === 'grammar' ? 'ทบทวน Grammar' : 'ทบทวน Listening';
  const complete = total > 0 && completed >= total;
  const options: Link[] = [['เรียงประโยค', 'อ่านคำแปลแล้วเรียงคำอังกฤษ 3 ข้อ', () => show(true)], ...links];
  return <>
    <section className={styles.hero}>
      <div>
        <h1>ยินดีต้อนรับสู่ <span>Berry Island</span></h1>
        <p>{complete ? 'เรียนครบทุกบทแล้ว ฝึกชุดใหม่ได้ทุกวัน' : 'วันนี้เราจะมาเรียนอะไรกันดี?'}</p>
        <div className={styles.actions}>
          <button className={styles.primary} onClick={start}>
            {complete ? 'ไปห้องสอบ' : completed ? 'เรียนต่อกับ Berry' : 'เริ่มเรียนกับ Berry'} →
          </button>
          <button onClick={() => document.getElementById('lessons')?.focus()}>ดูแผนที่บทเรียน ↓</button>
          <button onClick={() => document.getElementById('unit-daily')?.focus()}>ฝึก Unit วันนี้ ↓</button>
        </div>
        <small>{!complete && lesson && lesson + ' · '}เรียนจบแล้ว {completed} จาก {total} บท</small>
      </div>
      <div className={styles.scene}><Berry look={look} /></div>
    </section>
    {first && <button onClick={() => review(focus)} aria-label={reviewLabel} aria-description="ฝึกเฉพาะข้อที่เคยตอบผิด"
      className="mt-4 flex min-h-14 w-full flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#ffebef] px-5 py-3 text-left text-berry-dark hover:underline">
      <b>{reviewLabel} →</b>
      <span className="text-sm">ฝึกเฉพาะข้อที่เคยตอบผิด</span>
    </button>}
    <TrailMap />
    <DailyPlan skills={skills} />
    <h2 className={styles.title}>เลือกฝึกตามเป้าหมาย</h2>
    <div className={styles.options}>
      {options.map(([label, description, go]) => <button key={label} aria-label={label} aria-description={description} onClick={go}>
        <b>{label}<span aria-hidden>↗</span></b>
        {description}
      </button>)}
    </div>
    {practice && <Modal open title="เรียงประโยค" onClose={() => show(false)}>
      <SentencePractice close={() => show(false)} />
    </Modal>}
  </>;
}
