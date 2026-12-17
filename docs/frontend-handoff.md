# ส่งต่อ Frontend · VocabEng Unit 01

วันที่ 17 ธันวาคม 2026 · branch `feat/frontend` · สำหรับ TEE

## เปิดเดโม

จาก root ใช้ `npm ci` แล้ว `npm run dev` เปิด [หน้าแรก](http://localhost:3000/) แล้วกด “เข้าสู่ระบบตัวอย่าง” หรือไป [แผนที่](http://localhost:3000/#unit01) ได้เลย ไม่ต้องใช้คีย์หรือบัญชีจริง หน้า /playground สำหรับดูสถานะแผนที่แยกจากเดโม

1. เริ่ม Present simple เลือกคำตอบ 5 ข้อ ตรวจคำตอบ ดูเฉลย แล้วรีเฟรช ต้องเห็น 1/2 และบท Campus calls
2. เปิดทบทวนข้อผิด ลองทำบทเดิมอีกครั้ง ผลล่าสุดแทนครั้งก่อน EXP ตัวอย่างให้เฉพาะครั้งแรก
3. เล่น Campus calls ปรับความเร็วและเล่นซ้ำ ส่งครบ 5 ข้อแล้วจึงเห็น Transcript กลับแผนที่ต้องเห็น 2/2
4. เปิด Dashboard ตรวจผลล่าสุดแยกทักษะ เปิดรูปโปรไฟล์เพื่อล้างผลเดโม ข้อมูลอยู่ใน localStorage ของเบราว์เซอร์เดียวกัน ทุกคนที่ใช้โปรไฟล์นี้เห็นข้อมูลร่วมกัน
5. รากศัพท์ 3D เปิดเว็บเดิมแยกแท็บ ยังไม่ได้ตรวจปลายทางหรือย้ายเกม

## จุดเชื่อมระบบจริง

ใช้ [สัญญา API ของทีม](backend-handoff.md) และ [เกณฑ์ทดสอบ](testing.md) เป็นหลัก

| ตำแหน่งใน frontend/src | งานเชื่อมต่อ |
| --- | --- |
| app/page.tsx | แทนการเข้าเดโมผ่าน hash ด้วยสถานะ Auth เปิดฟอร์มและจัดการข้อผิดพลาด ออกจากระบบแล้วล้างสถานะผู้เรียน |
| features/learning/learning-map.tsx | ใช้ learning_overview สำหรับ lessons, nextLesson, completed, xp และ skills แทนข้อมูลในเครื่อง โหลดใหม่หลังส่งผลหรือเปลี่ยนบัญชี |
| features/learning/practice.tsx | ดึง get_lesson ตาม slug ใน catalog.ts ส่งตัวเลือกเรียงข้อจากดัชนี 0–3 เป็น a–d ผ่าน submit_lesson ใช้ request key เดิมเมื่อ retry ชุดเดิม |
| Player ใน practice.tsx | รับ signed URL จาก audioPath ขอใหม่เมื่อลิงก์หมดอายุ แสดงโหลดและลองใหม่ |
| Report ใน practice.tsx | รับ feedback และ transcript หลังส่งเท่านั้น ใช้ mistake_review สำหรับข้อผิดล่าสุดและ skills สำหรับ Dashboard |

ก่อนเปิดจริงแยก demo.ts และ public/campus-demo.wav ออกจาก build ผู้เรียน ไฟล์เดโมมีโจทย์ เฉลย บทพูด และการจำลองคะแนนที่อ่านได้ในเบราว์เซอร์ เสียงสังเคราะห์ Windows เป็นตัวอย่างแยกจากไฟล์เสียงส่วนตัวของทีม ห้ามนำผลในเครื่องไปให้รางวัลจริง

## ตรวจซ้ำ

เปิด dev server ที่พอร์ต 3000 และติดตั้ง Chrome แล้วใช้ `npx playwright test frontend/tests --workers=2` จาก root ตรวจ build ด้วย `npm run build` และชุดทดสอบเดิมด้วย `npm test` ก่อนส่งจริงให้ทดสอบมือถือจริง สองบัญชี การหมดอายุของ signed URL และส่งซ้ำผ่าน Supabase ตาม TC-01 ถึง TC-07
