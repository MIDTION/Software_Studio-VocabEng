# ส่งต่อ Frontend ให้ TEE · VocabEng บน dev

19 ธันวาคม 2026 · ผู้ส่ง MIDTION · [ผลตรวจในเครื่อง](frontend-roadmap.md) · [แผน Root Word Universe V2](root-word-universe-v2.md)

**เริ่มที่ Supabase dev** ตรวจ migration และนำเข้าคำตัวอย่างกลุ่มเล็กก่อน จากนั้นให้ MIDTION ลองด้วยบัญชีทดสอบสองบัญชีผ่านหน้าเว็บ งานนี้ยังไม่รวมเข้า main และยังไม่เผยแพร่

## 1. เปิดเว็บให้ถูกโหมด

จาก root ของรีโปที่ไม่มีงานค้าง ใช้ Node.js 26 และ Chrome ตามเครื่องทดสอบ

```powershell
git fetch origin
git switch dev
git pull --ff-only origin dev
npm.cmd ci
```

สร้าง `frontend/.env.local` ตาม [ไฟล์ตัวอย่าง](../frontend/.env.example) หรือปรับค่าที่มีอยู่ให้เป็นของ dev แล้วเริ่ม `npm.cmd run dev` ใหม่ เปิด URL ที่ Next.js แสดง ค่าฝั่งเว็บใช้เฉพาะ `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ห้ามส่ง admin key, service role, รหัสผ่าน หรือ token ผ่าน Git และแชต

| จุดเปิด | ข้อมูลและวิธีตรวจ |
|---|---|
| เข้าสู่ระบบ → รากศัพท์ → ต้นไม้คำศัพท์ V2 | อ่านคลังของระบบและสถานะรายบัญชี กด **โหลดคลังใหม่** หลังนำเข้า หน้าจะเริ่มการสำรวจใหม่ ไม่มีการรับข้อมูลสด ไม่ต้อง build ใหม่เมื่อเพิ่มคำ |
| `/playground/roots` | เดโม 21 คำ เก็บในเบราว์เซอร์ คำที่นำเข้า Supabase จะไม่ปรากฏที่นี่ |
| รากศัพท์ → รายการ / 3D Globe / Mind Map | มุมมองเดิมยังเปิดได้ ใช้ตรวจเทียบคำและสถานะการบันทึก |

## 2. งานของ TEE

- [ ] เทียบประวัติ migration ของ dev กับ [001–009](../database/supabase/migrations) ก่อนใช้ส่วนที่ขาด ตรวจ Auth, RLS และสิทธิ์เรียก RPC โดยเฉพาะ [006 คลังคำ](../database/supabase/migrations/202612170006_vocab_root_universe.sql) หลีกเลี่ยงการรัน seed ซ้ำทับข้อมูลเดิม
- [ ] ตรวจ Unit 01 ครบ 4 บท ไฟล์ `campus-calls.wav` และ `short-talks.wav` ใน private bucket `lesson-audio` ผ่าน signed URL รวมถึงข้อสอบ 007, Profile / Quests 008 และชุด Berry 009
- [ ] นำเข้าผ่านช่องทาง Backend ที่ได้รับสิทธิ์ ตรวจข้อมูลก่อน commit transaction และตรวจผลด้วยบัญชีผู้เรียนผ่าน RPC โดยไม่เปิดตาราง private ให้เว็บ
- [ ] รัน hosted smoke เฉพาะโปรเจกต์ทดสอบที่ได้รับอนุญาตตาม [คู่มือ Backend](backend-handoff.md) สคริปต์สร้างและลบบัญชีชั่วคราว ผลเดิมในคู่มือนั้นเป็นคนละรอบกับการตรวจ Frontend นี้

### รูปแบบข้อมูลที่ V2 อ่าน

| ตารางใน learning_private | ข้อมูลที่ต้องเตรียม |
|---|---|
| vocab_words | slug คงที่และไม่ซ้ำ, word ไม่ซ้ำ, cefr A1–C2, part_of_speech, meaning, example_sentence ใส่คำแปลไทยใน meaning หากต้องการค้นไทย |
| morphemes | slug คงที่, kind เป็น prefix / root / suffix, form, meaning, origin ใช้ root slug ร่วมกันสำหรับคำในตระกูลเดียวกัน |
| vocab_morphemes | word_slug และ morpheme_slug ต้องมีอยู่จริง คู่คีย์ห้ามซ้ำ กำหนด position เป็นจำนวนเต็มบวก ไล่จาก 1 และตรวจว่าไม่มีตำแหน่งซ้ำต่อคำ |
| saved_vocab | ให้ระบบจัดการตามผู้เรียนผ่าน RPC ไม่ต้องสร้างแถวตอนนำเข้าคลัง |

ตัวอย่างทดสอบใน [roots-account.spec.ts](../frontend/tests/roots-account.spec.ts) ใช้คำ biography ที่มี slug เป็น life-story มีสองรากและหนึ่ง suffix อีกคำคือ biology ใช้ราก life ร่วมกัน ส่วน orchard ไม่มีส่วนคำ จึงค้นและฝึกได้โดยไม่สร้างกิ่งเทียม ตัวอย่างนี้อยู่ในฐานชั่วคราวเท่านั้น

[ชนิดข้อมูล](../api/learning.ts) และ [RPC client](../frontend/src/features/learning/rpc.ts) เป็นจุดตรวจสัญญา

- `get_root_universe(null, null)` ส่ง words และ morphemes โดยแต่ละคำมี morphemes เรียงตาม position หน้า V2 โหลดเต็มคลังแล้วค้นในเครื่อง จำกัดเฉพาะป้ายลูกโลก 12 จุด ถ้าคลังใหญ่ให้วัดขนาด response และเวลาโหลดจาก hosted dev ด้วย
- `save_vocab_card(p_word_slug, p_saved, p_mastered)` รับ slug ของคำ ผลตอบกลับมี wordSlug, saved, mastered และ reviewCount การประเมินบัตรคำจะบันทึกคำในบัญชี การนำออกล้างประวัติของคำนั้นตาม 006
- เสียงอ่านใช้ Web Speech ภาษาอังกฤษของอุปกรณ์ แยกจาก WAV บทเรียน ไม่มีฟิลด์ IPA ในสัญญาปัจจุบัน

## 3. ตรวจร่วมกันหลังนำเข้า

1. เปิดหน้า V2 ด้วยบัญชีทดสอบ A จดจำนวนคำก่อนนำเข้า หลัง TEE เพิ่มคำให้กดโหลดคลังใหม่ เทียบจำนวนกับ RPC ตรวจคำต้น กลาง ท้าย คำที่ไม่มีป้าย และคำไม่พบ
2. ค้นอังกฤษ ไทย และ CEFR เลือกคำบนลูกโลก ตรวจลำดับส่วนคำ ความหมาย ตัวอย่าง กิ่งที่ใช้รากร่วม และย้อนกลับ ตรวจคำที่ไม่มีรากและคำหลายราก
3. บันทึกคำ พลิกบัตร กดจำได้แล้ว รีเฟรชและกลับเข้า V2 ตรวจสถานะ จากนั้นออกจาก A เข้า B ตรวจว่าไม่เห็นสถานะของ A กลับเข้า A ตรวจซ้ำก่อนนำคำทดสอบออก ตรวจว่า guest เรียก RPC ไม่ได้
4. ทดลองเครือข่ายขาดตอนโหลดและบันทึก ตรวจข้อความแจ้งและลองใหม่ ตรวจ Unit 01, EXP, เสียง, ข้อสอบ และตู้เสื้อผ้าแยกจากคลังคำ
5. ส่งกลับให้ MIDTION เฉพาะวันที่, commit, รุ่น migration, จำนวนคำก่อน/หลัง, slug ตัวอย่าง, ผล A/B, เวลาโหลด, HTTP status และขั้นตอนทำซ้ำปัญหา ปิดข้อมูลส่วนตัวก่อนแชร์ภาพ

MIDTION จะตรวจ FPS และซูมสองนิ้วบน Android จริงภายหลัง ผลจำลองขนาดจอบนคอมพิวเตอร์ใช้ยืนยันเฉพาะพฤติกรรมที่ทดสอบได้

## 4. ทำซ้ำในเครื่อง

รันจาก root ทีละชุดเพราะใช้พอร์ต 3197 ร่วมกัน สองเทสต์บัญชีใช้ Auth และ HTTP จำลอง ชุด roots-account เรียก SQL จาก migration 001, 002, 004 และ 006 ผ่าน PGlite จริงในเครื่อง ไม่มีการส่งคำไปยังฐานของทีม

```powershell
npm.cmd test
npm.cmd run typecheck
node scripts/roots-benchmark.mjs --layout
node scripts/roots-benchmark.mjs
```

เปิด PowerShell แยกสำหรับชุดบัญชี แล้วปิด shell นั้นหลังทดสอบเพื่อไม่ให้ค่าจำลองติดไปกับ build ถัดไป

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL='https://phase-one.supabase.test'
$env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='sb_publishable_test'
npm.cmd run build
node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs live.spec.ts roots-account.spec.ts
```

กลับ shell ปกติแล้วสร้าง build ใหม่และตรวจเดโม

```powershell
npm.cmd run build
node node_modules/@playwright/test/cli.js test -c frontend/playwright.config.mjs --grep-invert "authenticated learning"
```
