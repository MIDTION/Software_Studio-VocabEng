import { FlipCard } from './flip-card';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui';
import { useRound } from './round';

import { decks, type Deck } from './exam-vocabulary';
import styles from './flip-card.module.css';
import { useStudyPlan } from './study-plan';
import { Check, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { useCardReview } from './card-review';

function Pronounce({ word }: { word: string }) {
  const [error, warn] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  const request = useRef(0);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    const audio = player.current;
    return () => {
      request.current++;
      audio?.pause();
      if (speech.current) window.speechSynthesis?.cancel();
    };
  }, []);
  async function play() {
    const audio = player.current;
    if (!audio) return;
    const id = ++request.current;
    warn(false);
    if (speech.current) window.speechSynthesis?.cancel();
    try {
      audio.currentTime = 0;
      await audio.play();
      return;
    } catch {
      if (id !== request.current) return;
    }
    // A missing clip should not prevent practice on devices with an English voice.
    try {
      const voice = new SpeechSynthesisUtterance(word);
      speech.current = voice;
      voice.lang = 'en-US';
      voice.rate = 0.85;
      voice.onend = () => { if (id === request.current) speech.current = null; };
      voice.onerror = e => {
        if (id === request.current && !['canceled', 'interrupted'].includes(e.error)) warn(true);
      };
      window.speechSynthesis.speak(voice);
    } catch { warn(true); }
  }
  return <div>
    <audio ref={player} preload="auto" src={'/pronunciation/' + word + '.wav'} />
    <button type="button" onClick={play} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-blush px-2 font-bold text-berry-dark">
      <Volume2 size={18} aria-hidden />ฟังเสียงอ่าน
    </button>
    {error && <p role="status">เล่นเสียงไม่ได้ ตรวจการเชื่อมต่อและเสียงภาษาอังกฤษในอุปกรณ์</p>}
  </div>;
}

export function ExamFlashcards() {
  const [batch, select] = useState<{ deck: Deck; cards: number[] }>();
  const { plan, mark, failed } = useCardReview();
  return <div className="grid gap-3">
    {failed && <p role="alert">บันทึกวันทวนไม่ได้ ข้อมูลจะอยู่จนปิดหน้าต่างฝึก</p>}
    {batch ? <Round {...batch} rate={mark} back={() => select(undefined)} /> : <>
    <h3 className="text-xl font-bold">วันนี้อยากจำคำศัพท์ชุดไหน?</h3>
    <p className="text-sm text-muted">รอบละไม่เกิน 8 คำ ทวนคำที่ถึงกำหนดก่อน แล้วค่อยเรียนคำใหม่</p>
    {(['TOEIC', 'Exit Exam'] as const).map(name => {
      const { queue, due, fresh, next } = plan(name);
      return <button key={name} onClick={() => select({ deck: name, cards: queue })}
        className={styles.deck + ' grid gap-1 rounded-2xl border border-line p-5 text-left hover:border-berry ' +
          (name === 'TOEIC' ? 'bg-[#eee8ff]' : 'bg-[#ffe8ee]')}>
        <b className="text-xl text-berry-dark">{name}</b>
        {name === 'TOEIC' ? 'งานและธุรกิจ' : 'การเรียนและการอ่าน'} · {decks[name].length} คำ
        <span className="text-sm font-bold">{due ? 'ถึงเวลาทวน ' + due + ' คำ' : 'ไม่มีคำค้างทวน'} · ใหม่ {fresh} คำ</span>
        {!due && next !== undefined && <small>ทวนครั้งถัดไป {new Date(next * 86400000).toLocaleDateString('th-TH', { timeZone: 'UTC', day: 'numeric', month: 'short' })}</small>}
      </button>;
    })}
    <p className="text-sm text-muted">จำได้ตามกำหนด เว้นระยะ 1, 3, 7, 14 และ 30 วัน หากลืมให้ทวนอีกครั้งพรุ่งนี้ · บันทึกในเบราว์เซอร์นี้</p>
    </>}
  </div>;
}

export function Round({ deck, cards, rate, back, finish }: {
  finish?: () => void;
  deck: Deck; cards: number[]; rate: (word: string, known: boolean) => void; back: () => void;
}) {
  const planner = useStudyPlan();
  const [last, feedback] = useState<boolean>();
  const words = decks[deck];
  const initial = { index: 0, queue: cards, missed: [] as number[], flipped: false };
  const [{ index, queue, missed, flipped }, update, prompt] = useRound(finish ? "daily-" + deck : deck, initial,
    d => Array.isArray(d.queue) && Array.isArray(d.missed) && d.index <= d.queue.length &&
      (!finish || (d.index < d.queue.length && d.queue.slice(d.index).every(i => cards.includes(i)))) &&
      [...d.queue, ...d.missed].every(i => Number.isInteger(i) && !!words[i]));
  if (prompt && index < queue.length) return prompt;
  if (index === queue.length) return <div className="grid gap-4">
    <Trophy className={styles.feedback + ' mx-auto text-amber-600'} size={48} aria-hidden />
    <h3 className="text-center text-xl font-bold">รอบนี้จำได้ {index - missed.length} / {index} คำ</h3>
    {missed.length > 0 && <>
      <p>{missed.map(i => words[i][0]).join(' · ')}</p>
      <Button onClick={() => update({ ...initial, queue: missed })}>ทวนอีก {missed.length} คำ</Button>
    </>}
    <Button variant="secondary" onClick={() => update({ ...initial, queue })}>ฝึกรอบนี้อีกครั้ง</Button>
    <Button variant="plain" onClick={back}>{finish ? "กลับหน้าหลัก" : "เลือกชุดคำศัพท์"}</Button>
  </div>;
  const [word, meaning, example] = words[queue[index]];
  function mark(known: boolean) {
    feedback(known);
    rate(word, known);
    const next = known ? missed : [...missed, queue[index]];
    update({ index: index + 1, missed: next, flipped: false }, index + 1 === queue.length && (!!finish || !next.length));
    if (index + 1 === queue.length) {
      if (finish) finish();
      else planner?.finish('cards');
    }
  }
  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-1 text-sm sm:text-base">
      <b>{deck} · ใบที่ {index + 1} / {queue.length}</b>
      <Pronounce key={word} word={word} />
    </div>
    <div className="flex gap-1" role="progressbar" aria-label="จำนวนบัตรที่ฝึกแล้ว"
      aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={index}>
      {queue.map((id, i) => <span key={id} className={'h-2 flex-1 rounded-full transition-colors ' +
        (i === index ? 'bg-violet-600' : i > index ? 'bg-violet-100' : missed.includes(id) ? 'bg-orange-400' : 'bg-emerald-500')} />)}
    </div>
    <FlipCard key={word} flipped={flipped} flip={value => update({ flipped: value })}
      label={deck} word={word} meaning={meaning} example={example} />
    {flipped ? <div className="grid grid-cols-2 gap-2">
      <Button className={styles.rating} variant="secondary" onClick={() => mark(false)}><RotateCcw size={16} aria-hidden />ยังจำไม่ได้</Button>
      <Button className={styles.rating} onClick={() => mark(true)}><Check size={16} aria-hidden />จำได้แล้ว</Button>
    </div> : <p role="status" key={index} className={styles.feedback + ' text-center text-sm font-bold ' +
      (last === false ? 'text-orange-800' : last ? 'text-emerald-800' : 'text-muted')}>
      {!index || last === undefined ? 'ลองนึกความหมายก่อนพลิกบัตร' : last ? '✓ จำได้แล้ว ' + (index - missed.length) + ' คำ' : 'เก็บไว้ทวนท้ายรอบแล้ว'}
    </p>}
    <Button variant="plain" onClick={back}>{finish ? "กลับหน้าหลัก" : "เลือกชุดคำศัพท์"}</Button>
  </div>;
}
