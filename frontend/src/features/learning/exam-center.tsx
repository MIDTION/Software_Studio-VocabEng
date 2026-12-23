import { useState, type ReactNode } from 'react';
import { useStudyPlan, type Goal } from './study-plan';
import { BriefcaseBusiness, GraduationCap, ArrowRight } from 'lucide-react';
import { Button, Card, Modal } from '@/components/ui';
import type { Exam, Model } from './workspace';

const tracks = {
  'Exit Exam': {
    title: 'ภาษาอังกฤษในมหาวิทยาลัย',
    detail: 'ฝึกไวยากรณ์และคำศัพท์จากการเรียน การส่งงาน และการใช้ห้องสมุด',
    icon: GraduationCap,
    questions: [
      ['The campus library _____ at eight every morning.', ['open', 'opens', 'opening', 'have opened'], 1, 'library เป็นเอกพจน์ และ every morning บอกกิจวัตร จึงใช้ opens'],
      ['Please submit your essay _____ Friday at the latest.', ['during', 'since', 'by', 'for'], 2, 'by Friday หมายถึงไม่เกินวันศุกร์'],
      ['The lecture was cancelled _____ the professor was ill.', ['because', 'despite', 'due to', 'although'], 0, 'because ตามด้วยประโยคที่บอกเหตุผล ส่วน due to ตามด้วยนามหรือกลุ่มนาม'],
      ['Students must show their ID cards before _____ the lab.', ['enter', 'entered', 'to enter', 'entering'], 3, 'เมื่อ before เป็นคำบุพบทและตามด้วยกริยา ให้ใช้รูป -ing'],
    ],
  },
  TOEIC: {
    title: 'เติมประโยคในที่ทำงาน',
    detail: 'ฝึกแนว Part 5 เลือกคำให้เหมาะกับบริบทอีเมล การประชุม และการสั่งซื้อ',
    icon: BriefcaseBusiness,
    questions: [
      ['Please review the attached invoice _____ before signing.', ['care', 'careful', 'carefully', 'carefulness'], 2, 'carefully เป็นคำกริยาวิเศษณ์ ขยาย review ว่าให้ตรวจอย่างละเอียด'],
      ['The annual conference will be _____ in Bangkok.', ['held', 'hold', 'holding', 'holds'], 0, 'งานประชุมถูกจัดขึ้น ใช้ will be ตามด้วยกริยาช่องที่สามของ hold'],
      ['The supplier offered a discount _____ orders over $500.', ['into', 'across', 'among', 'on'], 3, 'a discount on orders คือส่วนลดสำหรับคำสั่งซื้อ'],
      ['Ms. Lee has worked in sales _____ 2021.', ['for', 'since', 'during', 'until'], 1, 'since ใช้กับปีที่เริ่มทำงาน ส่วน for ใช้กับระยะเวลา'],
    ],
  },
} as const;

export function MiniTest({ goal, close, finishLabel = 'กลับห้องสอบ' }: { goal: Goal; close: () => void; finishLabel?: string }) {
  const planner = useStudyPlan();
  const [index, move] = useState(0);
  const [choice, select] = useState<number>();
  const [score, setScore] = useState(0);
  const questions = tracks[goal].questions;
  const [prompt, options, correct, reason] = questions[index];
  const last = index === questions.length - 1;
  return <div className="grid gap-4">
    <small>ข้อ {index + 1} / {questions.length} · ไม่จับเวลา</small>
    <p className="text-lg font-bold" lang="en">{prompt}</p>
    <div className="grid gap-2">
      {options.map((word, i) => (
        <button key={word} disabled={choice !== undefined}
          className={`rounded-xl border p-3 text-left ${choice === undefined ? 'border-line hover:bg-blush' :
            i === correct ? 'border-emerald-600 bg-emerald-50' : choice === i ? 'border-berry bg-blush' : 'border-line'}`}
          onClick={() => {
            select(i);
            if (last) planner?.finish(goal);
            if (i === correct) setScore(score + 1);
          }}>
          {String.fromCharCode(65 + i)}. {word}
        </button>
      ))}
    </div>
    {choice !== undefined && <>
      <div role="status" className="grid gap-1 text-sm">
        <b>{choice === correct ? 'ถูกต้อง' : 'เฉลย'} · {options[correct]}</b>
        <p>{reason}</p>
        {last && <b className="text-lg">รอบนี้ตอบถูก {score} จาก {questions.length} ข้อ</b>}
      </div>
      <Button onClick={() => {
        if (last) return close();
        move(index + 1);
        select(undefined);
      }}>{last ? finishLabel : 'ข้อต่อไป'}</Button>
    </>}
  </div>;
}

export function ExamCenter({ children }: { children: ReactNode }) {
  const planner = useStudyPlan();
  const [selected, choose] = useState<Goal>();
  const goal = selected ?? planner?.plan?.goal ?? 'Exit Exam';
  const [playing, show] = useState(false);
  const { title, detail, icon: Icon, questions } = tracks[goal];
  return <div className="mx-auto grid w-[92%] max-w-[1040px] gap-5 py-7">
    <h1 className="text-3xl font-bold">ห้องสอบ</h1>
    <section className={`grid gap-4 rounded-3xl p-5 sm:p-8 ${goal === 'TOEIC' ? 'bg-[#e3efff]' : 'bg-[#fff0db]'}`}>
      <h2 className="text-lg font-bold">ฝึกตามเป้าหมาย</h2>
      <div role="group" aria-label="เลือกเป้าหมาย" className="flex w-fit gap-1 rounded-2xl bg-white p-1">
        {(['Exit Exam', 'TOEIC'] as const).map(name => <button key={name}
          aria-pressed={goal === name} onClick={() => choose(name)}
          className="min-h-11 rounded-xl px-4 font-bold aria-pressed:bg-ink aria-pressed:text-white">{name}</button>)}
      </div>
      <div className="flex items-center justify-between gap-6">
        <div className="grid gap-2">
          <h3 className="text-2xl font-bold">{title}</h3>
          <p>{detail}</p>
          <p className="text-sm">{questions.length} ข้อ · ไม่จับเวลา · เฉลยทันที</p>
        </div>
        <Icon aria-hidden size={94} strokeWidth={1.4} className="mr-6 hidden shrink-0 -rotate-6 sm:block" />
      </div>
      <Button className="w-fit gap-2" onClick={() => show(true)}>เริ่มฝึก {goal} <ArrowRight size={18} aria-hidden /></Button>
      <p className="text-sm">โจทย์ฝึกที่จัดทำขึ้นเอง คะแนนแสดงเฉพาะรอบนี้และใช้แทนผลสอบจริงไม่ได้</p>
    </section>
    <h2 className="mt-2 text-xl font-bold">ชุดทดสอบและผลสอบ</h2>
    <p className="text-muted">ชุดทดสอบด้านล่างแยกจากเป้าหมายฝึกด้านบน ดูผลหลังส่งคำตอบ</p>
    {children}
    {playing && <Modal open title={'ฝึก ' + goal} onClose={() => show(false)}>
      <MiniTest goal={goal} close={() => show(false)} />
    </Modal>}
  </div>;
}

export function DemoExams({ records, open }: { records: Model['exams']; open: (exam: Exam) => void }) {
  return <div className="grid gap-4 sm:grid-cols-2">
    {(['placement','mock'] as const).map(kind => {
      const record = records[kind];
      const title = kind === 'mock' ? 'จำลองการสอบ' : 'วัดระดับ';
      return <Card key={kind} className="grid gap-3">
        <h3 className="text-xl font-bold">{title}</h3>
        <p>ไวยากรณ์ 2 ข้อ · ฟัง 2 ข้อ</p>
        <p className="text-sm text-muted">{kind === 'mock' ? 'จับเวลาแต่ละรอบ ไม่จำกัดเวลา' : 'ไม่จับเวลา ดูว่าควรเริ่มฝึกทักษะไหน'}</p>
        <Button variant="secondary" onClick={() => open(kind)}>
          {record?.submitted ? 'ดูผล' + title : record?.answers.length ? 'ทำต่อ · ' + title : title}
        </Button>
      </Card>;
    })}
  </div>;
}
