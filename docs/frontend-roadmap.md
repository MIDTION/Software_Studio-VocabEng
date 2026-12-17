# แผน Frontend ของ MIDTION

## จุดทำต่อ ณ 17 ธันวาคม 2026

ล่าสุด 2.3–2.4 เขียนโค้ดแล้ว รอทดสอบกับ Supabase dev สองบัญชี ตั้งค่า frontend/.env.local ตาม .env.example แล้วรีสตาร์ต Next.js ทดสอบสมัคร ยืนยันอีเมล รีเซ็ตรหัสผ่าน สลับบัญชี และ progress 0/1/2 บท ระหว่างรอทำ 2.5 ต่อได้ หน้า / เป็น Login และ /playground เป็นแผนที่จำลอง

Production build ผ่าน npm test 13 รายการและ Playwright 7 รายการผ่าน ใช้ API จำลองสำหรับการสลับบัญชี โดย build ด้วย NEXT_PUBLIC_SUPABASE_URL=https://offline-test.supabase.invalid และ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=mock-publishable-key แล้วตั้ง LOGIN_URL เป็น URL หน้าแรกของ build ทดสอบเท่านั้น

เปิด [สารบัญภาพ Desktop ใน branch นี้](../design/exit-exam-desktop/README.md) ก่อนเข้า Figma มี PNG ต้นฉบับ 1× ครบ 23 เฟรม ตรวจว่าเปิดได้และขนาด 1280 × 880 ทุกภาพแล้ว เริ่มข้อ 2.3 จาก [00 / Login](../design/exit-exam-desktop/00-login.png) ภาพเป็นแบบอ้างอิง ไม่มีเลเยอร์หรือการโต้ตอบของ prototype

ทำต่อข้อ 2.3 บน `feat/frontend` ใช้ [Exit Exam • Desktop → 00 / Login](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=2-2) ตรวจผ่าน Edge เมื่อ 17 ธันวาคม 2026 แม้โควตา MCP เต็ม เฟรม 1280 × 880 พื้น #FFF8FA แถบโลโก้ด้านบน ซ้ายเป็น Berry กับข้อความ “วันละนิด พิชิต Exit Exam” ขวาเป็นแบบฟอร์มอีเมลและรหัสผ่าน มีลืมรหัสผ่าน เข้าสู่ระบบ สมัครสมาชิก และผู้เรียนใหม่ · วัดระดับก่อนเรียน

[Berry Island • Design Review](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=44-2) มี 6 เฟรมสำหรับแผนที่ New/Returning แบบฝึกสองบท และเฉลย Grammar/Transcript ยังไม่ได้เทียบกับเว็บจริงหรือรีวิว preview กับทีม

หลัง merge ที่ `9e3efeb` production build รวม TypeScript ผ่าน, npm test ผ่าน 13 รายการ และ Playwright บน Chrome กับ production build ในเครื่องผ่าน 5 รายการ รวมการตรวจแผนที่ที่ความกว้าง 320, 768 และ 1280 px แผนที่ยังใช้ข้อมูลจำลอง ยังไม่ได้ยืนยันการเรียนผ่านเว็บด้วยบัญชีจริง

ใช้ 4 Phase ตาม [แผน Berry Island](berry-island-plan.md) เลขย่อยด้านล่างใช้ติดตามงาน Frontend เทียบกับ [backlog ทีม](team-backlog.md) และ [แผน 6 Sprint](development-plan.md) งาน Backend เป็นของ TEE

## Phase 1 · Design Review (B01–B04)

- [x] มีต้นแบบ Berry Island และลิงก์ [Figma สำหรับรีวิว](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=44-2)
- [ ] ยืนยันขอบเขต Unit 01 กับทีม ให้เพื่อนลองทั้งสองเส้นทางโดยไม่บอกปุ่ม บันทึกว่าจบอะไร จะกดอะไร และฝึกทักษะใด
- [ ] ตรวจและเติมสถานะจบ Unit, เสียงกำลังโหลดหรือโหลดไม่ได้, ไม่มีข้อผิดให้ทบทวน และเข้าใช้งานไม่สำเร็จ

## Phase 2 · Learning MVP (B04–B08)

- [x] ตั้ง Next.js, TypeScript, Tailwind และทำ UI Components, Playground กับ Learning Map ตัวอย่าง
- [x] 2.1 ตรวจ diff และ production build เก็บงาน Frontend ที่ `fc01e30`
- [ ] 2.1 ตรวจ preview กับทีมและเทียบกับเฟรม Figma จริง
- [x] 2.2 รวม origin/dev ที่ `008e296` ตรวจ migration เสียงและ [เอกสารส่งมอบ](backend-handoff.md) แล้ว
- [x] 2.3 เชื่อม Login และ Logout ด้วย Supabase ทดสอบสลับบัญชีด้วย API จำลอง
- [x] 2.4 เชื่อม Learning Map กับ learning_overview ให้แนะนำบทตาม nextLesson
- [ ] 2.3–2.4 ยืนยันผลบน Supabase dev ตามรายการด้านบน
- [ ] 2.5 ทำ Present simple → ส่งคำตอบ → ดูเฉลย รีเฟรชแล้วเห็น 1/2 และ Campus calls
- [ ] 2.6 ทำ Campus calls เล่นซ้ำ ปรับความเร็ว ลองใหม่เมื่อโหลดไม่ได้ เปิด Transcript หลังส่ง ทดสอบบนมือถือจริง
- [ ] 2.7 เชื่อม Mistake Review, Progress และ EXP เปิดใหม่เห็น 2/2 ส่งซ้ำแล้ว EXP ไม่เพิ่ม

## Phase 3 · Explore & Play (B09)

- [ ] ตรวจซอร์สและสิทธิ์ใช้ซ้ำของ Globe 3D, Mind Map และเกมเดิม เลือกปรับใช้หรือลิงก์ออก
- [ ] ทดลองเกมเดิมหนึ่งเกมและตรวจว่ากลับมาเรียนต่อได้โดยผลเรียนไม่เปลี่ยน

## Phase 4 · การวัดผลและ Dashboard (B10–B12)

- [ ] แสดงผลล่าสุดแยก Grammar และ Listening ทดสอบตาม TC-07 ยืนยันรูปแบบข้อสอบกับมหาวิทยาลัยก่อนทำ Placement หรือ Mock
- [ ] ร่วมกับ TEE ทดสอบตาม [แผนทดสอบ](testing.md) เก็บหลักฐาน แก้บั๊ก ทดสอบซ้ำ ทำรายงานและตัดสินใจเปิดใช้ร่วมกัน
