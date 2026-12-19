'use client';

import { Badge, Card } from '@/components/ui';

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
  ['mustn\'t', 'ห้ามเด็ดขาด', 'You mustn\'t take photos here.'],
  ['don\'t have to', 'ไม่จำเป็น', 'You don\'t have to bring a dictionary.'],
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
  ['She don\'t know.', 'She doesn\'t know.', 'ประธานเอกพจน์ใช้ doesn\'t'],
  ['I didn\'t went.', 'I didn\'t go.', 'หลัง did ใช้ V1'],
  ['I\'m boring. (เบื่อ)', 'I\'m bored.', '-ed = รู้สึก, -ing = ชวนให้รู้สึก'],
  ['Can you borrow me a pen?', 'Can you lend me a pen?', 'lend ให้ยืม, borrow ขอยืม'],
  ['I have 22 years old.', 'I am 22 years old.', 'บอกอายุใช้ verb to be'],
  ['Discuss about the plan', 'Discuss the plan', 'discuss ไม่ต้องมี about'],
  ['informations / advices', 'information / advice', 'คำนามนับไม่ได้ไม่เติม s'],
  ['Open the light', 'Turn on the light', 'เครื่องใช้ไฟฟ้าใช้ turn on / off'],
] as const;

function Table({ headers, rows }: { headers: readonly string[]; rows: ReadonlyArray<readonly string[]> }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            {headers.map(h => (
              <th key={h} className="px-3 py-2 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row[0]} className="border-b border-line/70 last:border-b-0">
              {row.map((cell, idx) => (
                <td key={`${row[0]}-${idx}`} className="px-3 py-2.5 align-top">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StudyGuide() {
  return (
    <div className="grid gap-5">
      <Card>
        <Badge>สรุปอ่านเร็ว · ไม่หักคะแนน</Badge>
        <h2 className="mt-3 text-xl font-bold">8 Tense ที่ใช้จริง</h2>
        <p className="mb-3 mt-1 text-sm text-muted">
          จำคู่สำคัญ: <b>for</b> + ระยะเวลา (for two years) · <b>since</b> + จุดเริ่ม (since 2024) · มี yesterday / ago / last ใช้ Past Simple
        </p>
        <Table headers={['Tense', 'โครงสร้าง', 'ใช้เมื่อ', 'ตัวอย่าง']} rows={tenses} />
        <p className="mt-3 text-sm text-muted">
          กริยาไม่ปกติที่พบบ่อย: go–went–gone · see–saw–seen · take–took–taken · write–wrote–written · begin–began–begun · choose–chose–chosen
        </p>
      </Card>

      <Card>
        <h2 className="mb-2 text-xl font-bold">Modals และ Conditionals (0–3)</h2>
        <p className="mb-3 text-sm text-muted">หลัง modal (can, must, should, might) ใช้ V1 เปล่าเสมอ ไม่ใส่ to และไม่เติม -s</p>
        <Table headers={['Modal', 'ความหมาย', 'ตัวอย่าง']} rows={modals} />
        <h3 className="mb-2 mt-5 font-bold">If-clause 4 แบบ</h3>
        <Table headers={['แบบ', 'โครงสร้าง', 'ตัวอย่าง']} rows={conditionals} />
      </Card>

      <Card>
        <h2 className="mb-3 text-xl font-bold">10 จุดที่คนไทยพลาดบ่อย</h2>
        <Table headers={['มักพูด/เขียนผิด', 'ที่ถูก', 'เหตุผลสั้น ๆ']} rows={commonErrors} />
      </Card>

      <Card>
        <h2 className="mb-2 text-xl font-bold">Writing &amp; Email Quick Frame</h2>
        <p className="mb-3 text-sm text-muted">
          คำเชื่อมที่ใช้บ่อย: <b>however</b> (แต่), <b>therefore</b> (ดังนั้น), <b>in addition</b> (นอกจากนี้), <b>for example</b> (เช่น), <b>although</b> (แม้ว่า)
        </p>
        <pre className="overflow-x-auto rounded-lg border border-line bg-neutral-50 p-4 text-sm leading-6">
{`Subject: Request to reschedule our study meeting

Hi Sam,
I'm sorry, but I can't make it on Tuesday afternoon.
Could we meet on Thursday at 10 a.m. instead?
Please let me know if that works for you.

Best regards,
Nat`}
        </pre>
      </Card>
    </div>
  );
}
