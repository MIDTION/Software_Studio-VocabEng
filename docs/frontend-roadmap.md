# แผน Frontend ของ MIDTION

## จุดทำต่อ ณ 19 ธันวาคม 2026

### Root Word Universe V2 · [เปิดตารางแผนทั้ง 7 Phase](root-word-universe-v2.md)

| สถานะ | รายละเอียด |
|---|---|
| 19 ธ.ค. 2026 | พักงานบน `dev` ยังไม่เริ่ม Phase 5 รอให้จบ Phase 7 ก่อนรวมเข้า `main` |
| ✅ จบ Phase 1–4 | เปิด `/playground/roots` ค้น `replayed` แล้วกดคำเพื่อดูต้นไม้ |
| ⬜ ยังไม่เริ่ม Phase 5 | เริ่มข้อ 5.1 เพิ่มปุ่มฟังเสียงใน [หน้ารายละเอียดคำ](../frontend/src/app/playground/roots/page.tsx) แล้วเชื่อมท่า Listening |
| เริ่มแชตใหม่ | [เปิดคู่มือส่งต่องาน](root-word-universe-v2.md) อ่านจุดเริ่มงาน ตารางย่อย 1.1–7.6 และแถวล่าสุดในบันทึกจุดหยุดงาน |
| หลักฐาน | รอบนี้แก้เฉพาะเอกสาร ผลเว็บ 20/20 มาจาก Phase 4 ไม่ได้รันเว็บหรือ Backend ซ้ำ |

อัปเดตทั้งสองไฟล์ทุกครั้งที่จบงาน ระบุวันที่ งานที่เสร็จ จุดเปิดตรวจ ผลทดสอบ สิ่งที่ยังไม่ได้ตรวจ และจุดทำต่อ

### Root Word Universe V2 · Dynamic Root Tree · 18 ธันวาคม 2026 · dev

- [x] /playground/roots ใช้ design/root-tree/base.py กับ WordTree.blend แยกโมเดลฐาน tree-base.glb 275,712 ไบต์ สร้างกิ่งและรากแบบโค้งใน Three.js ตามรายการส่วนคำ โตทีละส่วน มีภาพสำรองและเคารพ reduced motion
- [x] เดโม 21 คำ เพิ่ม play, replayed, playfulness ทดสอบราก 1–3 ส่วน กิ่งหน้าละ 5 พร้อมย้อนคำและเล่นซ้ำ
- [x] Build และ Chrome Playwright เดโม 20/20 ผ่าน ตรวจภาพหลังปรับแนวกล้อง test-results/branches-320.png และ branches-1280.png ตรวจกรณีบล็อก GLB บนพอร์ต 3007 ได้เส้น SVG ครบ 8 เส้นสำหรับ playfulness
- [ ] ต่อไปทดสอบมือถือจริง ป้ายเมื่อหมุนและคำยาวเกิน 3 ส่วน โหลดคลังจำลอง 3,000 คำ ข้อมูลบัญชีจริงยังไม่เชื่อมต้นแบบ
- Backend ไม่ได้แก้หรือทดสอบในรอบนี้

### Root Word Universe V2 · Smart Search · 18 ธันวาคม 2026 · dev

- [x] /playground/roots มี 12 ป้ายสำหรับคลังเดโม 18 คำ เพิ่ม play 6 คำ เลือกคำที่ยังไม่มีป้ายแล้วสลับป้ายด้านหลังและหมุนมาหน้าสุด
- [x] ค้นไทย อังกฤษ prefix/suffix ราก คำใกล้เคียง เลือกด้วยลูกศรและ Enter ประวัติ 4 คำในเครื่อง ล้างประวัติ สุ่มตามตัวกรอง กรอง CEFR เฉพาะ 3 คำที่มี B1 ในข้อมูลตั้งต้น
- [x] เว็บ npm.cmd run build ผ่าน Chrome Playwright เดโม 18/18 รวม playfl → playful, -able, history, สุ่ม, หมุนเปลี่ยนเป้าหมายและทดสอบ 320/768/1280 พอร์ต 3006 ตอบ HTTP 200
- [ ] ต่อไปทดสอบคลังจำลอง 3,000+ คำ วัดบนมือถือจริงและรองรับจำนวนกิ่ง/รากที่เปลี่ยนตามข้อมูล ยังไม่ได้เชื่อมหน้าต้นแบบกับบัญชีจริง
- Backend และ Supabase ไม่ได้แก้หรือทดสอบในรอบนี้

### Root Word Universe V2 · ลูกโลกและต้นไม้ 3D · 18 ธันวาคม 2026 · dev

- [x] /playground/roots หมุนมุมแนวนอนด้านสั้นพร้อมปรับมุมก้มเงยและซูมด้วย easing 1.05–2.05 วินาที เปลี่ยนเป้าหมายและหยุดด้วยการลากได้ reduced motion จัดตำแหน่งทันที
- [x] Blender 4.5.3 ต้นฉบับ design/root-tree/WordTree.blend และ build.py ภาพ clay.png, tree.png โมเดล word-tree.glb 19,368 สามเหลี่ยม 359,532 ไบต์ กล้อง orthographic 6.74 ม. ตรวจ audit บนสำเนา ต้นไม้ลากเอียงดูได้ ป้ายคำวางทับใน HTML
- [x] Berry โบกมือเมื่อค้นหา/เลือกคำร่วมราก กระโดดเมื่อเปิดต้นไม้ หมุนฉลองเมื่อบันทึก
- [x] เว็บ build ผ่าน Chrome Playwright roots-preview.spec.ts 4/4 ตรวจ 320/768/1280 แบบ reduced motion และ 1280 แบบมี motion ตรวจกลางทาง เปลี่ยนเป้าหมาย และชื่อคลิป ภาพ test-results/garden.png และ tree-320.png
- [ ] ต่อไปตรวจเฟรมเรตบนมือถือจริงและระบบรากตามจำนวนส่วนคำ ต้นแบบยังใช้ลูกโลก SVG ฉายพิกัดเดิม 12 คำ และรากโมเดลคงที่ 2 ฝั่ง ยังไม่ได้ทดสอบ WebGL fallback บนเครื่องจริง
- Backend ไม่ได้แก้ไขหรือทดสอบในรอบนี้

### Root Word Universe V2 · Phase 1 · 18 ธันวาคม 2026 · dev

- [x] ต้นแบบ /playground/roots เปิดจากลิงก์ในหน้ารากศัพท์เดโม ใช้ 12 คำเดิม ค้นหาไทย/อังกฤษ เลือกราก จัดคำตรงกลางลูกโลก แตะแล้วเลื่อนไปต้นไม้ SVG พร้อม Berry และ Word Detail เลือกคำร่วมราก บันทึกในเครื่องและกลับขึ้นลูกโลก
- [x] เว็บ npm.cmd run build ผ่าน Playwright Chrome เดโม 16/16 รวม roots-preview.spec.ts ที่ 320/768/1280 ตรวจ transport → import และคำค้นไม่พบ ภาพ test-results/tree-320.png และ tree-1280.png ลิงก์ตัวอย่างพอร์ต 3004 HTTP 200
- [ ] ตรวจ UI กับ MIDTION ก่อน Phase 2 ลูกโลก Three.js จากนั้น Smart Search, Root Tree 3D, Learning Experience, Performance และ Integration ตามลำดับ ยังไม่ได้ตรวจมือถือจริง คลัง 3,000+ คำ หรือบัญชีจริง
- Backend ไม่ได้แก้หรือทดสอบใน Phase 1

### ลูกโลกรากศัพท์ · 18 ธันวาคม 2026 · dev
- [x] ยึดคำกับผิวทรงกลม หมุนกริดและทวีปแบบจุดพร้อมคำ แยกการจัดกลุ่มและเส้นเชื่อมไว้ใน Mind Map
- [x] Build ผ่าน เทสต์ Chrome เดโม 13/13 ก่อนเก็บการลาก รอบสุดท้าย learner tools 320/1280 ผ่าน 2/2 และลองลากจาก portable ไป 150×55 px แล้วกลับบนพอร์ต 3003 มุม 0 → 0.67 → 0 ตำแหน่งเดิม ภาพ test-results/berry-globe.png
- [ ] ต่อไปตรวจซูมสองนิ้วบนมือถือจริง ตำแหน่งป้ายเมื่อเพิ่มคำ และบัญชีจริง ยังไม่ได้ทดสอบ Backend ในรอบนี้

### Root Word Universe · 18 ธันวาคม 2026 · dev

- [x] เทียบหน้าเว็บเดิม https://vocab-eng-swart.vercel.app/ แล้วเพิ่มเครือข่าย Prefix / Root / Suffix / Word แบบฉายพิกัด 3D ในเดโมและหน้าบัญชี ใช้ชุดข้อมูลของแต่ละหน้า เดโม 12 คำ 2 ราก ไม่ได้ย้ายคลังเก่า
- [x] หมุนสองแกน ซูมด้วยล้อหรือปุ่ม ขยายพื้นที่กราฟ กดฟองคำเข้า Mind Map และเลือกคำเพื่อบันทึกต่อ
- [x] npm.cmd run build ผ่าน Chrome Playwright เดโม 13/13 รวม 320 และ 1280 ลาก Reset เปิดเต็มจอ Escape คลิก import เข้า Mind Map ค้นหา inspect บันทึกและเปิด Flashcards ตรวจภาพ test-results/roots-320.png และ roots-1280.png
- [x] หน้าเว็บบัญชีจำลอง live.spec.ts ผ่าน 1/1 ทดสอบด้วย endpoint จำลองก่อน build ค่าเดิมกลับ ตรวจเข้า #unit01 บนพอร์ต 3002 แล้ว
- [ ] จุดทำต่อ ตรวจ pinch บนมือถือจริง ทดสอบข้อมูลจำนวนมากและปรับการจัดวางก่อนเพิ่มจำนวนคำ ยังไม่ได้ย้าย 3,059 คำจากเว็บอ้างอิง
- Backend ไม่ได้แก้หรือทดสอบในงานรากศัพท์

### Berry Shop · 18 ธันวาคม 2026 · dev

- [x] เพิ่มชุด 3D 7 แบบ ราคา 80–180 Coins คงรหัสเดิม 0–3 ใช้ภาพรายการจาก scripts/berry-shop.cjs และเปิดตัวอย่าง 3D ทีละชุด
- [x] เว็บเดโม build ผ่าน Chrome Playwright 13/13 รวม 375px ลองครบ 7 ชุด ซื้อ Rose Princess จาก 320 เหลือ 140 สวมและ reload เข้า Profile ตรวจหน้า Berry Shop บนพอร์ต 3001 พบ 11 รายการ
- [x] Backend ใน PGlite ผ่าน node --test backend/tests/profile-quests.test.mjs 2/2 ตรวจรายการและราคาใน get_learner_hub หลัง migration 202612180009_berry_costumes.sql
- [ ] จุดทำต่อ ใช้ migration ในสภาพแวดล้อมที่ได้รับอนุญาตแล้วตรวจซื้อและสวมด้วยบัญชีจริง ยังไม่ได้ deploy หรือทดสอบมือถือจริงและทุกท่ากับทุกชุด

### Phase 5 · Berry Explorer บนเว็บ · dev · 18 ธันวาคม 2026

- [x] ใช้ /models/berry-explorer.glb (3,241,396 ไบต์ SHA256 ตรงกับ BerryMotion.glb Phase 4.1) เก็บ berry.glb เดิม ผูกแว่น หูฟัง หมวกกับ HeadPivot ซ่อนใบไม้เมื่อสวมหมวก ให้เปลี่ยนกลับ Classic ฟรีในเดโม
- [x] ใช้คลิป Idle, Study, Listening แบบวน ท่าตอบถูก HappyJump ผิด Encourage จบสอบ Graduation หน้ารางวัล LevelUp หน้า Streak Lonely เล่นแล้วกลับ Idle ใช้ภาพนิ่งตามท่าเมื่อเปิด reduced motion หยุดวาดเมื่อพ้นหน้าจอ
- [x] npm.cmd run build ผ่าน ตรวจ Chrome Playwright เดโม 12/12 ด้วย frontend/playwright.config.mjs --grep-invert "authenticated learning" ตรวจ data-clip ทั้ง 8 ชื่อ, SVG fallback, ตู้เสื้อผ้า, Unit ที่ 320 (ลดการเคลื่อนไหว) และ 1280, แผนที่ 320/768/1280 ภาพ test-results/berry-placement-320.png และ berry-mock-1280.png
- [x] เว็บล็อกอินจำลอง live.spec.ts ผ่าน 1/1 ด้วย build แยก https://phase-one.supabase.test ตรวจสวมแว่นใน Dashboard แล้ว build ค่าเดิมกลับ
- [ ] จุดทำต่อ วัด FPS กับหน่วยความจำบนมือถือจริงโดยเฉพาะตู้เสื้อผ้า ตรวจอุปกรณ์ทุกท่ากับบัญชีจริง และทดลองให้ผู้ใช้เดาอารมณ์โดยซ่อนชื่อท่า
- Backend ไม่ได้แก้หรือทดสอบ ไม่มีการเผยแพร่หรือรวม main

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
## Berry Phase 3 · 18 ธันวาคม 2026 · dev

- [x] สร้าง BerryRig.blend และ BerryIdle.glb ใน design/berry-explorer แยกจากโมเดลหน้าเว็บ คลิป Idle 24 fps 2 วินาที 36,882 สามเหลี่ยม 1,244,612 ไบต์ ใช้สีพื้นแทนลายวัสดุ procedural
- [x] Blender 4.5.3 ตรวจน้ำหนักใน rig-qa.json และนำ GLB กลับเข้า Blender ด้วย verify.py เฟรม 0/30/48 ตรวจระดับหัวและ Blink ทั้งตาและจุดสะท้อนแสง
- [x] ทดสอบ Watch.html แบบ standalone ผ่าน Playwright + Edge ด้วย check.cjs ภาพ test0–3.png ลืมตา หลับตา วนครบสองวินาที และถอดชุด ภาพ 0 กับ 2 วินาทีมี SHA256 ตรงกัน
- [ ] ต่อไปปรับ berry-scene.ts ให้รองรับ BerryRig แทนการอ้าง Body/Eyes โดยตรง เพิ่มคลิป Pose ที่เหลือและทดสอบในแอปจริง รวมถึงมือถือและ reduced motion ยังไม่ได้แทนที่ frontend/public/models/berry.glb
- Backend ไม่ได้แก้หรือทดสอบในรอบนี้

## Berry Phase 4 · 18 ธันวาคม 2026 · dev

- [x] เพิ่ม Idle, Study, Listening, HappyJump, Encourage, Graduation, LevelUp และ Lonely ใน design/berry-explorer/BerryMotion.blend (NLA เปิด Idle เป็นค่าเริ่มต้น) และ BerryMotion.glb 24 fps คลิปละ 2 วินาที 36,882 สามเหลี่ยม 2,598,604 ไบต์ ใช้ลายเส้นใยและ normal map ใน GLB ไม่มีเส้นขนแยกจริง
- [x] Blender 4.5.3 ตรวจน้ำหนักด้วย quality.py (motion-qa.json) และนำ GLB กลับด้วย verify4.py ตรวจเมทริกซ์กระดูก 49 จุดต่อคลิป ความต่างสูงสุดต้นกับท้ายต่ำกว่า 0.000001
- [x] Playwright + Edge เปิด Motion.html เลือกครบ 8 คลิปและตรวจภาพตัวอย่างแต่ละท่าใน Motion.png แก้สีขนที่หายเมื่อส่งออกและมุมอ่านแผนที่แล้ว
- [ ] ยังไม่ได้แทนที่โมเดลหลัก ต้องปรับ berry-scene.ts ให้รองรับ BerryRig การสลับอุปกรณ์และกล้อง แล้วทดสอบในเว็บจริง มือถือ และ reduced motion ยังไม่ได้ตรวจการทะลุของชุดทุกเฟรม
- Backend ไม่ได้เปลี่ยนหรือทดสอบ

### Berry · ปรับสีหน้า 18 ธันวาคม 2026
- [x] ปรับตา คิ้ว ปากและจังหวะค้าง 7 ท่า คง Idle เดิม เปรียบเทียบ BeforeEmotion.png กับ Motion.png ใน design/berry-explorer ไฟล์ BerryMotion.glb ล่าสุด 3241396 ไบต์
- [x] ทดสอบ Motion.html ด้วย test-motion.cjs ใน Edge เลือกและตรวจภาพครบ 8 ท่า นำ GLB กลับเข้า Blender ด้วย verify4.py ตรวจรอยต่อกระดูกครบ 8 คลิป
- [ ] ต่อไปทดสอบให้ผู้ใช้ดูโดยซ่อนชื่อท่าและตรวจในหน้าเว็บจริงกับมือถือ ยังไม่ได้เปลี่ยนโมเดลหลักหรือทดสอบ Backend
