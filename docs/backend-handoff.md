# Backend — Unit 01 (handoff ให้ Frontend)

[แผน 12 สัปดาห์](development-plan.md) · [งานทีม](team-backlog.md)

## โครงสร้างข้อมูลและสิทธิ์

```mermaid
erDiagram
  AUTH_USERS ||--o{ ATTEMPTS : submits
  AUTH_USERS ||--o{ PROGRESS : owns
  LESSONS ||--o{ QUESTIONS : contains
  LESSONS ||--o{ ATTEMPTS : receives
  LESSONS ||--o{ PROGRESS : tracks
```

| ตาราง (schema `learning_private`) | หน้าที่ |
|---|---|
| `lessons` | ชื่อ ทักษะ ลำดับ ตำแหน่งไฟล์เสียง และ Transcript |
| `questions` | ตัวเลือก A–D, คำตอบ, คำอธิบาย และลำดับในบท |
| `attempts` | คีย์คำขอไม่ซ้ำต่อคน, คำตอบ และผลตอบกลับเดิม |
| `progress` | การจบบทและ EXP รอบแรก หนึ่งแถวต่อผู้เรียนต่อบท |

เปิด RLS และไม่ให้ฝั่งเว็บเข้าถึง schema นี้โดยตรง ส่วนหน้าเว็บเรียกเฉพาะ RPC ที่ให้ role `authenticated` เรียกได้ ทุกการอ่านประวัติและการบันทึกผลยึดผู้ใช้จาก `auth.uid()` ไม่รับ user ID หรือคะแนนจากหน้าเว็บ ข้อมูลยังเป็นบทฝึกที่ทีมแต่ง ไม่ใช่ข้อสอบมหาวิทยาลัย

## เรียกจาก React/Supabase JS

ใช้ Supabase Auth และ publishable key ในเว็บ ไม่ใช้ secret หรือ service role key ใน Browser

| การเรียก `supabase.rpc(name, args)` | ผลตอบกลับ |
|---|---|
| `learning_overview`, ไม่ส่ง args | `{ completed, total, xp, nextLesson, lessons, skills }`; `nextLesson` เป็น `null` เมื่อจบครบ; `skills` แยกจำนวนข้อถูก/ทั้งหมดจาก **ครั้งล่าสุดของแต่ละบท** |
| `get_lesson`, `{ p_lesson: 'present-simple' }` หรือ `'campus-calls'` | `{ slug, title, skill, minutes, audioPath, questions }`; คำถามเรียงตาม `position`, `choices` เป็น array เรียง A–D; ไม่ส่งเฉลยหรือ Transcript |
| `submit_lesson`, `{ p_lesson, p_request_key, p_answers }` | `{ lesson, requestKey, score, total, xpAward, feedback, transcript }`; คำตอบเป็น array ของ `a`–`d` เรียงตามคำถาม ต้องส่งครบ |
| `mistake_review`, ไม่ส่ง args | array ของข้อที่ยังตอบผิดจากครั้งล่าสุดของแต่ละบท มี `lesson`, `skill`, `prompt`, `position`, `selectedChoice`, `correctChoice`, `correct`, `explanation` |

สร้าง `crypto.randomUUID()` หนึ่งครั้งต่อการส่งหนึ่งชุด เก็บ UUID กับคำตอบเดิมถ้าเครือข่ายขาดหรือกดซ้ำ ครั้งที่ลองฝึกใหม่ใช้ UUID ใหม่ คีย์เดิม+เนื้อหาเดิมจะคืนผลเดิม (รวม `xpAward` เดิม): ใช้ยอดจาก `learning_overview` ไม่บวกค่าจาก receipt เข้ายอดแสดงผลเอง คีย์เดิมแต่เปลี่ยนข้อมูลได้ `22023`; ไม่ได้เข้าสู่ระบบจะไม่ได้สิทธิ์เรียก RPC การเล่นซ้ำไม่เพิ่ม EXP: ครั้งแรกได้ +20 เมื่อจบ +5 ต่อข้อถูก และ +30 เมื่อถูกทั้งหมด ตามกติกา MVP ที่ล็อกการรับรางวัลต่อบท

## รันและส่งมอบ

```bash
npm ci --ignore-scripts
npm test
```

ชุดทดสอบ `npm test` ใช้ PostgreSQL ผ่าน PGlite และตั้ง `auth.uid()`/roles สำหรับทดสอบ SQL ในเครื่อง ไม่ใช่การทดสอบ JWT, PostgREST, Storage หรือเครือข่ายหลาย session บน Supabase

ทดสอบการส่งพร้อมกันเพิ่มเติมด้วย `VOCABENG_TEST_PGPORT=<port> node backend/tests/backend-concurrency.mjs` ใน Bash โดยใช้ PostgreSQL **cluster ทดสอบที่แยกจากข้อมูลจริง** บน `127.0.0.1` และ role ทดสอบ `vocabeng_test` ที่สร้างฐานข้อมูลและ roles ได้ สคริปต์สร้างฐานข้อมูลชื่อสุ่ม โหลด migration แล้วลบเฉพาะฐานข้อมูลนั้นเมื่อจบ ครอบคลุมทั้งส่ง UUID เดิมพร้อมกัน (ได้ receipt เดิม) และส่งคนละ UUID พร้อมกัน (ให้ EXP ครั้งเดียว)

เมื่อมี Supabase project สำหรับทดสอบ ให้นำ SQL ใน `database/supabase/migrations/` รันตามลำดับ **บนฐานข้อมูลทดสอบเปล่า** ตรวจ RPC ด้วยบัญชีทดสอบสองบัญชีผ่าน Supabase JS และกำหนด Auth สำหรับคนที่ได้รับเชิญ ตรวจการส่งคำขอพร้อมกันผ่าน Supabase ก่อนปล่อยจริง สำหรับ Listening ให้ทีมบันทึกเสียงตามบทสนทนาใน migration ด้วยสื่อที่มีสิทธิ์ใช้ จากนั้นอัปโหลด `campus-calls.wav` ไป bucket `lesson-audio` และตั้ง policy ให้บัญชีที่อนุญาตอ่านเท่านั้น (`audioPath` เป็นชื่อไฟล์ ไม่ใช่ URL) ทดสอบเล่นเสียงและขอ URL ของไฟล์ผ่านบัญชีจริงก่อนเดโม ส่วน Transcript ส่งจาก RPC หลังส่งคำตอบเท่านั้น

## สถานะฝั่ง Backend ตามรอบ

| สัปดาห์ | หลักฐานที่อยู่ใน branch นี้ | เงื่อนไขที่ยังไม่ผ่านการยืนยัน |
|---|---|---|
| 1–2 | ERD, schema, ข้อมูลแบบฝึกสองบท และข้อตกลงข้อมูลกับ Frontend | ทีมทวนข้อกำหนดรายวิชาและสื่อเสียง |
| 3–4 | SQL สำหรับ Grammar, สิทธิ์ และความคืบหน้า | เชื่อม Auth จริงและให้ Frontend กดเส้นทางจบจนถึงฐานข้อมูล |
| 5–6 | ตรวจ Listening, Transcript, Mistake Review และ EXP | อัปโหลดเสียงและทดสอบเครือข่ายขาด/ส่งพร้อมกันบน Supabase |
| 7–8 | ผลถูก/ทั้งหมดแยกทักษะใน RPC | Frontend แสดงผลและทดสอบว่าเกมเดิมไม่แก้ผลเรียน |
| 9–10 | SQL tests ในเครื่องและ workflow บน GitHub | ทดสอบบัญชีจริง, มือถือ, เบราว์เซอร์ และให้เพื่อนลอง |
| 11–12 | เกณฑ์ปล่อยรุ่นอยู่ในแผนหลัก | เก็บผลจริงและ sign-off ก่อน deploy; ยังไม่เปิดบริการในงานนี้ |

ไม่รวม Placement, Mock Exam, Streak, Shop หรือการย้ายเกมและ Canvas ใน branch หลังบ้านนี้
