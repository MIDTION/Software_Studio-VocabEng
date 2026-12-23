import { useState, type ReactNode } from 'react';
import { useStudyPlan, type Goal } from './study-plan';
import { Berry } from './berry';
import { localDay } from './card-review';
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
      ['If it rains tomorrow, we _____ the match indoors.', ['held', 'will hold', 'holding', 'has held'], 1, 'ใช้ If + present simple คู่กับ will + กริยารูปพื้นฐาน เพื่อบอกผลที่อาจเกิดขึ้น'],
      ['The student _____ won the prize is my roommate.', ['whose', 'where', 'who', 'whom'], 2, 'who ทำหน้าที่ประธานของ won และแทนคน'],
      ['There is very _____ time left before the exam.', ['little', 'few', 'many', 'several'], 0, 'time ในที่นี้นับไม่ได้ ใช้ little เพื่อบอกว่าเหลือน้อย'],
      ['I look forward to _____ your research poster.', ['see', 'saw', 'seen', 'seeing'], 3, 'to ใน look forward to เป็นบุพบท ตามด้วยกริยาเติม -ing'],
      ['This course is _____ than the last one.', ['challenging', 'most challenging', 'more challenging', 'challenge'], 2, 'ใช้ more challenging เมื่อเปรียบเทียบสองวิชา'],
      ['The results _____ online yesterday.', ['were posted', 'are posting', 'posts', 'has posted'], 0, 'ผลสอบถูกประกาศในอดีต ใช้ were + กริยาช่องสาม'],
      ['Each of the students _____ a locker.', ['have', 'having', 'are', 'has'], 3, 'ประธาน Each เป็นเอกพจน์ จึงใช้ has'],
      ['We borrowed three books _____ the library.', ['attracted', 'from', 'during', 'between'], 1, 'borrow something from someone หรือ from a place หมายถึงยืมจากแหล่งนั้น'],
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
      ['All employees are required _____ safety training.', ['complete', 'to complete', 'completed', 'completion'], 1, 'be required to ตามด้วยกริยารูปพื้นฐาน แปลว่าต้องทำตามข้อกำหนด'],
      ['The manager approved our _____ for new equipment.', ['requesting', 'requested', 'request', 'requests to'], 2, 'หลัง our ต้องการคำนาม ใช้ request for เพื่อระบุสิ่งที่ขอ'],
      ['The shipment arrived late _____ heavy traffic.', ['because of', 'because', 'although', 'while'], 0, 'heavy traffic เป็นกลุ่มคำนาม จึงใช้ because of'],
      ['Please contact us if you _____ any questions.', ['having', 'has', 'to have', 'have'], 3, 'ในเงื่อนไขนี้ใช้ present simple กับ you จึงเลือก have'],
      ['The new printer works _____ than the old one.', ['fastest', 'fast', 'faster', 'more fast'], 2, 'รูปขั้นกว่าของ fast คือ faster'],
      ['The contract must be _____ by both parties.', ['signed', 'sign', 'signing', 'signature'], 0, 'สัญญาต้องถูกลงนาม ใช้ must be + กริยาช่องสาม'],
      ['Our team has been working on this project _____ six months.', ['since', 'at', 'by', 'for'], 3, 'for ใช้กับช่วงเวลา เช่น six months'],
      ['The director will announce the _____ tomorrow.', ['decide', 'decision', 'decisive', 'decisively'], 1, 'decision เป็นคำนาม หมายถึงการตัดสินใจ ใช้เป็นกรรมของ announce'],
    ],
  },
} as const;

export function MiniTest({ goal, close, finishLabel = 'กลับห้องสอบ', daily = false }: { goal: Goal; close: () => void; finishLabel?: string; daily?: boolean }) {
  const planner = useStudyPlan();
  const [index, move] = useState(0);
  const [choice, select] = useState<number>();
  const [score, setScore] = useState(0);
  const [credited, setCredited] = useState(false);
  // Keep the same set if midnight passes while the learner is answering.
  const [day] = useState(() => localDay());
  const bank = tracks[goal].questions;
  const sets = bank.length / 4;
  const offset = day - Date.UTC(2026, 11, 23) / 86400000;
  const set = daily ? ((offset % sets) + sets) % sets : 0;
  const questions = bank.slice(set * 4, set * 4 + 4);
  const [prompt, options, correct, reason] = questions[index];
  const last = index === questions.length - 1;
  return <div className="grid gap-4">
    <div className="flex items-center gap-3">
      <div className="w-16 shrink-0">
        <Berry replay={index} action={credited ? 'Graduation' : choice === undefined ? 'Study'
          : choice === correct ? 'HappyJump' : 'Encourage'} />
      </div>
      <small>{daily && <>ชุดประจำวันที่ {set + 1} จาก {sets} · </>}ข้อ {index + 1} / {questions.length} · ไม่จับเวลา</small>
    </div>
    <p className="text-lg font-bold" lang="en">{prompt}</p>
    <div className="grid gap-2">
      {options.map((word, i) => (
        <button key={word} disabled={choice !== undefined}
          className={`rounded-xl border p-3 text-left ${choice === undefined ? 'border-line hover:bg-blush' :
            i === correct ? 'border-emerald-600 bg-emerald-50' : choice === i ? 'border-berry bg-blush' : 'border-line'}`}
          onClick={() => {
            select(i);
            if (last) setCredited(planner?.finish(goal) ?? false);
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
        {credited && <b className="text-success">✓ ทำแบบฝึก {goal} ครบแล้ววันนี้</b>}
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
  const { title, detail, icon: Icon } = tracks[goal];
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
          <p className="text-sm">4 ข้อ · ไม่จับเวลา · เฉลยทันที</p>
        </div>
        <Icon aria-hidden size={94} strokeWidth={1.4} className="mr-6 hidden shrink-0 -rotate-6 sm:block" />
      </div>
      <Button className="w-fit gap-2" onClick={() => show(true)}>เริ่มฝึก {goal} <ArrowRight size={18} aria-hidden /></Button>
      <p className="text-sm">โจทย์ฝึกที่จัดทำขึ้นเอง คะแนนแสดงเฉพาะรอบนี้และใช้แทนผลสอบจริงไม่ได้</p>
    </section>
    <details className="rounded-2xl bg-paper p-5">
      <summary className="cursor-pointer text-lg font-bold">แหล่งฝึกจากมหาวิทยาลัยและ ETS</summary>
      <p className="my-3 text-sm">เปิดต้นฉบับในแท็บใหม่ ปีที่ระบุเป็นปีของเอกสาร แนวสอบอาจเปลี่ยนได้</p>
      {[
        ['KMITL · แนะนำ English Exit Exam', 'https://language.kmitl.ac.th/course/13'],
        ['KMITL · โครงสร้างสอบ 2562', 'https://www.reg.kmitl.ac.th/uploads/exit_exam/annouce_02-04-2019.pdf#page=2'],
        ['KMITL · โครงสร้างสอบ 2563', 'https://www.reg.kmitl.ac.th/uploads/exit_exam/annouce_2020-01-17.pdf#page=2'],
        ['มข. · แบบฝึก KEPT Final Exam', 'https://lis.kku.ac.th/wp-content/uploads/2020/10/2017-Practice-for-KEPT-Final-Exam.pdf'],
        ['ม.อ. · ทดลองสอบ PSU-EST', 'https://library.trang.psu.ac.th/psu-est/'],
        ['ETS · ตัวอย่าง TOEIC Listening & Reading', 'https://www.ets.org/content/dam/ets-india/pdfs/toeic/toeic-listening-reading-sample-test.pdf'],
      ].map(([label,url]) => <a key={url} className="block min-h-11 py-2 font-bold text-berry-dark underline" href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
    </details>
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
