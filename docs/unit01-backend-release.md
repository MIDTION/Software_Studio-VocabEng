# Unit 01 Backend • ชุดส่งเข้า dev ครั้งเดียว

งานใหม่ทั้งหมดอยู่ใน `feat/backend-unit01` แยกจากหน้าบ้าน ส่วนที่ merge ก่อนหน้า (สองบทเดิมกับ Storage) ไม่ย้อนประวัติ ไม่ merge ชุดใหม่นี้ทีละฟีเจอร์ และไม่อัปเดต Supabase dev โดยไม่ประสานกับหน้าบ้าน เพราะ `total` และบทแนะนำจะเปลี่ยนทันที

| ลำดับ | บท / slug | คลังข้อ | ไฟล์เสียง |
|---|---|---:|---|
| 1 | Present simple / `present-simple` | 5 | — |
| 2 | Campus calls / `campus-calls` | 5 | `campus-calls.wav` |
| 3 | Past simple / `past-simple` | 5 | — |
| 4 | Short talks / `short-talks` | 5 | `short-talks.wav` |

โจทย์และเสียงเป็นเนื้อหาฝึกตัวอย่าง ไม่ใช่ข้อสอบจริง `004` เพิ่มบทและโจทย์แบบ append จึงไม่เปลี่ยน ID, คำถาม หรือ receipt เดิม; `005` ปรับ policy ของ bucket ให้ผู้ล็อกอินอ่านได้เฉพาะไฟล์เสียงสองบท ฝั่งเว็บไม่ต้องใช้ admin key และควรแสดงผลตาม `learning_overview.total` กับ `nextLesson` ผู้ที่จบสองบทเดิมจะเห็น 2/4 และบทถัดไปเป็น Past simple

## เกณฑ์ก่อนรวม dev

- [ ] ทวนโจทย์ เฉลย เสียงและข้อความกับทีม รวมทั้งยืนยันว่า Frontend จะใช้แค็ตตาล็อกจาก RPC โดยไม่ hardcode จำนวนบท
- [ ] รัน `npm test`, `npm run typecheck`, `npm run build` และตรวจ CI ของ PR เดียวที่ตั้ง base เป็น `dev`
- [ ] ยืนยัน rollout พร้อมกัน ก่อนลง Supabase dev ให้วางไฟล์ `short-talks.wav` ใน private bucket และตรวจ migration history; ลงเฉพาะ `004` และ `005` ที่ยังไม่มี ห้ามรัน `001`–`003` ซ้ำ
- [ ] รัน `node backend/tests/hosted-smoke.mjs` กับ dev: 4 บท, 2 บัญชี, ความคืบหน้าแยกกัน, EXP ไม่เพิ่มซ้ำ, บทแนะนำถูกต้อง, และดาวน์โหลดเสียงผ่าน signed URL ได้ทั้งสองไฟล์
- [ ] เมื่อผลตรวจพร้อม ให้รวม **PR เดียวไป `dev`**; `main` ไม่อยู่ในงานนี้ ถ้าพบปัญหาให้หยุด rollout และเก็บหลักฐาน ไม่ลบประวัติผู้เรียนเพื่อย้อนรุ่น

[คู่มือ RPC / ตั้งค่า Hosted Smoke Test](backend-handoff.md) · [แผน 12 สัปดาห์ (ขอบเขต MVP เดิม)](development-plan.md)

Placement, Mock Exam, ระบบร้านค้าและรางวัลอื่น ๆ รวมถึง Unit อื่นที่ยังไม่มีบทเรียนกำหนด ไม่รวมในชุดนี้
