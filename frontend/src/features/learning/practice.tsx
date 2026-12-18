
import { useRef, useState } from 'react';
import { Badge, Button, Card, ProgressBar } from '@/components/ui';
import { catalog } from './catalog';
import { Berry } from './berry';
import { questions, score, transcript, type Results } from './demo';

export function Player() {
  const audio = useRef<HTMLAudioElement>(null);
  const [rate, setRate] = useState(1);
  const [state, setState] = useState('loading');
  return (
    <div className="my-6 flex flex-wrap items-center gap-3 rounded-control bg-paper p-3">
      <audio
        ref={audio}
        aria-label="Campus calls"
        controls
        preload="auto"
        src="/campus-demo.wav"
        className="min-w-0 basis-full grow sm:basis-60"
        onLoadStart={() => setState('loading')}
        onError={() => setState('error')}
        onCanPlay={() => setState('ready')}
        onRateChange={(e) => setRate(e.currentTarget.playbackRate)}
      />
      {state === 'error' ? (
        <>
          <p role="alert">โหลดเสียงไม่ได้</p>
          <Button onClick={() => audio.current?.load()}>ลองอีกครั้ง</Button>
        </>
      ) : (
        <>
          {state === 'loading' && <span role="status">กำลังโหลดเสียง…</span>}
          <Button
            variant="secondary"
            onClick={() => {
              const el = audio.current!;
              el.currentTime = 0;
              el.play().catch(() => setState('error'));
            }}
          >
            เล่นซ้ำ
          </Button>
          <select
            aria-label="ความเร็วเสียง"
            value={rate}
            className="min-h-11 font-bold text-berry-dark"
            onChange={(e) => {
              audio.current!.playbackRate = Number(e.target.value);
            }}
          >
            {[0.75, 1, 1.25, 1.5, 2].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </>
      )}
    </div>
  );
}

export function Practice({
  lesson,
  back,
  submit,
}: {
  lesson: number;
  back: () => void;
  submit: (answers: number[]) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const list = questions[lesson];
  const [step, setStep] = useState(0);
  const [answers, choose] = useState<number[]>([]);
  const [prompt, choices] = list[step];
  const last = step === list.length - 1;
  return (
    <main className="mx-auto w-[92%] max-w-[920px] py-9"
      onPlayingCapture={() => setPlaying(true)} onPauseCapture={() => setPlaying(false)}
      onEndedCapture={() => setPlaying(false)}>
      <ProgressBar
        label={catalog[lesson].skill + ' · ' + catalog[lesson].title}
        value={step + 1}
        max={list.length}
      />
      <Card className="mt-8 lg:p-12">
        <div className="flex items-center gap-5 font-bold text-muted sm:text-xl">
          <div className="w-24 shrink-0">
            <Berry look={lesson} action={!lesson ? 'Study' : playing ? 'Listening' : 'Idle'} />
          </div>
          {lesson ? 'ฟังบทสนทนาแล้วเลือกคำตอบ' : 'เลือกคำกริยาให้ตรงกับประธาน'}
        </div>
        <h1 aria-live="polite" className="my-8 text-2xl font-bold sm:text-3xl">
          <span className="sr-only">ข้อ {step + 1} </span>
          {prompt}
        </h1>
        {lesson === 1 && <Player />}
        <div className="grid gap-4 sm:grid-cols-2" role="group" aria-label="ตัวเลือก">
          {choices.map((choice, i) => (
            <button
              key={i}
              aria-pressed={answers[step] === i}
              className="flex min-h-16 items-center gap-6 rounded-control border border-line px-5 text-left text-lg hover:border-berry aria-pressed:border-berry aria-pressed:bg-blush"
              onClick={() => {
                const next = [...answers];
                next[step] = i;
                choose(next);
              }}
            >
              <b className="text-berry">{'ABCD'[i]}</b>
              {choice}
            </button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <Button variant="plain" onClick={() => (step ? setStep(step - 1) : back())}>
            {step ? 'ข้อก่อนหน้า' : 'กลับแผนที่'}
          </Button>
          <Button
            className="sm:w-56"
            disabled={answers[step] === undefined}
            onClick={() => (last ? submit(answers) : setStep(step + 1))}
          >
            {last ? 'ตรวจคำตอบ' : 'ข้อถัดไป'}
          </Button>
        </div>
      </Card>
    </main>
  );
}

export function Report({
  results,
  lesson,
  start,
  back,
}: {
  results: Results;
  lesson: number | null;
  start: (i: number) => void;
  back: () => void;
}) {
  const mistakes = lesson === null;
  const [active, select] = useState(0);
  const rows = results.flatMap((attempt, i) => {
    if (!attempt || (lesson !== null && i !== lesson)) return [];
    return questions[i].flatMap(([prompt, choices, answer, reason], j) => {
      const selected = attempt.answers[j];
      const correct = selected === answer;
      if (mistakes && correct) return [];
      return (
        <div key={prompt} className="rounded-control bg-paper p-5">
          <Badge success={correct}>
            {catalog[i].skill} · ข้อ {j + 1} · {correct ? 'ถูกต้อง' : 'ลองทบทวน'}
          </Badge>
          <h2 className="my-4 text-xl font-bold">{prompt}</h2>
          <p>คำตอบของคุณ · {choices[selected]}</p>
          {!correct && <p className="font-bold text-success">เฉลย · {choices[answer]}</p>}
          <p className="mt-2 text-muted">{reason}</p>
        </div>
      );
    });
  });
  return (
    <>
      {lesson !== null ? (
        <>
          <h2 className="text-2xl font-bold">
            {catalog[lesson].title} · {score(lesson, results[lesson]!.answers)} / 5
          </h2>
          <div className="flex flex-wrap gap-2" aria-label="เลือกข้อเพื่อดูเฉลย">
            {rows.map((row, i) => (
              <Button
                key={row.key}
                aria-label={'เฉลยข้อ ' + (i + 1)}
                aria-pressed={active === i}
                className="px-3"
                variant={active === i ? 'primary' : 'secondary'}
                onClick={() => select(i)}
              >
                {i + 1}
              </Button>
            ))}
          </div>
          <div className="grid items-center gap-6 sm:grid-cols-[1fr_160px]">
            <div aria-live="polite">{rows[active]}</div>
            <div className="w-24 sm:w-full">
              <Berry replay={active} look={lesson} action={results[lesson]!.answers[active] === questions[lesson][active][2] ? 'HappyJump' : 'Encourage'} />
            </div>
          </div>
        </>
      ) : rows.length ? (
        rows
      ) : (
        <Card>ยังไม่มีข้อผิดให้ทบทวน</Card>
      )}
      {lesson === 1 && (
        <section>
          <h2 className="text-xl font-bold">บทสนทนา</h2>
          <Player />
          <p className="whitespace-pre-line leading-8">{transcript}</p>
        </section>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="secondary" onClick={back}>
          กลับแผนที่
        </Button>
        {lesson !== null && <Button onClick={() => start(lesson)}>ฝึกอีกครั้ง</Button>}
        {mistakes &&
          catalog.map(
            (item, i) =>
              results[i] &&
              score(i, results[i]!.answers) < 5 && (
                <Button key={i} onClick={() => start(i)}>
                  ทบทวน {item.skill}
                </Button>
              ),
          )}
      </div>
    </>
  );
}
