import { useState, type ReactNode } from 'react';
import type { LessonSkill, LessonSlug, MistakeItem } from '@api/learning';
import { Button, Modal } from '@/components/ui';
import { catalog } from './catalog';
import { questions, type Results } from './demo';
import { Recording } from './live-exercise';
import { Player } from './practice';
import { learningApi } from './rpc';

export type Filter = 'all' | LessonSkill;
const labels = { all: 'ทั้งหมด', grammar: 'Grammar', listening: 'Listening' };
type Row = {
  skill: LessonSkill;
  position: number;
  prompt: string;
  options: string[];
  correct: number;
  selected: number;
  reason: string;
  audio?: ReactNode;
  lesson: LessonSlug;
  title: string;
};

export function demoRows(results: Results): Row[] {
  return results.flatMap((attempt, lesson) => !attempt ? [] :
    questions[lesson].flatMap<Row>(([prompt, options, correct, reason], i) =>
      attempt.answers[i] === correct ? [] : [{
        skill: lesson === 0 ? 'grammar' : 'listening', position: i + 1,
        prompt, options, correct, selected: attempt.answers[i], reason,
        audio: lesson === 1 ? <Player /> : null,
        lesson: catalog[lesson].slug, title: catalog[lesson].title,
      }]));
}

export async function loadReview(): Promise<Row[]> {
  const mistakes = await learningApi.getMistakeReview();
  const lessons = new Map(await Promise.all([...new Set(mistakes.map(m => m.lesson))].map(async slug =>
    [slug, await learningApi.getLesson(slug)] as const)));
  const index = (choice: MistakeItem['correctChoice']) => ['a','b','c','d'].indexOf(choice);
  return mistakes.map(item => {
    const lesson = lessons.get(item.lesson);
    const question = lesson?.questions.find(q => q.position === item.position);
    if (!lesson || !question || question.prompt !== item.prompt) throw new Error('Lesson changed');
    return {
      skill: item.skill, position: item.position, prompt: item.prompt, options: question.choices,
      correct: index(item.correctChoice), selected: index(item.selectedChoice), reason: item.explanation,
      audio: lesson.audioPath ? <Recording path={lesson.audioPath} /> : null,
      lesson: item.lesson, title: lesson.title,
    };
  });
}

type Outcome = { row: Row; round: number; choice: number };

function PracticeSelection({ items, start }: { items: Outcome[]; start: (rows: Row[]) => void }) {
  const [selected, select] = useState(() => new Set(items.map(item => item.row)));
  return <fieldset className="grid min-w-0 gap-2 rounded-2xl border border-line p-3">
    <legend className="px-1 font-bold">ฝึกข้อที่ใช้หลายรอบ</legend>
    <p className="text-sm text-muted">เลือกข้อที่เคยตอบผิดก่อนตอบถูก เพื่อเช็กอีกครั้งว่าเข้าใจแล้ว</p>
    {items.map(({row, round}) => (
      <label key={row.lesson + row.position} className="flex cursor-pointer items-start gap-2 rounded-xl bg-paper p-3 text-sm">
        <input type="checkbox" className="mt-1 size-4 shrink-0 accent-berry"
          checked={selected.has(row)} onChange={event => {
            const next = new Set(selected);
            if (event.target.checked) next.add(row);
            else next.delete(row);
            select(next);
          }} />
        <span>
          <b>{labels[row.skill]} · ข้อ {row.position}</b>
          <span className="block text-muted">ใช้ {round} รอบ</span>
          <span lang="en">{row.prompt}</span>
        </span>
      </label>
    ))}
    <Button disabled={!selected.size} onClick={() => start(items.map(o => o.row).filter(row => selected.has(row)))}>
      ฝึกข้อที่เลือก · {selected.size} ข้อ
    </Button>
  </fieldset>;
}

function ReviewSummary({ outcomes, close, retry, extra }: {
  outcomes: Outcome[]; close: () => void; retry: () => void; extra: boolean;
}) {
  const [practice, start] = useState<Row[]>();
  const missed = outcomes.filter(o => o.choice !== o.row.correct);
  const solved = outcomes.filter(o => o.choice === o.row.correct).sort((a, b) => b.round - a.round);
  const repeated = solved.filter(o => o.round > 1);
  const focus = missed.length ? missed : repeated;
  const skills = [...new Set(focus.map(o => labels[o.row.skill]))].join(' และ ');
  if (practice) return <Retry rows={practice} extra close={() => start(undefined)} />;
  return <div className="grid min-w-0 grid-cols-1 gap-4">
    <section className="grid gap-2 rounded-2xl bg-[#e4f4ef] p-4">
      <h3 tabIndex={-1} ref={node => { node?.focus(); }} className="text-lg font-bold">
        {extra ? 'สรุปข้อที่เลือกฝึกซ้ำ' : 'สรุปการทบทวน'}
      </h3>
      <b className="text-lg sm:text-2xl">ตอบถูกแล้ว <span className="whitespace-nowrap">{solved.length} จาก {outcomes.length} ข้อ</span></b>
      <div className="flex flex-wrap gap-x-3 text-sm">
        <span>ถูกรอบแรก {solved.filter(o => o.round === 1).length} ข้อ</span>
        <span>ยังผิด {missed.length} ข้อ</span>
      </div>
      <p>{missed.length ? `ฝึก ${skills} ต่อจากข้อที่ยังผิดด้านล่าง` :
        focus.length ? `ครั้งหน้าให้ลองทบทวน ${skills} อีกครั้ง โดยเริ่มจากข้อที่ใช้หลายรอบ` :
        'ถูกทุกข้อตั้งแต่รอบแรก พร้อมลองบทถัดไปแล้ว'}</p>
    </section>
    {missed.length > 0 && <Button onClick={retry}>ฝึกต่ออีก {missed.length} ข้อ</Button>}
    {!extra && repeated.length > 0 && <PracticeSelection items={repeated} start={start} />}
    <p className="text-sm text-muted">เรียงข้อที่ยังผิดก่อน ตามด้วยข้อที่ใช้หลายรอบ กดแต่ละข้อเพื่อดูเหตุผล</p>
    {[...missed, ...solved].map(({ row, round, choice }) => {
      const correct = choice === row.correct;
      return <details key={row.lesson + row.position} className="rounded-xl border border-line p-3">
        <summary className="cursor-pointer text-sm">
          {row.title} · ข้อ {row.position}
          <b className={correct ? 'block text-success' : 'block text-berry-dark'}>
            {correct ? 'ตอบถูกในรอบที่ ' : 'ยังตอบผิดหลังฝึก '}{round}{correct ? '' : ' รอบ'}
          </b>
          <span className="mt-1 block font-bold" lang="en">{row.prompt}</span>
        </summary>
        <div className="mt-3 grid gap-2 border-t border-line pt-3 text-sm">
          {!correct && <p>คำตอบล่าสุด · {row.options[choice]}</p>}
          <b>เฉลย · {row.options[row.correct]}</b>
          <p>{row.reason}</p>
        </div>
      </details>;
    })}
    <p className="text-sm text-muted">สรุปนี้แสดงเฉพาะครั้งนี้ คะแนนบทเรียนเดิมไม่เปลี่ยน</p>
    <Button variant="secondary" onClick={close}>{extra ? 'กลับสรุปเดิม' : 'กลับหน้าทบทวน'}</Button>
  </div>;
}

function Retry({ rows: original, close, extra = false }: { rows: Row[]; close: () => void; extra?: boolean }) {
  const [summary, showSummary] = useState(false);
  const [history, setHistory] = useState<Outcome[]>([]);
  const [rows, setRows] = useState(original);
  const [round, setRound] = useState(1);
  const [answers, setAnswers] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const item = rows[step];
  const picked = answers[step];
  const last = step === rows.length - 1;
  const missed = last && picked !== undefined
    ? rows.filter((row, i) => answers[i] !== row.correct)
    : [];
  function retryMissed() {
    showSummary(false);
    setRows(missed);
    setRound(round + 1);
    setAnswers([]);
    setStep(0);
  }
  if (summary) return <ReviewSummary outcomes={history} close={close} retry={retryMissed} extra={extra} />;
  return <div key={round} className="grid min-w-0 grid-cols-1 gap-3">
    {extra && <Button variant="plain" onClick={close}>กลับสรุปเดิม</Button>}
    <small>รอบ {round} · {labels[item.skill]} · ข้อ {step + 1} / {rows.length} · ไม่เปลี่ยนคะแนนบทเรียน</small>
    {item.audio && <div key={step} className="min-w-0 [&_audio]:w-full [&_audio]:max-w-full">{item.audio}</div>}
    <h3 className="text-lg font-bold">{item.prompt}</h3>
    {item.options.map((text,i) => <button key={step + '-' + i}
      className={`rounded-xl border p-3 text-left ${picked === undefined ? 'border-line hover:bg-blush' :
        i === item.correct ? 'border-emerald-600 bg-emerald-50' : i === picked ? 'border-berry bg-blush' : 'border-line'}`}
      disabled={picked !== undefined} onClick={() => {
        setAnswers([...answers, i]);
        setHistory(previous => [
          ...previous.filter(o => o.row.lesson !== item.lesson || o.row.position !== item.position),
          { row: item, round, choice: i },
        ]);
      }}>{text}</button>)}
    {picked !== undefined && <>
      <div role="status" className="grid gap-1">
        <b>{picked === item.correct ? 'ถูกต้อง' : 'เฉลย'} · {item.options[item.correct]}</b>
        <p className="text-sm">{item.reason}</p>
        {last && <div className="grid gap-1 rounded-xl bg-paper p-3">
          <b>รอบนี้ตอบถูก {rows.length - missed.length} จาก {rows.length} ข้อ</b>
          {missed.length ? <p className="text-sm">รอบถัดไปจะมีเฉพาะข้อที่ยังตอบผิด</p> :
            <b className="text-success">ตอบถูกครบทั้งชุดแล้ว · {original.length} ข้อ</b>}
        </div>}
      </div>
      {last && missed.length > 0 && <Button onClick={retryMissed}>ฝึกต่ออีก {missed.length} ข้อ</Button>}
      <Button variant={missed.length ? 'plain' : 'primary'} onClick={() => last ? showSummary(true) : setStep(step + 1)}>
        {last ? 'ดูสรุปการฝึก' : 'ข้อต่อไป'}
      </Button>
    </>}
  </div>;
}

export function SmartReview({ rows, initial, start, empty }: {
  rows: Row[]; initial: Filter; start: (slug: LessonSlug) => void; empty: string;
}) {
  const [filter, choose] = useState<Filter>(initial);
  const [playing, show] = useState(false);
  const list = (key: Filter) => key === 'all' ? rows : rows.filter(row => row.skill === key);
  const visible = list(filter);
  const lessons = [...new Map(visible.map(row => [row.lesson, row])).values()];
  if (!rows.length) return <p className="rounded-2xl bg-white p-5">{empty}</p>;
  return <div className="grid min-w-0 gap-4">
    <div role="group" aria-label="กรองตามทักษะ" className="flex flex-wrap gap-2">
      {(Object.keys(labels) as Filter[]).map(key => <button key={key} aria-pressed={key === filter}
        className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-bold aria-pressed:bg-ink aria-pressed:text-white"
        onClick={() => choose(key)}>{labels[key]} ({list(key).length})</button>)}
    </div>
    {!visible.length ? <p>ไม่มีข้อผิดในทักษะนี้ ลองเลือกทั้งหมด</p> : <>
      <section className="grid justify-items-start gap-3 rounded-2xl bg-[#e4f4ef] p-4">
        <h2 className="text-xl font-bold">ลองตอบก่อนดูเฉลย</h2>
        <p className="text-sm">ฝึกเฉพาะข้อที่พลาด คะแนนรอบนี้ไม่แทนผลเดิม</p>
        <Button onClick={() => show(true)}>ฝึกเฉพาะข้อผิด · {visible.length} ข้อ</Button>
      </section>
      <h2 className="text-lg font-bold">คำตอบครั้งก่อน</h2>
      {visible.map(row => <article key={row.lesson + row.position} className="grid gap-2 rounded-2xl border border-line bg-white p-4">
        <small>{labels[row.skill]} · {row.title} · ข้อ {row.position}</small>
        <b>{row.prompt}</b>
        <p>คุณตอบ · {row.options[row.selected]}</p>
        <details>
          <summary className="cursor-pointer py-2 font-bold text-berry-dark">ดูเฉลยและเหตุผล</summary>
          <b className="text-success">เฉลย · {row.options[row.correct]}</b>
          <p>{row.reason}</p>
        </details>
      </article>)}
      <h2 className="text-lg font-bold">ทำใหม่ทั้งบท</h2>
      {lessons.map(row => <Button key={row.lesson} variant="secondary" onClick={() => start(row.lesson)}>
        ทบทวน {row.title}
      </Button>)}
    </>}
    {playing && <Modal open title="ฝึกเฉพาะข้อผิด" onClose={() => show(false)}>
      <Retry rows={visible} close={() => show(false)} />
    </Modal>}
  </div>;
}
