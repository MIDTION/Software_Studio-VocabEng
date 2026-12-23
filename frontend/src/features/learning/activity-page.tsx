import { ExamFlashcards } from './exam-flashcards';
import { useState } from 'react';
import { ArrowRight, BookOpen, Headphones, Languages, Layers, Map, Mic, Orbit, PencilLine, RotateCcw } from 'lucide-react';
import { Speaking } from './speaking';
import { Writing } from './writing';
import { LanguageDrill } from './language-drill';
import { Modal } from '@/components/ui';
import { SentencePractice } from './island-home';

export type Destination = 'classroom' | 'training' | 'lessons';
type Action = () => void;
type Activity = [typeof BookOpen, string, string, Action];
type Props = {
  page: 'classroom' | 'training';
  map: Action;
  grammar: Action;
  roots: Action;
  review: Action;
  demo?: { listen: Action; cards: Action; lesson: Action; title: string };
};

export function ActivityPage({ page, map, grammar, roots, review, demo }: Props) {
  const [playing, setPlaying] = useState<'เรียงประโยค' | 'แปลประโยค' | 'ฟังแล้วพิมพ์' | 'ฝึกพูด' | 'ฝึกเขียน' | 'Flashcards คำศัพท์'>();
  const close = () => setPlaying(undefined);
  const learn = page === 'classroom';
  const Icon = learn ? Map : PencilLine;
  const activities: Activity[] = [];
  const revision: Activity[] = [];
  activities.push([Layers, 'Flashcards คำศัพท์', 'ฝึกศัพท์ TOEIC และ Exit Exam แล้วทวนคำที่ยังจำไม่ได้', () => setPlaying('Flashcards คำศัพท์')]);
  if (learn) {
    activities.push([BookOpen, demo ? 'ไวยากรณ์' : 'คู่มือไวยากรณ์',
      demo ? 'ฝึกเลือกคำกริยาให้ตรงกับประธานใน Present simple' : 'เปิดดูหลักการใช้ Tense พร้อมตัวอย่างประโยค', grammar]);
    if (demo) activities.push([Headphones, 'ฝึกฟัง', 'ฟังบทสนทนาแล้วหาวันและเวลานัดหมาย', demo.listen]);
    activities.push([Orbit, demo ? 'รากศัพท์ 3D' : 'รากศัพท์', 'สำรวจคำที่มีรากเดียวกันและดูความหมายของแต่ละคำ', roots]);
  } else {
    activities.push([Languages, 'แปลประโยค', 'เลือกคำแปลไทยและอังกฤษ 5 ข้อ พร้อมเหตุผล', () => setPlaying('แปลประโยค')]);
    activities.push([Headphones, 'ฟังแล้วพิมพ์', 'ฟังประโยคอังกฤษ 5 ข้อ ปรับความเร็วและฟังซ้ำได้', () => setPlaying('ฟังแล้วพิมพ์')]);
    activities.push([Mic, 'ฝึกพูด', 'ฟังต้นแบบ อัดเสียงพูดตาม แล้วฟังเปรียบเทียบ 5 ประโยค', () => setPlaying('ฝึกพูด')]);
    activities.push([PencilLine, 'ฝึกเขียน', 'เขียนตามโครงสร้าง แต่งประโยคจากคำศัพท์ และแก้ประโยคผิด', () => setPlaying('ฝึกเขียน')]);
    if (demo) {
      revision.push([Layers, 'บัตรคำ', 'ลองนึกความหมายก่อนพลิกดูคำตอบ', demo.cards]);
      revision.push([BookOpen, 'ฝึกตามบท', demo.title, demo.lesson]);
    } else {
      revision.push([Map, 'ฝึกตามบท', 'เลือกบทจากแผนที่แล้วลงมือทำโจทย์', map]);
    }
    revision.unshift([RotateCcw, 'ทบทวนข้อผิดพลาด', 'ย้อนดูคำตอบที่เคยพลาดพร้อมคำอธิบาย', review]);
  }
  return (
    <div className="mx-auto w-[92%] max-w-5xl py-7 text-ink">
      <h1 className="mb-5 text-3xl font-bold">{learn ? 'ห้องเรียน' : 'ฝึกฝน'}</h1>
      <section className={`flex items-center justify-between gap-4 rounded-3xl p-6 sm:p-10 ${learn ? 'bg-[#e0f3ee]' : 'bg-[#ede9ff]'}`}>
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">{learn ? 'แผนที่บทเรียน' : 'เรียงประโยค'}</h2>
          <p className="mt-2 mb-5">{learn ? 'ดูว่าเรียนถึงไหนแล้ว เลือกบทใหม่หรือกลับไปทบทวนบทเดิม' : 'อ่านคำแปลไทยแล้วเรียงคำภาษาอังกฤษ 3 ข้อ พร้อมคำใบ้ ไม่เก็บคะแนน'}</p>
          <button className="flex min-h-12 items-center gap-3 rounded-xl bg-ink px-5 font-bold text-white"
            onClick={learn ? map : () => setPlaying('เรียงประโยค')}>
            {learn ? 'เปิดแผนที่บทเรียน' : 'เริ่มเรียงประโยค'} <ArrowRight size={18} aria-hidden />
          </button>
        </div>
        <Icon className="hidden shrink-0 -rotate-6 opacity-70 sm:block" size={104} strokeWidth={1.3} aria-hidden />
      </section>
      <ActivityList title={learn ? 'เลือกเรียนตามหัวข้อ' : 'ฝึกทักษะ'} items={activities} />
      {!learn && <ActivityList title="ทบทวนบทเรียน" items={revision} />}
      {playing && <Modal open title={playing} onClose={close}>
        {playing === 'Flashcards คำศัพท์' ? <ExamFlashcards /> :
          playing === 'เรียงประโยค' ? <SentencePractice close={close} /> :
          playing === 'ฝึกพูด' ? <Speaking close={close} /> :
          playing === 'ฝึกเขียน' ? <Writing close={close} /> :
          <LanguageDrill listen={playing === 'ฟังแล้วพิมพ์'} close={close} />}
      </Modal>}
    </div>
  );
}

function ActivityList({ title, items }: { title: string; items: Activity[] }) {
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      <div className={`grid gap-3 sm:grid-cols-2 ${items.length === 3 ? 'lg:grid-cols-3' : ''}`}>
        {items.map(([Icon, label, detail, go]) => (
          <button key={label} aria-label={label} aria-description={detail} onClick={go}
            className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left hover:border-berry hover:shadow-sm sm:p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blush text-berry-dark">
              <Icon size={21} aria-hidden />
            </span>
            <span className="grow">
              <b className="text-lg">{label}</b>
              <span className="block text-sm leading-relaxed text-muted">{detail}</span>
            </span>
            <ArrowRight size={17} className="shrink-0 text-berry-dark" aria-hidden />
          </button>
        ))}
      </div>
    </section>
  );
}
