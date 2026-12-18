# แผน Frontend ของ MIDTION

## จุดทำต่อ ณ 18 ธันวาคม 2026

### รอบ 3D บน dev · [แผนและรายการค้าง](../make3D.md)

- [x] เริ่มจาก dev และ main ที่ b19787f เท่ากัน เพิ่ม Berry GLB 7 คลิป ลูกโลกหมุนสองแกน และเอฟเฟกต์เกาะ รอ MIDTION สั่งก่อน merge เข้า main
- [x] Build ผ่านด้วย npm run build รวม TypeScript ตรวจ GLB พบคลิปครบ 7 และอุปกรณ์ครบ 3
- [x] หน้าเว็บเดโม Chrome ผ่าน 12/12 ด้วย Playwright config frontend/playwright.config.mjs และ --grep-invert "authenticated learning" ตรวจแผนที่ 320/768/1280 แบบฝึกและเครื่องมือ 320/1280 ท่าตอบถูกผิด โหลด GLB จริง สลับ SVG เมื่อไฟล์โหลดไม่ได้ ลากลูกโลกและ Reset
- [x] หน้าเว็บล็อกอินผ่าน live.spec.ts 1/1 โดย build และทดสอบแยกด้วย endpoint จำลอง https://phase-one.supabase.test จากนั้น build ค่าเดิมกลับแล้ว
- [x] Backend และโครงสร้างรวม npm test ผ่าน 24/24 ในเครื่อง ยังไม่ได้ตรวจ Backend บน Supabase จริง
- [ ] ต่อบน dev ตรวจข้อมูลวันเรียนสำหรับ Lonely, อุปกรณ์และชุดข้ามบัญชี, ซูมสองนิ้วและประสิทธิภาพมือถือจริง ยังไม่ได้ตรวจเว็บ Deploy หรือไฟล์ Blender ทีม

### เริ่มครั้งถัดไปที่ Phase 2 — เตรียม Supabase dev

โค้ด Phase 1 จาก commit `c13081f` อยู่ใน dev แล้ว ยังไม่ได้ยืนยันการใช้งานกับ Supabase จริง

- [ ] สร้าง `frontend/.env.local` ตาม `frontend/.env.example` ใส่ `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ของ dev ห้ามใช้ service role key ฝั่งเว็บ
- [ ] ประสานทีม Backend ตรวจประวัติ migrations 004–007 และไฟล์เสียงทั้งสองใน private bucket `lesson-audio` ก่อนอัปเดตเฉพาะส่วนที่ขาด
- [ ] ฝั่ง Backend ตรวจ Auth, RLS และรัน hosted smoke test ตาม [คู่มือ Backend](backend-handoff.md)
- [ ] ฝั่งเว็บเริ่ม `npm run dev` ใหม่ ทดสอบสองบัญชี ตรวจเสียง คะแนน EXP หลังรีเฟรช และการแยกข้อมูล บันทึกผลแยกจาก Backend

### ผล Phase 1 · feat/frontend-backend-integration

- [x] แยกบัญชี Supabase ออกจากเดโม ใช้ Auth, แผนที่จาก learning_overview, บทเรียนและเสียงจาก Storage, ส่งคำตอบด้วย request key เดิมเมื่อ retry, แสดงผลและทบทวนข้อผิดพลาด
- [x] เชื่อมคลังรากศัพท์ บันทึกคำ ทบทวนคำ Advanced Exam และประวัติสอบในโหมดบัญชีจริง หน้าชุมชนและ placement ยังเป็นเดโม
- [x] Backend และชุดทดสอบโครงสร้าง/เดโมในเครื่องผ่าน npm test 22/22 ส่วน Frontend ผ่าน npm run typecheck และ npm run build
- [x] Playwright Chrome 12/12 ผ่าน เดโม 11 และ live.spec.ts 1 ด้วย Auth/RPC/Storage จำลอง ตรวจ login, โหลด WAV, retry ด้วย payload เดิม, EXP หลังรีเฟรช, รายการข้อผิดพลาดว่าง, บันทึกคำ, ข้อสอบหลายคำตอบและ logout ยังไม่ยืนยันกับ Supabase จริง

วิธีทดสอบเว็บด้วย API จำลองใน PowerShell ให้รันจาก root ใน shell แยก แล้วปิด shell และ build ใหม่ด้วยค่าของสภาพแวดล้อมที่ต้องการก่อนใช้งานจริง

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL='https://phase-one.supabase.test'
$env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='sb_publishable_test'
npm.cmd run build
node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs
```

### บันทึกการ merge ก่อนเริ่ม Phase 1

- [x] รวม Backend ถึง `2d0a431` และ RPC client เข้า dev แล้ว ชุดทดสอบรวม Backend, โครงสร้างและเดโมผ่าน 22/22 ด้วย `npm test` และ `npm run typecheck` ผ่าน
- [ ] ตรวจการเรียก RPC จากหน้าเว็บด้วยสองบัญชีหลังยืนยัน migrations บน Supabase รอบนี้ยังไม่ได้ตรวจผ่านหน้าเว็บหรือทดสอบระบบ hosted

## บันทึก 17 ธันวาคม 2026

รวม `feat/frontend` ถึง `6f5b799` เข้า `dev` แบบ fast-forward แล้ว ตรวจบน dev ผ่าน production build, npm test 13/13 และ Playwright 11/11 ขั้นต่อไป TEE รับงานจาก dev ตาม [คู่มือส่งต่อ](frontend-handoff.md) ผลทดสอบหน้าเว็บใช้ข้อมูลจำลอง

MIDTION ทำเฉพาะ Frontend ตาม Figma ใช้ข้อมูลจำลอง งาน Supabase, Auth, RLS และการคำนวณคะแนนอยู่กับ TEE เดโม Frontend ครบ 23 เฟรมพร้อมส่งต่อ ดู [คู่มือสำหรับ TEE](frontend-handoff.md) ขั้นต่อไปตรวจ preview กับทีมและทดสอบมือถือจริง หลังเชื่อมระบบให้ตรวจผลสองบัญชีอีกครั้ง

เปิด [สารบัญภาพ Desktop ใน branch นี้](../design/exit-exam-desktop/README.md) ก่อนเข้า Figma มี PNG ต้นฉบับ 1× ครบ 23 เฟรม ตรวจว่าเปิดได้และขนาด 1280 × 880 ทุกภาพแล้ว ดู [00 / Login](../design/exit-exam-desktop/00-login.png) ภาพเป็นแบบอ้างอิง ไม่มีเลเยอร์หรือการโต้ตอบของ prototype

ต้นแบบข้อ 2.3 บน `feat/frontend` ใช้ [Exit Exam • Desktop → 00 / Login](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=2-2) ตรวจผ่าน Edge เมื่อ 17 ธันวาคม 2026 แม้โควตา MCP เต็ม เฟรม 1280 × 880 พื้น #FFF8FA แถบโลโก้ด้านบน ซ้ายเป็น Berry กับข้อความ “วันละนิด พิชิต Exit Exam” ขวาเป็นแบบฟอร์มอีเมลและรหัสผ่าน มีลืมรหัสผ่าน เข้าสู่ระบบ สมัครสมาชิก และผู้เรียนใหม่ · วัดระดับก่อนเรียน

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
- [x] 2.3 หน้า Login ตัวอย่าง ไม่รับข้อมูลบัญชีจริง
- [x] 2.4 เปิด Learning Map ด้วยข้อมูลตัวอย่างและกลับหน้า Login
- [x] 2.5 เดโม ทำ Present simple → ส่งคำตอบ → ดูเฉลย รีเฟรชแล้วเห็น 1/2 และ Campus calls
- [x] 2.6 เดโม ทำ Campus calls เล่นซ้ำ ปรับความเร็ว ลองใหม่เมื่อโหลดไม่ได้ เปิด Transcript หลังส่ง
- [x] 2.7 จำลอง Mistake Review, Progress และ EXP เปิดใหม่เห็น 2/2 ส่งซ้ำแล้ว EXP ไม่เพิ่ม

ผลตรวจ 17 ธันวาคม 2026 · production build ผ่าน npm test 13/13 และ Playwright Chrome 11/11 รวมเรียนสองบทที่ 320 และ 1280 px ลองใหม่เมื่อเสียงโหลดไม่ได้ ตรวจคะแนนแยกทักษะและล้างข้อมูล ยังไม่ได้ทดสอบอุปกรณ์จริงหรือบัญชีจริง

## Phase 3 · Explore & Play (B09)

- [x] ทำลูกโลกและ Mind Map ใหม่จากข้อมูลตัวอย่าง พร้อมค้นหาและเชื่อม Flashcards ไม่ได้นำซอร์สเกมเดิมมาใช้
- [x] เปิดเว็บเดิมแยกแท็บจากเมนูรากศัพท์ 3D ตามทางเลือก B09
- [ ] ทดลองเกมเดิมหนึ่งเกมและตรวจว่ากลับมาเรียนต่อได้โดยผลเรียนไม่เปลี่ยน

## Phase 4 · การวัดผลและ Dashboard (B10–B12)

- [x] Dashboard, Placement, Mock, หน้าผลคะแนน และ Mock Listening ในโหมดสาธิต
- [x] Flashcards สองด้าน Profile, Shop, Closet, Leaderboard, Daily Quests, Level Up และ Freeze ใช้ข้อมูลตัวอย่างในเครื่อง
- [ ] ยืนยันรูปแบบและสิทธิ์เนื้อหาข้อสอบกับมหาวิทยาลัยก่อนใช้จริง ทดสอบ TC-07 เมื่อเชื่อมระบบ
- [ ] ร่วมกับ TEE ทดสอบตาม [แผนทดสอบ](testing.md) เก็บหลักฐาน แก้บั๊ก ทดสอบซ้ำ ทำรายงานและตัดสินใจเปิดใช้ร่วมกัน
