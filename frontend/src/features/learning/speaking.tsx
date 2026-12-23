import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { Button } from '@/components/ui';
import { questions } from './language-drill';

const limit = 20;
type Phase = 'idle' | 'waiting' | 'recording' | 'finishing';

export function Speaking({ close }: { close: () => void }) {
  const [index, setIndex] = useState(0);
  return <Phrase key={index} index={index} next={() => {
    if (index + 1 === questions.length) close();
    else setIndex(index + 1);
  }} />;
}

function Phrase({ index, next }: { index: number; next: () => void }) {
  const { en, th, audio } = questions[index];
  const sample = useRef<HTMLAudioElement>(null);
  const mine = useRef<HTMLAudioElement>(null);
  const cancel = useRef<() => void>(() => {});
  const finish = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<Phase>('idle');
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState('');
  const [error, setError] = useState('');
  const [sampleFailed, setSampleFailed] = useState(false);
  useEffect(() => {
    const stop = () => cancel.current();
    const hidden = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', stop);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', stop);
      stop();
    };
  }, []);
  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip); }, [clip]);

  async function record() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('อัดเสียงไม่ได้ กรุณาเปิดผ่าน HTTPS หรือ localhost ในเบราว์เซอร์ที่รองรับการอัดเสียง');
      return;
    }
    sample.current?.pause();
    mine.current?.pause();
    setError('');
    setPhase('waiting');
    let active = true;
    let stream: MediaStream | undefined;
    let recorder: MediaRecorder | undefined;
    let timer: number;
    let deadline: number;
    function release() {
      window.clearInterval(timer);
      window.clearTimeout(deadline);
      stream?.getTracks().forEach(track => track.stop());
    }
    function abort() {
      if (!active) return;
      active = false;
      release();
      setPhase('idle');
    }
    cancel.current = abort;
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (!active) return release();
      recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = event => {
        if (active && event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => {
        if (!active) return;
        abort();
        setError('อัดเสียงไม่สำเร็จ ตรวจสอบไมโครโฟนแล้วลองอีกครั้ง');
      };
      recorder.onstop = () => {
        if (!active) return;
        abort();
        if (!chunks.length) return setError('ไม่ได้รับเสียง ลองอัดอีกครั้ง');
        setClip(URL.createObjectURL(new Blob(chunks, {type: chunks[0].type || recorder?.mimeType})));
      };
      finish.current = () => {
        if (!active || recorder?.state !== 'recording') return;
        setPhase('finishing');
        recorder.stop();
        release();
      };
      recorder.start();
      setPhase('recording');
      setSeconds(0);
      timer = window.setInterval(() => setSeconds(s => Math.min(s + 1, limit)), 1000);
      deadline = window.setTimeout(finish.current, limit * 1000);
    } catch (cause) {
      if (!active) return;
      abort();
      setError(cause instanceof DOMException && cause.name === 'NotAllowedError'
        ? 'ยังไม่ได้สิทธิ์ใช้ไมโครโฟน เปิดสิทธิ์ในตั้งค่าเว็บไซต์แล้วลองอีกครั้ง หรือฟังแล้วพูดตามได้เลย'
        : 'เปิดไมโครโฟนไม่ได้ ตรวจสอบอุปกรณ์แล้วลองอีกครั้ง');
    }
  }

  return <div className="grid min-w-0 grid-cols-1 gap-4">
    <div className="grid gap-1 rounded-2xl bg-[#e4f4ef] p-4">
      <small>ประโยค {index + 1} / {questions.length}</small>
      <h3 lang="en" className="text-xl font-bold">{en}</h3>
      <p>{th}</p>
    </div>
    <div className="grid grid-cols-1 gap-2">
      <b>1. ฟังเสียงต้นแบบ</b>
      <audio ref={sample} aria-label="เสียงต้นแบบ" controls preload="auto" src={'/dictation/' + audio + '.wav'}
        className="w-full min-w-0" onError={() => setSampleFailed(true)}
        onPlay={e => { if (phase !== 'idle') e.currentTarget.pause(); else mine.current?.pause(); }} />
      {sampleFailed && <button className="text-berry-dark" onClick={() => {
        setSampleFailed(false); sample.current?.load();
      }}>โหลดเสียงไม่ได้ · ลองอีกครั้ง</button>}
    </div>
    <div className="grid gap-2">
      <b>2. พูดตามแล้วฟังเปรียบเทียบ</b>
      <small className="text-muted">อัดได้ครั้งละ {limit} วินาที เสียงอยู่ในเครื่องเท่านั้น ล้างเมื่อเปลี่ยนประโยคหรือปิดหน้าฝึก</small>
      {phase === 'idle' ? <Button className="gap-2" onClick={record}>
        <Mic size={18} aria-hidden />{clip ? 'อัดใหม่' : 'เริ่มอัดเสียง'}
      </Button> : phase === 'waiting' ?
        <Button variant="secondary" onClick={() => cancel.current()}>รอสิทธิ์ไมโครโฟน · ยกเลิก</Button> :
        <Button className="gap-2" disabled={phase === 'finishing'} onClick={() => finish.current()}>
          <Square size={16} aria-hidden />หยุดอัด · {seconds} / {limit} วินาที
        </Button>}
      {error && <p role="alert" className="text-sm text-berry-dark">{error}</p>}
    </div>
    {clip && phase === 'idle' && <div className="grid grid-cols-1 gap-2">
      <b>เสียงของคุณ</b>
      <audio ref={mine} aria-label="เสียงของคุณ" className="w-full min-w-0" controls src={clip}
        onPlay={() => sample.current?.pause()} onError={() => setError('เล่นเสียงที่อัดไม่ได้ ลองอัดใหม่อีกครั้ง')} />
      <button className="min-h-11 text-sm font-bold text-berry-dark" onClick={() => { setClip(''); setError(''); }}>ลบเสียงที่อัด</button>
    </div>}
    <Button variant="secondary" disabled={phase !== 'idle'} onClick={next}>
      {index + 1 === questions.length ? 'จบการฝึก' : 'ประโยคถัดไป'}
    </Button>
  </div>;
}
