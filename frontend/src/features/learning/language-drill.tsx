import { useRound } from './round';
import { useRef, useState } from 'react';
import { useStudyPlan } from './study-plan';
import { Button } from '@/components/ui';

export const questions = [
  {
    en: 'Please sign the form.', th: 'กรุณาลงชื่อในแบบฟอร์ม', audio: '1',
    choices: ['กรุณาส่งแบบฟอร์ม', 'กรุณาลงชื่อในแบบฟอร์ม', 'กรุณาพิมพ์แบบฟอร์ม'],
    note: 'sign ในที่นี้เป็นคำกริยา แปลว่า ลงชื่อ ส่วน send แปลว่า ส่ง',
  },
  {
    en: 'The library closes at noon.', th: 'ห้องสมุดปิดตอนเที่ยงวัน', audio: '2',
    choices: ['The library closes at noon.', 'The library opens at noon.', 'The library closes at midnight.'],
    note: 'noon คือเที่ยงวัน ส่วน midnight คือเที่ยงคืน ใช้ at ระบุเวลา',
  },
  {
    en: 'Our meeting has been postponed.', th: 'การประชุมของเราถูกเลื่อนออกไป', audio: '3',
    choices: ['การประชุมของเราถูกยกเลิก', 'การประชุมของเราเริ่มแล้ว', 'การประชุมของเราถูกเลื่อนออกไป'],
    note: 'postpone คือเลื่อนไปภายหลัง ถ้ายกเลิกจะใช้ cancel',
  },
  {
    en: 'Could you send me the report?', th: 'คุณช่วยส่งรายงานให้ฉันได้ไหม', audio: '4',
    choices: ['Could you read me the report?', 'Could you send me the report?', 'Could you write the report?'],
    note: 'Could you ตามด้วยกริยารูปพื้นฐาน ใช้ขอความช่วยเหลืออย่างสุภาพ',
  },
  {
    en: 'All visitors must wear a badge.', th: 'ผู้มาติดต่อทุกคนต้องติดบัตร', audio: '5',
    choices: ['ผู้มาติดต่อทุกคนต้องติดบัตร', 'ผู้มาติดต่อบางคนต้องติดบัตร', 'ผู้มาติดต่อทุกคนต้องคืนบัตร'],
    note: 'all หมายถึงทุกคน ส่วน must บอกว่าจำเป็นต้องทำ',
  },
];

function normalize(text: string) {
  return text.toLowerCase().replace(/[.,!?]/g, ' ').trim().replace(/\s+/g, ' ');
}

export function LanguageDrill({ listen, close }: { listen: boolean; close: () => void }) {
  const [{ index, answer, checked, score }, update, prompt] = useRound(listen ? 'listen' : 'translate',
    { index: 0, answer: '', checked: false, score: 0 },
    d => d.index < questions.length && typeof d.answer === 'string' && Number.isInteger(d.score));
  const planner = useStudyPlan();
  const [error, setError] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  if (prompt) return prompt;
  const item = questions[index];
  const fromThai = !listen && index % 2 === 1;
  const expected = listen || fromThai ? item.en : item.th;
  const correct = normalize(answer) === normalize(expected);
  const last = index === questions.length - 1;

  function next() {
    if (last) return close();
    update({ index: index + 1, answer: '', checked: false });
    setError(false);

  }

  return <form className="grid min-w-0 gap-4" onSubmit={event => {
    event.preventDefault();
    if (checked || !normalize(answer)) return;
    update({ checked: true, score: score + Number(correct) }, last);
    if (last) planner?.finish(listen ? 'listen' : 'translate');

  }}>
    <p className="text-sm text-muted">ข้อ {index + 1} / {questions.length} · ไม่บันทึกคะแนน</p>
    {listen ? <>
      <audio key={item.audio} ref={audio} controls preload="auto" className="w-full min-w-0"
        aria-label="เสียงประโยคภาษาอังกฤษ" src={'/dictation/' + item.audio + '.wav'}
        onError={() => setError(true)} onCanPlay={() => setError(false)} />
      {error ? <div role="alert">โหลดเสียงไม่ได้ <Button variant="secondary" onClick={() => audio.current?.load()}>ลองอีกครั้ง</Button></div> :
        <div className="flex gap-2">
          {[0.75, 1].map(rate => <Button key={rate} variant="secondary" className="flex-1 px-2 text-sm" onClick={async () => {
            const player = audio.current;
            if (!player) return;
            player.playbackRate = rate;
            player.currentTime = 0;
            try { await player.play(); } catch (e) {
              if (player === audio.current && !(e instanceof DOMException && e.name === 'AbortError')) setError(true);
            }
          }}>{rate === 1 ? 'ฟังซ้ำ 1×' : 'ฟังช้า 0.75×'}</Button>)}
        </div>}
      <label>พิมพ์ประโยคที่ได้ยิน
        <textarea lang="en" className="mt-2 block w-full rounded-xl border border-line p-3" rows={2}
          spellCheck={false} autoComplete="off" readOnly={checked} value={answer} onChange={e => update({ answer: e.target.value })} />
      </label>
      {!checked && <small className="text-muted">ไม่แยกตัวพิมพ์ใหญ่เล็ก ข้ามจุดและเครื่องหมายคำถามได้</small>}
    </> : <fieldset key={index} className="grid min-w-0 gap-2">
      <legend className="mb-3 text-lg font-bold">{fromThai ? item.th : item.en}</legend>
      {item.choices.map(choice => <label key={choice} className={`flex items-center gap-3 rounded-xl border p-3 ${answer === choice ? 'border-berry bg-blush' : 'border-line'}`}>
        <input type="radio" name="translation" disabled={checked} checked={answer === choice}
          onChange={() => update({ answer: choice })} />{choice}
      </label>)}
    </fieldset>}
    {checked && <div role="status" className="grid gap-1 rounded-xl bg-paper p-3">
      <b className={correct ? 'text-success' : 'text-berry-dark'}>{correct ? 'ถูกต้อง!' : 'ยังไม่ถูก ลองดูเฉลย'}</b>
      <strong lang="en">{item.en}</strong>
      <p>{item.th}</p>
      <p className="text-sm text-muted">{item.note}</p>
      {last && <b>รอบนี้ตอบถูก {score} จาก {questions.length} ข้อ</b>}
    </div>}
    {checked ? <Button key="next" onClick={next}>{last ? 'จบการฝึก' : 'ข้อต่อไป'}</Button> :
      <Button key="submit" type="submit" disabled={!normalize(answer)}>ตรวจคำตอบ</Button>}
  </form>;
}
