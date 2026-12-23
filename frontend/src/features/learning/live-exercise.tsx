import { useCallback, useEffect, useRef, useState } from 'react';
import { useDraft } from './learning-session';
import type { AdvancedExamDetail, Choice, ExamSlug, LessonDetailResponse, LessonSlug,
  SubmitAdvancedExamResponse, SubmitLessonResponse } from '@api/learning';
import { Badge, Button, Card } from '@/components/ui';
import { learningApi as api } from './rpc';
import { Berry } from './berry';
import { Resource } from './resource';

type Target = { lesson: LessonSlug } | { exam: ExamSlug };
type Detail = LessonDetailResponse | AdvancedExamDetail;
type Receipt = SubmitLessonResponse | SubmitAdvancedExamResponse;
const letters: Choice[] = ['a', 'b', 'c', 'd'];

type Session = { scope: string; submitted: () => void; back: () => void };

export function Exercise({ target, ...session }: Session & { target: Target }) {
  const load = useCallback(async () => 'lesson' in target
    ? api.getLesson(target.lesson) : api.getAdvancedExam(target.exam), [target]);
  return <Resource load={load}>{detail => <Questions detail={detail} {...session} />}</Resource>;
}

export function Recording({ path }: { path: string }) {
  const [expired, setExpired] = useState(false);
  const [version, setVersion] = useState(0);
  const load = useCallback(() => api.getLessonAudioUrl(path), [path]);
  if (expired) return <div role="alert">เล่นเสียงไม่ได้
    <Button onClick={() => { setVersion(v => v + 1); setExpired(false); }}>โหลดเสียงใหม่</Button>
  </div>;
  return <Resource key={version} load={load}>{url =>
    <audio aria-label="เสียงบทเรียน" controls className="w-full" src={url} onError={() => setExpired(true)} />}
  </Resource>;
}

function Questions({ detail, back, scope, submitted }: Session & { detail: Detail }) {
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  const [playing, setPlaying] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>();
  const [busy, setBusy] = useState(false);
  const questions = detail.questions.map(q => ({
    ...q,
    options: 'choices' in q ? q.choices : q.options,
    count: 'requiredSelections' in q ? q.requiredSelections : 1,
  }));
  const version = Array.from(JSON.stringify(detail.questions)).reduce(
    (hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 0);
  const [draft, save, clear] = useDraft(
    [scope, 'skill' in detail ? 'lesson' : 'exam', detail.slug, version].join(':'),
    { answers: questions.map(() => [] as number[]), started: Date.now(),
      request: null as { key: string; seconds: number } | null },
    d => Number.isFinite(d.started) && Array.isArray(d.answers) && d.answers.length === questions.length &&
      d.answers.every((row, i) => Array.isArray(row) && row.length <= questions[i].count &&
        row.every(n => Number.isInteger(n) && n >= 0 && n < questions[i].options.length)) &&
      (!d.request || (typeof d.request.key === 'string' && Number.isInteger(d.request.seconds)))
  );
  const { answers, started } = draft;
  const [failed, setFailed] = useState(!!draft.request);
  const complete = questions.every((q, i) => answers[i].length === q.count);

  function choose(i: number, option: number) {
    const current = answers[i];
    const next = questions[i].count === 1 ? [option] : current.includes(option)
      ? current.filter(n => n !== option) : [...current, option].sort((a, b) => a - b);
    save({ ...draft, answers: answers.map((old, index) => index === i ? next : old) });
  }

  async function submit() {
    if (!complete || busy || receipt) return;
    setBusy(true);
    setFailed(false);
    try {
      // Keep the exact payload and key for retries after an ambiguous network failure.
      const request = draft.request ?? { key: crypto.randomUUID(), seconds: Math.floor((Date.now() - started) / 1000) };
      save({ ...draft, request });
      const { key, seconds } = request;
      const result = 'skill' in detail
        ? await api.submitLesson(detail.slug, key, answers.map(([index]) => letters[index]))
        : await api.submitAdvancedExam(detail.slug, key, answers, seconds);
      clear();
      if (!active.current) return;
      submitted();
      setReceipt(result);
      window.scrollTo(0, 0);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Card className="grid gap-4">
      <div className="flex items-center gap-4">
        <div className="w-24 shrink-0">
          <Berry look={'audioPath' in detail && detail.audioPath ? 1 : 0}
            action={receipt ? receipt.score === receipt.total ? 'HappyJump' : 'Encourage'
              : 'audioPath' in detail && detail.audioPath ? playing ? 'Listening' : 'Idle' : 'Study'} />
        </div>
        <h1 className="text-3xl font-bold">{detail.title}</h1>
      </div>
      <p>{questions.length} ข้อ · {detail.minutes} นาที</p>
      {'audioPath' in detail && detail.audioPath && <div onPlayingCapture={() => setPlaying(true)} onPauseCapture={() => setPlaying(false)}
        onEndedCapture={() => setPlaying(false)}><Recording path={detail.audioPath} /></div>}
      {receipt && <div role="status" className="text-xl font-bold text-berry">
        คะแนน {receipt.score}/{receipt.total} · {'xpAward' in receipt
          ? '+' + receipt.xpAward + ' EXP' : receipt.estimatedCefr + ' · ' + receipt.accuracyPercent + '%'}
      </div>}
      {receipt && 'transcript' in receipt && receipt.transcript &&
        <details><summary>บทพูด</summary>{receipt.transcript}</details>}
    </Card>
    {questions.map((q, i) => {
      const feedback = receipt?.feedback.find(f => f.position === q.position);
      const correct = feedback && ('correctChoice' in feedback
        ? [letters.indexOf(feedback.correctChoice)] : feedback.correctIndices);
      return <Card key={q.position}>
        <fieldset disabled={busy || failed || !!receipt}>
          <legend className="mb-4 text-lg font-bold">{q.position}. {q.prompt}</legend>
          {q.count > 1 && <Badge>เลือก {q.count} คำตอบ</Badge>}
          {q.options.map((option, index) => {
            const selected = answers[i].includes(index);
            return <label key={index} className={`mt-3 flex items-center gap-3 rounded-control border p-4 ${selected ? 'border-berry bg-blush' : 'border-line'}`}>
              <input type={q.count === 1 ? 'radio' : 'checkbox'} name={'q' + i} checked={selected}
                disabled={q.count > 1 && !selected && answers[i].length >= q.count}
                onChange={() => choose(i, index)} />
              {option}
            </label>;
          })}
        </fieldset>
        {feedback && <div className="mt-4">
          <Badge success={feedback.correct}>{feedback.correct ? 'ถูกต้อง' : 'เฉลย ' + correct?.map(n => q.options[n]).join(', ')}</Badge>
          <p className="mt-2">{feedback.explanation}</p>
        </div>}
      </Card>;
    })}
    {failed && <p role="alert">ยังยืนยันผลไม่ได้ ลองส่งคำตอบเดิมอีกครั้ง</p>}
    {receipt ? <Button onClick={back}>{'skill' in detail ? 'กลับแผนที่บทเรียน' : 'กลับห้องสอบ'}</Button> :
      <Button disabled={busy || !complete} onClick={submit}>
        {busy ? 'กำลังส่ง…' : failed ? 'ลองส่งอีกครั้ง' : complete ? 'ส่งคำตอบ' : 'ตอบให้ครบทุกข้อ'}
      </Button>}
  </>;
}
