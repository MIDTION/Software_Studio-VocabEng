import { useRound } from './round';

import { ChevronRight, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui';

type Task = {
  prompt: string;
  hint: string;
  examples: string[];
  note: string;
  word?: string;
};
const sets: { name: string; instruction: string; tasks: Task[] }[] = [
  {
    name: 'เขียนตามโครงสร้าง',
    instruction: 'ใช้คำตามลำดับแล้วผันกริยาให้ถูกต้อง เขียนให้ครบประโยค',
    tasks: [
      { prompt: 'She / check / her email / every morning', hint: 'กิจวัตรประจำวันใช้ Present Simple',
        examples: ['She checks her email every morning.'], note: 'She เป็นประธานเอกพจน์บุรุษที่สาม จึงเติม s ที่ check' },
      { prompt: 'We / attend / a workshop / yesterday', hint: 'yesterday บอกว่าเหตุการณ์จบไปแล้ว',
        examples: ['We attended a workshop yesterday.'], note: 'ใช้ Past Simple โดยเติม ed ที่ attend เป็น attended' },
      { prompt: 'I / not receive / the invoice / yet', hint: 'ใช้ Present Perfect รูปปฏิเสธ จะเขียนรูปย่อก็ได้',
        examples: ['I have not received the invoice yet.', "I haven't received the invoice yet."],
        note: 'ใช้ have not กับกริยาช่องที่สาม และวาง yet ท้ายประโยค' },
    ],
  },
  {
    name: 'แต่งประโยคจากคำศัพท์',
    instruction: 'ใช้คำที่กำหนดในประโยคของคุณ ระบบตรวจเฉพาะคำเป้าหมาย ลองเทียบไวยากรณ์กับตัวอย่างเอง',
    tasks: [
      { word: 'deadline', prompt: 'deadline · กำหนดส่ง', hint: 'ลองบอกกำหนดส่งงานวิชาหนึ่ง',
        examples: ['The deadline for our project is Friday.'], note: 'deadline for ตามด้วยชื่องาน ส่วน meet a deadline หมายถึงทำทันกำหนด' },
      { word: 'confirm', prompt: 'confirm · ยืนยัน', hint: 'ลองเขียนอีเมลขอให้เพื่อนร่วมงานยืนยันเวลาประชุม',
        examples: ['Could you confirm the meeting time?'], note: 'ใช้ Could you ตามด้วย confirm เพื่อขอให้ใครสักคนยืนยันอย่างสุภาพ' },
      { word: 'opportunity', prompt: 'opportunity · โอกาส', hint: 'ลองขอบคุณผู้สัมภาษณ์ที่ให้โอกาส',
        examples: ['Thank you for the opportunity to interview.'], note: 'opportunity to ตามด้วยกริยารูปพื้นฐาน บอกว่าเป็นโอกาสที่จะทำอะไร' },
    ],
  },
  {
    name: 'แก้ประโยคผิด',
    instruction: 'แก้จุดผิดเพียงจุดเดียว แล้วพิมพ์ประโยคใหม่ทั้งประโยค',
    tasks: [
      { prompt: 'The students is ready for the exam.', hint: 'ดูจำนวนของประธาน students',
        examples: ['The students are ready for the exam.', 'The student is ready for the exam.'],
        note: 'students ใช้กับ are ส่วน student ใช้กับ is ให้ประธานกับกริยาสอดคล้องกัน' },
      { prompt: 'Please reply the email today.', hint: 'reply ต้องมีคำบุพบทก่อนสิ่งที่ตอบกลับ',
        examples: ['Please reply to the email today.', 'Please answer the email today.'],
        note: 'ใช้ reply to the email หรือใช้ answer the email โดยไม่ต้องมี to' },
      { prompt: 'She has worked here since three years.', hint: 'three years เป็นระยะเวลา ไม่ใช่ปีที่เริ่มงาน',
        examples: ['She has worked here for three years.'], note: 'for ใช้กับระยะเวลา เช่น for three years ส่วน since ใช้กับจุดเริ่มต้น เช่น since 2023' },
    ],
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').replace(/\s*\.$/, '');
}

export function Writing({ close }: { close: () => void }) {
  const initial = { group: '', index: 0, answer: '', checked: false, hint: false };
  const [{ group, index, answer, checked, hint }, update, prompt] = useRound('write', initial,
    d => typeof d.answer === 'string' && sets.some(g => g.name === d.group && d.index < g.tasks.length));
  if (prompt) return prompt;
  const set = sets.find(g => g.name === group);
  if (!set) return <div className="grid gap-3">
    <p className="text-sm text-muted">เลือกแบบฝึก ชุดละ 3 ข้อ พร้อมคำใบ้และตัวอย่าง ไม่บันทึกคะแนน</p>
    {sets.map(group => <button key={group.name} onClick={() => update({ group: group.name })}
      className="flex items-center justify-between gap-2 rounded-2xl border border-line p-4 text-left font-bold hover:bg-blush">
      {group.name}<ChevronRight aria-hidden size={18} />
    </button>)}
  </div>;

  if (index === set.tasks.length) return <div className="grid gap-4">
    <h3 className="text-xl font-bold">ฝึกครบ {set.tasks.length} ข้อแล้ว</h3>
    <p>ทบทวนตัวอย่าง · {set.name}</p>
    {set.tasks.map(item => <details key={item.prompt} className="rounded-xl bg-paper p-3">
      <summary className="cursor-pointer font-bold" lang="en">{item.examples[0]}</summary>
      <p className="mt-2 text-sm">{item.note}</p>
    </details>)}
    <Button onClick={() => { update(initial, true); }}>เลือกแบบฝึกใหม่</Button>
    <Button variant="secondary" onClick={close}>จบการฝึก</Button>
  </div>;
  const task = set.tasks[index];
  const words = answer.toLowerCase().match(/[a-z]+(?:['’-][a-z]+)*/g) ?? [];
  const found = words.some(word => word === task.word);
  const matches = task.examples.find(text => normalize(text) === normalize(answer));
  const feedback = task.word
    ? !found ? 'ยังไม่พบคำว่า ' + task.word : words.length === 1 ? 'พบคำเป้าหมายแล้ว ลองขยายเป็นประโยค' : 'พบคำว่า ' + task.word + ' แล้ว'
    : matches ? 'ถูกต้องตามแบบ' : 'ยังไม่ตรงกับตัวอย่าง ลองตรวจคำและลำดับอีกครั้ง';

  return <div key={index} className="grid min-w-0 grid-cols-1 gap-3">
    <div className="grid gap-2 rounded-2xl bg-[#eef1ff] p-4">
      <small>{set.name} · {index + 1} / {set.tasks.length}</small>
      <p className="text-sm">{set.instruction}</p>
      <h3 className="text-lg font-bold">{task.prompt}</h3>
    </div>
    <button className="flex min-h-11 items-center gap-2 font-bold text-berry-dark" aria-expanded={hint}
      onClick={() => update({ hint: !hint })}><Lightbulb size={18} aria-hidden />{hint ? 'ซ่อนคำใบ้' : 'ดูคำใบ้'}</button>
    {hint && <p className="text-sm">{task.hint}</p>}
    <label className="grid gap-1">ประโยคของคุณ
      <textarea lang="en" rows={3} spellCheck={false} maxLength={400} autoComplete="off"
        className="min-w-0 rounded-xl border border-line p-3 text-base" value={answer}
        onChange={event => { update({ answer: event.target.value, checked: false }); }} />
    </label>
    {checked && <div role="status" className="grid gap-2 rounded-xl bg-paper p-3 text-sm">
      <b>{feedback}</b>
      <p>ตัวอย่าง · <span lang="en">{matches ?? task.examples[0]}</span></p>
      <p>{task.note}</p>
      <small>แก้ข้อความด้านบนเพื่อลองอีกครั้งได้</small>
    </div>}
    {checked ? <Button onClick={() => { update({ ...initial, group, index: index + 1 }, index + 1 === set.tasks.length); }}>
      {index + 1 === set.tasks.length ? 'สรุปการฝึก' : 'ข้อต่อไป'}
    </Button> : <Button disabled={!words.length} onClick={() => update({ checked: true })}>
      {task.word ? 'ตรวจคำที่ใช้' : 'ตรวจคำตอบ'}
    </Button>}
    <Button variant="plain" onClick={() => { update(initial, true); }}>เลือกแบบฝึกใหม่</Button>
  </div>;
}
