# แผน Frontend ของ MIDTION

## จุดทำต่อ ณ 21 ธันวาคม 2026

### 21 ธันวาคม 2026 · Phase 2.1

- [x] ตรวจ Demo Login บน Production แล้วเข้าถึง Berry Island ได้
- [x] frontend/src/app/page.tsx แยก metadata ของหน้าสาธารณะออกจาก home.tsx ซึ่งคงการยืนยันตัวตนเดิม เพิ่ม noindex เมื่อมี session และเปลี่ยนสี EXIT EXAM ให้เข้มขึ้น ใช้ robots.ts กำหนดกฎ crawler โดยคง noindex ของหน้าอื่น
- [x] npm run typecheck, npm test (31/31), npm run build และ frontend/tests/login.spec.ts (3/3) ผ่าน ตรวจภาพ 320/768/1280 px พบความต่างเฉพาะสีหัวข้อ
- [ ] ตรวจ metadata และ Lighthouse หลัง deploy โดยไม่ใช้ข้อมูลบัญชีจริง

### 21 ธันวาคม 2026 · Demo Login

- [x] frontend/src/app/page.tsx เพิ่ม Demo Login คู่กับข้อความไทยบนปุ่มเข้าบัญชีตัวอย่าง และ frontend/tests/login.spec.ts ตรวจชื่อปุ่มสองภาษา
- [x] npm.cmd run build ผ่าน ตั้ง LOGIN_URL เป็น http://127.0.0.1:3197/ แล้วรัน npx playwright test -c frontend/playwright.config.mjs login.spec.ts ผ่าน 2/2 ใน Chrome ตรวจความกว้าง 320, 768 และ 1280 px และเปิด Berry Island โดยไม่ใช้รหัสผ่าน
- [x] หลัง deploy ตรวจปุ่มบนเว็บจริงอีกครั้ง งานนี้ใช้ข้อมูลตัวอย่าง ไม่เปลี่ยน Backend

## บันทึก ณ 19 ธันวาคม 2026

### 19 ธันวาคม 2026 · ต้นไม้บัญชีและ Mind Map

- [x] root-explorer.tsx และ roots.module.css เริ่มด้วย perspective เมื่อมีคำร่วมราก เพิ่มตัวกรองและทางไปต้นไม้ตัวอย่าง เว้นระยะเมนูบน ส่วน word-globe.tsx และ universe.module.css วางคำหลักกลางภาพ เชื่อมกิ่งละเส้น แยกส่วนคำไว้ด้านล่าง
- [x] ข้อมูลในเครื่อง โหลด migration 006 และ 010 กับชุดตั้งต้นใน PGlite พบ 3,010 คำ 1,876 คำไม่มีส่วนคำ 274 คำมีคำร่วมราก คำแรก about ไม่มีส่วนคำ ไม่เปลี่ยน Backend
- [x] เว็บ Chrome รันสี่ไฟล์ตามคำสั่งด้านล่าง ผ่าน 12/12 เพิ่ม roots-account.spec.ts ตรวจข้อมูลจาก SQL ทีมและ roots-preview.spec.ts ตรวจตำแหน่ง 320/768/1280 px หลังแก้ระยะเลื่อนทดสอบบัญชีซ้ำผ่าน ดู test-results/account-tree.png และ map-320.png จากนั้น npm.cmd run build ด้วย .env.local ผ่าน
- [ ] ต่อ 7.2 ตรวจจำนวนคำและต้นไม้ perspective กับ about บนบัญชี Supabase dev รวมถึงมือถือจริง

### 19 ธันวาคม 2026 · คำแนะนำขณะพิมพ์และการหมุนอัตโนมัติ

- [x] search.ts, root-explorer.tsx และ roots.module.css แสดงเฉพาะคำเต็มในผลค้นหา ซ่อนตัวเดี่ยวและให้คำขึ้นต้นตรงกันมาก่อน use-globe-motion.ts หมุนรอบละ 120 วินาที พักหลังแตะ 4 วินาที มีปุ่มหยุดและรองรับ reduced motion
- [x] เพิ่มเคสใน roots-preview.spec.ts รัน Playwright สี่ไฟล์ตามคำสั่งด้านล่าง ผ่าน Chrome 12/12 รวมพิมพ์ pla กดค้างและปล่อยให้หมุนต่อ จากนั้น npm.cmd run build ด้วย .env.local ผ่าน
- [ ] Backend ใช้ PGlite จำลองเท่านั้น ถัดไป 7.2 ตรวจคำแนะนำกับบัญชี Supabase dev และลองแตะบนมือถือจริง

### 19 ธันวาคม 2026 · รวม 3D Globe และ Mind Map ใน Root Word Universe V2 บน dev

- [x] เปิดรากศัพท์เข้าหน้า V2 ก่อน สลับลูกโลกกับแผนผังโดยคงคำที่เลือก คำค้นและตัวกรอง ใช้คำร่วมรากชุดเดียวกับต้นไม้ ยังมีรายการและโหมดฝึก เปลี่ยน live-vocabulary.tsx, root-explorer.tsx, roots.module.css, word-globe.tsx และเพิ่ม use-globe-motion.ts
- [x] เว็บในเครื่อง ใช้ build จำลองตาม frontend-to-backend.md แล้วรัน `node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs roots-account.spec.ts live.spec.ts roots-preview.spec.ts roots-learning.spec.ts` ผ่าน 11/11 ใน Chrome แก้สามไฟล์ทดสอบแรก ตรวจเลือกคำจาก 3,000 คำจำลอง หมุน ลาก สลับมุมมอง เลือกคำร่วมราก และเดโมที่ 320/768/1280 px จากนั้น `npm.cmd run build` ด้วย .env.local ผ่าน
- [ ] Backend ใช้ PGlite ในชุดบัญชี ไม่เปลี่ยน RPC หรือฐานข้อมูลจริง Supabase dev ตอบ Auth settings 200 ยังไม่ตรวจ RPC จริงหรือมือถือจริง ถัดไป 7.2 เข้าบัญชี dev ตรวจจำนวนคำและเลือกคำที่ทีมนำเข้าผ่านรากศัพท์ → Root Word Universe V2 → Mind Map → 3D Globe


### Root Word Universe V2 · [เปิดตารางแผนทั้ง 7 Phase](root-word-universe-v2.md)

| สถานะ | รายละเอียด |
|---|---|
| 19 ธ.ค. 2026 | ส่งต่อบน `dev` ถึง 7.1 พร้อมผลตรวจในเครื่อง รอจบ Phase 7 และ MIDTION สั่งก่อนรวม `main` |
| ✅ จบ Phase 1–4 | เปิด `/playground/roots` ค้น `replayed` แล้วกดคำเพื่อดูต้นไม้ |
| ✅ 6.1 | ค่ากลางค้นหา 2–6 ms ดูตารางหัวข้อ 6 ในแผน V2 |
| ◐ 6.2 | ผ่าน WebGL fallback ป้ายยาว 4–5 ส่วนและซูมจำลอง เหลือมือถือจริง |
| ✅ 6.3 | ลดงานสร้างตัวกรอง CEFR ซ้ำ รอผลมือถือภายหลัง |
| ✅ 7.1 ในเครื่อง | เชื่อม V2 ผ่าน API เดิม ทดสอบเพิ่มข้อมูลถึง 3,000 คำ |
| ◐ 7.2–7.4 | ต่อการตรวจข้อมูลที่ทีมนำเข้าบน Supabase dev กับบัญชีจริง |
| เริ่มแชตใหม่ | [เปิดคู่มือส่งต่องาน](root-word-universe-v2.md) อ่านจุดเริ่มงาน ตารางย่อย 1.1–7.6 และแถวล่าสุดในบันทึกจุดหยุดงาน |
| หลักฐาน | ผล Phase 7 และรอบก่อนด้านล่าง |

### ตรวจซ้ำก่อนส่งต่อ

- [x] 19 ธ.ค. 2026 · dev · [คู่มือส่งต่อ TEE](frontend-to-backend.md) มีขั้นตอนติดตั้ง นำเข้าข้อมูล ตรวจรับ และคำสั่งทดสอบ เพิ่มทางเข้าจาก README และ frontend-handoff ใน docs
- [x] เทสต์คำยาวพบว่าการค้นหาหยุดเมื่อไม่มีคำอธิบายส่วนคำ แก้ word-notes.ts และ root-explorer.tsx ให้แสดง “ยังไม่มีคำอธิบาย” เพิ่มกรณีตรวจใน scripts/roots-layout.mjs รัน benchmark --layout ผ่าน 5/5 และ benchmark 21, 3,000, 10,000 คำผ่าน 6/6 สองขนาดจอ ค่ากลางค้นหา 3–14 ms รอบนี้มี build ซ้อนช่วง 10,000 คำ จึงไม่ใช้เปรียบเทียบความเร็วโดยตรง
- [x] Frontend ผ่าน typecheck, build ทั้งค่าทดสอบและค่าปกติ Chrome บัญชีจำลอง 2/2 รวม PGlite 3,000 คำ เดโม 23/23 เปลี่ยน favicon ใน frontend/src/app/layout.tsx เป็น berry-face.svg ตรวจ Edge CPU ช้าลง 4 เท่า 360×800 และ 800×360 เปิด replayed พลิกบัตรและกลับ ไอคอน HTTP 200 ไม่มี console error
- [x] ชุดรวม npm test 24/24 รวม Backend ในเครื่อง, โครงสร้าง และเดโม Berry Island ไม่ใช่ผล hosted
- [ ] ต่อ 7.2–7.4 ให้ TEE ตรวจ migration ใน Supabase dev และนำเข้าคำตัวอย่าง แล้วทดสอบสองบัญชีจริงกับ MIDTION ค้างมือถือจริง ไม่ได้แก้ฐานข้อมูลทีม รวม main หรือเผยแพร่

### ผลรอบก่อน · 7.1

- [x] 19 ธ.ค. 2026 · dev · 7.1 เข้าโหมดบัญชี → รากศัพท์ → ต้นไม้คำศัพท์ V2 → โหลดคลังใหม่ เมื่อทีมเพิ่มคำ ไม่ต้อง build ใหม่ ไม่มี realtime ส่วน /playground/roots ยังคง 21 คำ
- [x] แก้ `frontend/src/app/playground/roots/{page.tsx,root-explorer.tsx,search.ts,tree-layout.ts}` และ `frontend/src/features/learning/live-vocabulary.tsx` แยกเดโมจากบัญชี อ่านชนิดและลำดับส่วนคำจาก API คำร่วมรากใช้ slug ร่วมกัน บัตรคำประเมินแล้วบันทึกในบัญชี นำออกล้างสถานะตาม RPC
- [x] เว็บบัญชี Chrome ใช้ build endpoint จำลองตามคู่มือ Phase 1 ใน roadmap รัน `node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs live.spec.ts roots-account.spec.ts` ผลแยกรอบ live ผ่าน 1/1 และไฟล์ใหม่ `frontend/tests/roots-account.spec.ts` ผ่าน 1/1 หลังแก้ชื่อ migration ทดสอบ Auth/HTTP จำลองส่งคำขอเข้า SQL จริงใน PGlite (001,002,004,006) จาก 10 → 13 → 3,000 คำ ค้นไทย กรอง C2 ตรวจสองราก ไม่มีราก โหลดและบันทึกพลาดแล้วลองใหม่ พลิกบัตร ตรวจ mastered บัญชี A → B → A และนำออก คลัง 3,000 คำค้น zsample2987 เจอ มี 12 ป้าย
- [x] เว็บเดโม build กลับค่าปกติแล้ว `npm.cmd run typecheck` และ `npm.cmd run build` ผ่าน Chrome เดโมด้วย --grep-invert "authenticated learning" ผ่าน 23/23
- [x] Backend ในเครื่อง `node --test backend/tests/vocab-root.test.mjs` ผ่าน 3/3 ไม่เปลี่ยน SQL, RPC หรือข้อมูลบนเซิร์ฟเวอร์
- [ ] ถัดไป 7.2–7.4 ตรวจคำที่ทีมนำเข้าบน Supabase dev และสองบัญชีจริง ยังไม่ยืนยัน hosted Auth, PostgREST, network timeout, ประสิทธิภาพข้อมูลจริง หรือ FPS มือถือ ไม่มี frontend/.env.local ในรอบนี้ ไม่ merge หรือ deploy

### ผลรอบก่อน · 6.3

- [x] 19 ธ.ค. 2026 · dev · 6.3 ย้ายการรวบรวมระดับ CEFR จาก `frontend/src/app/playground/roots/page.tsx` ไป `search.ts` ทำครั้งเดียวต่อการโหลดโมดูลเดโม คงการค้นหาทันทีตามผล 6.1
- [x] เว็บเดโม `npm.cmd run build` ผ่าน และ `node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs roots-preview.spec.ts roots-learning.spec.ts roots-fallback.spec.ts` ผ่าน 10/10 รวมตัวกรองและหมุนลูกโลก ไม่ได้วัดความเร็วซ้ำหรือทดสอบบัญชีและ Backend
- [ ] MIDTION จะวัด FPS บนมือถือภายหลัง ยังไม่ได้ตรวจซูมบนเครื่องจริง เดินหน้า 7.1 แยกส่วนแสดงผล V2 จากข้อมูลเดโม แล้วรับ words และ morphemes จาก getRootUniverse ใน live-vocabulary.tsx ใช้ slug บันทึกด้วย saveVocabCard รักษา mastered แยกจากข้อมูลในเครื่อง ยังไม่ได้แก้ RPC หรือเผยแพร่

### ผลรอบก่อน · Edge

- [x] 19 ธ.ค. 2026 · dev · 6.2 Edge ส่วนขยายโปรแกรมจำลองโทรศัพท์มือถือ เลือก Galaxy S20 360×800 ที่ /playground/roots → transport → import → Flashcards → พลิกเห็น “นำเข้า” → กลับ import ผ่าน แก้ `frontend/src/features/learning/word-globe.tsx` ปัดพิกัดและความทึบดาว SVG เป็นทศนิยม 4 ตำแหน่ง โหลดใหม่แล้วไม่พบคำเตือน hydration เดิม
- [x] `npm.cmd run build` ผ่าน ทดสอบแยกด้วย Playwright Edge production จำลองสัมผัสและ CPU ช้าลง 4 เท่า (Emulation.setCPUThrottlingRate) ที่ 360×800 และ 800×360 ค้น replayed → เปิดต้นไม้ → พลิกบัตร → กลับ ผ่านทั้งสองขนาด ความกว้างหน้าเท่าจอ พบ /favicon.ico ตอบ 404 ยังไม่ได้แก้
- [ ] ต่อ 6.2 วัด FPS และซูมสองนิ้วบน Android จริง ยังไม่ได้ตรวจบัญชีจริงหรือรันชุดเดโมทั้งหมดซ้ำ Backend ไม่ได้แก้หรือทดสอบ ไม่มี merge หรือ deploy

### ผลรอบก่อน · ป้ายยาว

- [x] 19 ธ.ค. 2026 · dev · 6.2 แก้ internationalization ล้นป้ายลูกโลกที่ 320 px ปรับตัดบรรทัดและจำกัดความกว้างป้ายรากตามจำนวนส่วนใน `frontend/src/app/playground/roots/{page.tsx,roots.module.css}` และ `frontend/src/features/learning/universe.module.css`
- [x] `node scripts/roots-benchmark.mjs --layout` ใช้ `scripts/roots-layout.mjs` เพิ่มคำทดสอบในสำเนาชั่วคราวเท่านั้น ก่อนแก้ตรวจพบข้อความล้น หลังแก้ผ่าน 5/5 ที่ 320, 375, 768, 851, 1280 px บน Chrome ลดการเคลื่อนไหว ตรวจซูมเข้าออกสองนิ้วจำลอง ลากต้นไม้ ป้าย 4–5 ส่วนไม่ชนกันหรือออกนอกกรอบ เลือกกิ่งและย้อนกลับ
- [x] `npm.cmd run build` รวม TypeScript ผ่าน และ `node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs --grep-invert "authenticated learning"` ผ่าน 23/23 ตรวจภาพ `test-results/branches-320.png` ของ replayed
- [ ] ต่อ 6.2 วัด FPS และตรวจสัมผัสบนมือถือจริงที่ /playground/roots แล้วพิจารณา 6.3 ตามผล ยังไม่ได้ตรวจตำแหน่งปลายกิ่ง 3D เทียบป้ายทุกมุมหรือบัญชีจริง Backend ไม่ได้แก้หรือทดสอบ ไม่มี merge หรือ deploy

### ผลรอบก่อน · 6.1 และ WebGL

- [x] 19 ธ.ค. 2026 · dev · MIDTION ตรวจ Phase 5 ผ่านแล้ว จบ 6.1 บนคอมพิวเตอร์ รัน `node scripts/roots-benchmark.mjs` จาก root ผ่าน production build 3 ขนาดและ Chrome 6 กรณี เปิด /playground/roots จากสำเนาชั่วคราวด้วย `frontend/tests/start-preview.mjs` คงเดโมจริง 21 คำ
- [x] 6.2 บางส่วน · ปิด WebGL ที่ 320 px พบ SVG 8 เส้นสำหรับ playfulness เลือก player แล้วเหลือ 7 เส้น ไม่มี pageerror รัน `node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs roots-fallback.spec.ts roots-learning.spec.ts` ผ่าน 3/3 รวมไฟล์ใหม่ `frontend/tests/roots-fallback.spec.ts`
- [ ] ต่อ 6.2 ตรวจป้ายยาว รากเกิน 3 ส่วน หมุนและซูมสองนิ้ว วัด FPS บนมือถือจริง ยังไม่ได้ตรวจบัญชีจริงหรือรันชุดเดโมทั้งหมดซ้ำ Backend ไม่ได้แก้หรือทดสอบ ไม่มีการ merge หรือ deploy

### Phase 5 · ผลรอบก่อน

- [x] 19 ธ.ค. 2026 · dev · 5.1–5.4 ที่ `/playground/roots` ค้น replayed → เปิดต้นไม้ → ฟังเสียง → เลือก player → บันทึก → ฝึกบัตรคำ → พลิกและประเมินตัวเอง → กลับคำเดิม
- [x] แก้ `frontend/src/app/playground/roots/{page.tsx,roots.module.css,use-pronunciation.ts,word-notes.ts}` และ `frontend/src/features/learning/words.tsx` ใช้ Web Speech en-US และ Flashcards โหมดคำเดียว เก็บผลในเครื่อง ชนิดคำตามประโยคตัวอย่าง ไม่มี IPA ในเดโม
- [x] 5.5 เว็บเดโม · `npm.cmd run build` รวม TypeScript ผ่าน Playwright Chrome ชุดเดโมเดิม 20/20 ชุดใหม่จับข้อความพลิกบัตรซ้ำ แก้ให้เลือกปุ่มแล้วรัน `node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs roots-learning.spec.ts` ผ่าน 2/2 ที่ 320 (ลดการเคลื่อนไหว) และ 1280 px ใน `frontend/tests/roots-learning.spec.ts` จำลองเสียงเริ่ม หยุด จบ เหตุการณ์เก่า เปลี่ยนคำ ข้อผิดพลาดและ pagehide ตรวจบันทึก นำออก พลิกบัตรและกลับต้นไม้
- [x] Chrome headless ผ่าน Playwright กดฟัง replayed ด้วย Web Speech จริง ใน sandbox ได้ synthesis-failed นอก sandbox ได้ start → end ยังไม่ได้ฟังจากลำโพงหรือยืนยันสำเนียง
- [ ] ต่อ 6.1 เก็บค่าตั้งต้น 21 คำแล้วเทียบคลังจำลอง 3,000 และ 10,000 คำ ยังไม่ได้ตรวจมือถือจริง บัญชีจริง หรือรันชุดบัญชีจำลองรอบนี้ Backend และ Supabase ไม่ได้แก้หรือทดสอบ ยังไม่รวม main หรือเผยแพร่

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
