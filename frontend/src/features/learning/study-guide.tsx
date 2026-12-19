'use client';

import { useState } from 'react';
import { Badge, Button, Card } from '@/components/ui';

type GuideSection = 'all' | 'tenses' | 'modals' | 'errors' | 'writing';

const tenses = [
  ['Present simple', 'V1 / V-s', 'ความจริง กิจวัตร', 'The club meets every Friday.'],
  ['Present continuous', 'am/is/are + V-ing', 'กำลังทำ / แผนที่นัดแล้ว', 'I am studying in the library.'],
  ['Present perfect', 'have/has + V3', 'ประสบการณ์ / ผลเชื่อมถึงตอนนี้', 'I have finished the lab report.'],
  ['Present perfect continuous', 'have/has been + V-ing', 'ทำต่อเนื่องมาถึงตอนนี้', 'I have been reading for an hour.'],
  ['Past simple', 'V2', 'จบแล้ว ระบุเวลาอดีต', 'Our team won second place last term.'],
  ['Past continuous', 'was/were + V-ing', 'กำลังเกิดตอนมีอีกเหตุแทรก', 'She was typing when the power went out.'],
  ['Past perfect', 'had + V3', 'เกิดก่อนอีกเหตุในอดีต', 'The quiz had started before we arrived.'],
  ['Future', 'will / be going to + V1', 'ตัดสินใจตอนพูด / ตั้งใจไว้แล้ว', 'I will help. / I am going to apply.'],
] as const;

const modals = [
  ['can / could', 'ทำได้ / ขออย่างสุภาพ', 'Could you repeat that, please?'],
  ['must / have to', 'จำเป็นต้องทำ', 'You have to submit before 5 p.m.'],
  ["mustn't", 'ห้ามเด็ดขาด', "You mustn't take photos here."],
  ["don't have to", 'ไม่จำเป็น', "You don't have to bring a dictionary."],
  ['should', 'แนะนำ', 'You should take a short break.'],
  ['might / may', 'อาจจะ (ไม่แน่ใจ)', 'It might rain this evening.'],
] as const;

const conditionals = [
  ['Zero (จริงเสมอ)', 'If + present, present', 'If you heat ice, it melts.'],
  ['First (เป็นไปได้)', 'If + present, will + V1', 'If it rains, we will hold it indoors.'],
  ['Second (สมมติปัจจุบัน)', 'If + past, would + V1', 'If I had time, I would join the club.'],
  ['Third (สมมติอดีต)', 'If + past perfect, would have + V3', 'If I had known, I would have called.'],
] as const;

const commonErrors = [
  ['I very like it.', 'I like it very much.', 'very ไม่ขยายกริยาตรง ๆ'],
  ['I am agree.', 'I agree.', 'agree เป็นกริยาแท้'],
  ["She don't know.", "She doesn't know.", "ประธานเอกพจน์ใช้ doesn't"],
  ["I didn't went.", "I didn't go.", 'หลัง did ใช้ V1'],
  ["I'm boring. (เบื่อ)", "I'm bored.", '-ed = รู้สึก, -ing = ชวนให้รู้สึก'],
  ['Can you borrow me a pen?', 'Can you lend me a pen?', 'lend ให้ยืม, borrow ขอยืม'],
  ['I have 22 years old.', 'I am 22 years old.', 'บอกอายุใช้ verb to be'],
  ['Discuss about the plan', 'Discuss the plan', 'discuss ไม่ต้องมี about'],
  ['informations / advices', 'information / advice', 'คำนามนับไม่ได้ไม่เติม s'],
  ['Open the light', 'Turn on the light', 'เครื่องใช้ไฟฟ้าใช้ turn on / off'],
] as const;

const emailSample = `Subject: Request to reschedule our study meeting

Hi Sam,
I'm sorry, but I can't make it on Tuesday afternoon.
Could we meet on Thursday at 10 a.m. instead?
Please let me know if that works for you.

Best regards,
Nat`;

const tabs: { id: GuideSection; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'tenses', label: '8 Tense' },
  { id: 'modals', label: 'Modals & If' },
  { id: 'errors', label: '10 จุดพลาดบ่อย' },
  { id: 'writing', label: 'อีเมล & คำเชื่อม' },
];

export function StudyGuide() {
  const [section, setSection] = useState<GuideSection>('all');
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailSample);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-line bg-white p-3 sm:p-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="หมวดคู่มือไวยากรณ์">
          {tabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={section === tab.id}
              onClick={() => setSection(tab.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold transition ${
                section === tab.id
                  ? 'border-berry bg-berry text-white'
                  : 'border-line bg-white text-ink hover:border-berry hover:text-berry-dark'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Badge>สรุปอ่านเร็ว · ไม่หักคะแนน</Badge>
      </div>

      {(section === 'all' || section === 'tenses') && (
        <Card className="grid gap-4">
          <div>
            <h2 className="text-xl font-bold">8 Tense ที่ใช้จริง</h2>
            <p className="mt-1 text-sm text-muted">
              จำคู่สำคัญ: <b>for</b> + ระยะเวลา (for two years) · <b>since</b> + จุดเริ่ม (since 2024) · มี yesterday / ago / last ใช้ Past Simple
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {tenses.map(([name, formula, usage, example]) => (
              <div key={name} className="grid gap-1.5 rounded-2xl border border-line bg-paper/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b className="text-ink">{name}</b>
                  <code className="rounded-lg bg-blush px-2.5 py-0.5 text-xs font-bold text-berry-dark">
                    {formula}
                  </code>
                </div>
                <p className="text-xs font-semibold text-muted">{usage}</p>
                <p className="text-sm italic text-ink/90">{example}</p>
              </div>
            ))}
          </div>
          <p className="rounded-xl bg-blush/50 px-4 py-2.5 text-xs text-berry-dark">
            <b>กริยาไม่ปกติที่พบบ่อย:</b> go–went–gone · see–saw–seen · take–took–taken · write–wrote–written · begin–began–begun · choose–chose–chosen
          </p>
        </Card>
      )}

      {(section === 'all' || section === 'modals') && (
        <Card className="grid gap-5">
          <div>
            <h2 className="text-xl font-bold">Modals และ Conditionals (0–3)</h2>
            <p className="mt-1 text-sm text-muted">หลัง modal (can, must, should, might) ใช้ V1 เปล่าเสมอ ไม่ใส่ to และไม่เติม -s</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {modals.map(([modal, meaning, example]) => (
              <div key={modal} className="grid gap-1 rounded-2xl border border-line bg-white p-4">
                <code className="w-fit rounded-lg bg-blush px-2.5 py-0.5 text-sm font-bold text-berry-dark">
                  {modal}
                </code>
                <p className="mt-1 text-xs font-semibold text-muted">{meaning}</p>
                <p className="text-sm italic text-ink">{example}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 border-t border-line pt-4">
            <h3 className="font-bold text-ink">If-clause 4 แบบ</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {conditionals.map(([label, structure, example]) => (
                <div key={label} className="grid gap-1.5 rounded-2xl border border-line bg-paper/60 p-4">
                  <b className="text-sm text-ink">{label}</b>
                  <code className="w-fit rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-berry-dark border border-line">
                    {structure}
                  </code>
                  <p className="text-sm italic text-muted">{example}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {(section === 'all' || section === 'errors') && (
        <Card className="grid gap-4">
          <h2 className="text-xl font-bold">10 จุดที่คนไทยพลาดบ่อย</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {commonErrors.map(([wrong, right, reason], idx) => (
              <div key={wrong} className="grid gap-2 rounded-2xl border border-line bg-white p-4">
                <div className="grid gap-1.5 text-sm sm:grid-cols-2">
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-rose-900">
                    <span className="mr-1 font-bold text-rose-600">✗</span>
                    <span className="line-through decoration-rose-400">{wrong}</span>
                  </div>
                  <div className="rounded-xl bg-emerald-50 px-3 py-2 font-semibold text-emerald-900">
                    <span className="mr-1 font-bold text-emerald-600">✓</span>
                    {right}
                  </div>
                </div>
                <p className="text-xs text-muted">
                  <b>#{idx + 1}</b> {reason}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(section === 'all' || section === 'writing') && (
        <Card className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Writing &amp; Email Quick Frame</h2>
              <p className="mt-1 text-sm text-muted">
                คำเชื่อมที่ใช้บ่อย: <b>however</b> (แต่), <b>therefore</b> (ดังนั้น), <b>in addition</b> (นอกจากนี้), <b>for example</b> (เช่น), <b>although</b> (แม้ว่า)
              </p>
            </div>
            <Button variant="secondary" className="min-h-10 px-4 py-2 text-sm" onClick={copyEmail}>
              {copied ? 'คัดลอกแล้ว ✓' : 'คัดลอกตัวอย่างอีเมล'}
            </Button>
          </div>
          <pre className="overflow-x-auto rounded-2xl border border-line bg-paper p-5 text-sm leading-7 text-ink">
            {emailSample}
          </pre>
        </Card>
      )}
    </div>
  );
}
