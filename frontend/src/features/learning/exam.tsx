import { useDraft } from './learning-session';
﻿import { useEffect, useState } from 'react';
import { Button, ProgressBar } from '@/components/ui';
import { Player } from './practice';
import { Berry } from './berry';
import { questions } from './demo';
import { type Exam, type Go, type Model, type Update } from './workspace';

const sets = {
  placement: [
    [
      'She has lived here _____ 2022.',
      ['for', 'since', 'during', 'until'],
      1,
      'ใช้ since กับจุดเริ่มต้นของช่วงเวลา',
    ],
    questions[0][1],
    questions[1][0],
    questions[1][2],
  ],
  mock: [
    [
      'If it rains tomorrow, we _____ indoors.',
      ['stayed', 'will stay', 'would stay', 'staying'],
      1,
      'First conditional ใช้ will ตามด้วยกริยารูปพื้นฐาน',
    ],
    questions[0][3],
    questions[1][1],
    questions[1][4],
  ],
} satisfies Record<Exam, (typeof questions)[number]>;

export function Assessment({
  kind,
  model,
  update,
  go,
  practice,
}: {
  kind: Exam;
  model: Model;
  update: Update;
  go: Go;
  practice: (i: number) => void;
}) {
  const exam = sets[kind];
  const record = model.exams[kind];
  const first = Math.min(record?.answers.length ?? 0, exam.length - 1);
  const [{ step, selection }, pending, clear] = useDraft('assessment:' + kind,
    { step: first, selection: record?.answers[first] as number | undefined },
    d => !record?.submitted && Number.isInteger(d.step) && d.step >= 0 && d.step <= first &&
      (d.selection === undefined || (Number.isInteger(d.selection) && d.selection >= 0 &&
        d.selection < exam[d.step][1].length))
  );
  const [review, show] = useState(false);
  const [elapsed, tick] = useState(0);
  const mock = kind === 'mock';
  const finished = !!record?.submitted;
  useEffect(() => {
    if (!mock || finished) return;
    const timer = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [mock, finished]);

  function save(answers: number[], submitted: boolean) {
    update({
      bonus: mock && submitted && exam.filter((q, i) => answers[i] === q[2]).length >= 3 ? 200 : model.bonus,
      exams: { ...model.exams, [kind]: { answers, submitted } },
    });
  }

  if (finished) {
    const correct = exam.map((q, i) => Number(q[2] === record.answers[i]));
    const grammar = correct[0] + correct[1],
      listening = correct[2] + correct[3];
    const total = grammar + listening;
    return (
      <>
        <div className="grid items-center gap-8 sm:grid-cols-[2fr_1fr]">
          <div className="grid gap-6">
            <h2 className="text-3xl font-bold">{mock ? 'Exam Results' : 'Placement Results'}</h2>
            <p className="font-bold text-berry">
              {mock
                ? total >= 3
                  ? 'ผ่านเกณฑ์ตัวอย่าง 70%'
                  : 'ฝึกเพิ่มแล้วลองอีกครั้ง'
                : 'เริ่มจาก Campus life'}
            </p>
            <b className="text-5xl">{total} / 4</b>
            <ProgressBar label="Grammar" value={grammar} max={2} />
            <ProgressBar label="Listening" value={listening} max={2} />
          </div>
          <Berry look={mock && total >= 3 ? 2 : 0}
            action={mock ? total >= 3 ? 'Graduation' : 'Encourage' : 'Idle'} />
        </div>
        <p>ผลสาธิตเท่านั้น · ไม่ใช้รับรองระดับภาษา</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => show(!review)}>
            {review ? 'ซ่อนเฉลย' : 'ดูเฉลยข้อสอบ'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              save([], false);
              pending({ step: 0, selection: undefined });
              show(false);
              tick(0);
            }}
          >
            สอบอีกครั้ง
          </Button>
          {mock && total >= 3 ? (
            <Button onClick={() => go('level')}>ดูรางวัล</Button>
          ) : (
            <Button onClick={() => practice(grammar <= listening ? 0 : 1)}>
              เริ่มฝึก {grammar <= listening ? 'Grammar' : 'Listening'}
            </Button>
          )}
        </div>
        {review &&
          exam.map(([prompt, choices, answer, why], i) => (
            <div key={prompt} className="space-y-2 rounded-control bg-paper p-5">
              <b>{prompt}</b>
              <p>
                เลือก {choices[record.answers[i]]} · เฉลย {choices[answer]}
              </p>
              <p>{why}</p>
            </div>
          ))}
      </>
    );
  }
  const [prompt, choices] = exam[step];
  const listening = step >= 2;
  const last = step === exam.length - 1;
  return (
    <>
      <p className="text-muted">
        ชุดสาธิต · 4 ข้อ{' '}
        {mock && ' · เวลารอบนี้ ' + Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0')}
      </p>
      <ProgressBar label={listening ? 'Listening' : 'Grammar'} value={step + 1} max={exam.length} />
      <h2 aria-live="polite" className="my-4 text-2xl font-bold">
        {prompt}
      </h2>
      {listening && <Player />}
      <div role="group" aria-label="ตัวเลือกข้อสอบ" className="grid gap-3 sm:grid-cols-2">
        {choices.map((text, i) => (
          <button
            key={i}
            aria-pressed={selection === i}
            onClick={() => pending({ step, selection: i })}
            className="min-h-16 rounded-control border border-line p-3 font-bold aria-pressed:border-berry aria-pressed:bg-blush aria-pressed:text-berry-dark"
          >
            {'ABCD'[i]}　{text}
          </button>
        ))}
      </div>
      <div className="mt-auto flex flex-wrap justify-end gap-3">
        {step > 0 && (
          <Button
            variant="secondary"
            onClick={() => {
              pending({ step: step - 1, selection: record?.answers[step - 1] });
            }}
          >
            ข้อก่อนหน้า
          </Button>
        )}
        <Button
          disabled={selection === undefined}
          onClick={() => {
            if (selection === undefined) return;
            const answers = [...(record?.answers ?? [])];
            answers[step] = selection;
            save(answers, last);
            if (last) clear();
            else {
              pending({ step: step + 1, selection: answers[step + 1] });
            }
          }}
        >
          {last ? 'ส่งข้อสอบ' : 'ยืนยันคำตอบ'}
        </Button>
      </div>
    </>
  );
}
