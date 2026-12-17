# Backend · Unit 01

TEE ดูแลกติกาตรวจคำตอบ ความคืบหน้า และ EXP ผ่าน PostgreSQL RPC ใน [migrations](../database/supabase/migrations) ชุดเดียวกับที่ใช้สร้างฐานข้อมูล ไม่มีเซิร์ฟเวอร์แยกให้เปิด

- อ่าน [สัญญา RPC และวิธีทดสอบ](../docs/backend-handoff.md) และ [ประเภทข้อมูล](../api/learning.ts) ก่อนเปลี่ยนพารามิเตอร์
- รัน `npm test` จาก root เพื่อทดสอบกับ PGlite ในหน่วยความจำ
- ใช้ `backend/tests/backend-concurrency.mjs` เฉพาะกับ PostgreSQL สำหรับทดสอบตามคู่มือ
- รัน Supabase CLI จาก `database/` เพื่อให้พบ `supabase/migrations/` ห้ามลง migration ซ้ำในระบบที่ใช้แล้ว
