# Backend — Unit 01 (handoff ให้ Frontend)

[แผน 12 สัปดาห์](development-plan.md) · [งานทีม](team-backlog.md) · [งานชุดเดียวก่อนเข้า dev](unit01-backend-release.md)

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

ใช้ Supabase Auth และ publishable key ในเว็บ (เรียกผ่าน [rpc.ts](../frontend/src/features/learning/rpc.ts) `learningApi`) ไม่ใช้ secret หรือ service role key ใน Browser

| การเรียก `supabase.rpc(name, args)` | ผลตอบกลับ |
|---|---|
| `learning_overview`, ไม่ส่ง args | `{ completed, total, xp, nextLesson, lessons, skills }`; `nextLesson` เป็น `null` เมื่อจบครบ; ใช้ `completed` / `total` จาก RPC ไม่กำหนดตัวหารตายตัว (ผลเดิมเก็บไว้เมื่อเพิ่มบท); `skills` แยกจำนวนข้อถูก/ทั้งหมดจาก **ครั้งล่าสุดของแต่ละบท** |
| `get_lesson`, `{ p_lesson }` โดยใช้ slug จาก `learning_overview.lessons` | `{ slug, title, skill, minutes, audioPath, questions }`; คำถามเรียงตาม `position`, `choices` เป็น array เรียง A–D; ไม่ส่งเฉลยหรือ Transcript |
| `submit_lesson`, `{ p_lesson, p_request_key, p_answers }` | `{ lesson, requestKey, score, total, xpAward, feedback, transcript }`; คำตอบเป็น array ของ `a`–`d` เรียงตามคำถาม ต้องส่งครบ |
| `mistake_review`, ไม่ส่ง args | array ของข้อที่ยังตอบผิดจากครั้งล่าสุดของแต่ละบท มี `lesson`, `skill`, `prompt`, `position`, `selectedChoice`, `correctChoice`, `correct`, `explanation` |
| `get_root_universe`, `{ p_cefr?, p_query? }` | `{ morphemes, words }` สำหรับ Root Word Universe และ Flashcards กรองตามระดับ `A1`–`C2` หรือคำ/รากศัพท์ได้ พร้อมสถานะ `saved`, `mastered`, `reviewCount` ของผู้เรียน |
| `save_vocab_card`, `{ p_word_slug, p_saved?, p_mastered? }` | บันทึก/ทบทวน/ยกเลิกคำศัพท์ใน `saved_vocab` คืน `{ wordSlug, saved, mastered, reviewCount }` โดยไม่เพิ่ม EXP และไม่กระทบ `learning_overview` |
| `get_vocab_quiz`, `{ p_limit? }` | array สูงสุด 20 ข้อ (`slug`, `word`, `cefr`, `partOfSpeech`, `answer`, `distractors`) สำหรับเกมคำศัพท์เสริมโดยไม่เปลี่ยนผลการเรียน |
| `list_advanced_exams`, ไม่ส่ง args | รายการชุดข้อสอบระดับสูง (`exit-b2-c1-mock`, `advanced-c1-c2-drill`) พร้อมสถิติผู้สอบ (`attemptCount`, `bestScore`, `latestCefr`) |
| `get_advanced_exam`, `{ p_exam_slug }` | โจทย์ระดับ B2–C2 (`position`, `skill`, `format`, `cefr`, `prompt`, `options`, `requiredSelections`) โดยไม่ส่งเฉลยหรือคำอธิบายก่อนส่ง |
| `submit_advanced_exam`, `{ p_exam_slug, p_request_key, p_answers, p_duration_seconds? }` | ตรวจข้อสอบระดับสูง (รองรับทั้งเลือก 1 ข้อและ GRE 2 คำตอบ) แบบ idempotent คืน `score`, `accuracyPercent`, `estimatedCefr`, `skills`, `feedback` และ `distractorRationales` หลังส่งเท่านั้น |
| `get_advanced_exam_history`, ไม่ส่ง args | ประวัติการสอบระดับสูงของผู้เรียนปัจจุบันแยกตาม `auth.uid()` |
| `get_learner_hub`, ไม่ส่ง args | `{ displayName, equippedItem, coins, items, quests }` สำหรับ Profile, Closet และ Daily Quests รุ่น B (ลง Supabase dev และผ่าน hosted smoke test แล้ว) |
| `update_profile_name`, `{ p_display_name }` | อัปเดตชื่อแสดง 1–40 ตัวอักษรและคืน `get_learner_hub` |
| `equip_closet_item`, `{ p_item_slug }` | สวมชุดเริ่มต้นหรือชุดที่เป็นเจ้าของ คืน `get_learner_hub` |
| `buy_closet_item`, `{ p_item_slug, p_request_key }` | หักเหรียญและปลดล็อกชุดใน transaction เดียวแบบ idempotent โดยไม่กระทบ EXP |
| `claim_daily_quest`, `{ p_quest_slug, p_request_key }` | ตรวจการส่งบทเรียนวันนี้ตามเวลา `Asia/Bangkok` แล้วให้เหรียญครั้งเดียวต่อวันแบบ idempotent |

สร้าง `crypto.randomUUID()` หนึ่งครั้งต่อการส่งหนึ่งชุด เก็บ UUID กับคำตอบเดิมถ้าเครือข่ายขาดหรือกดซ้ำ ครั้งที่ลองฝึกใหม่ใช้ UUID ใหม่ คีย์เดิม+เนื้อหาเดิมจะคืนผลเดิม (รวม `xpAward` เดิม): ใช้ยอดจาก `learning_overview` ไม่บวกค่าจาก receipt เข้ายอดแสดงผลเอง คีย์เดิมแต่เปลี่ยนข้อมูลได้ `22023`; ไม่ได้เข้าสู่ระบบจะไม่ได้สิทธิ์เรียก RPC การเล่นซ้ำไม่เพิ่ม EXP: ครั้งแรกได้ +20 เมื่อจบ +5 ต่อข้อถูก และ +30 เมื่อถูกทั้งหมด ตามกติกา MVP ที่ล็อกการรับรางวัลต่อบท

## รันและส่งมอบ

```bash
npm ci --ignore-scripts
npm test
```

ชุดทดสอบ `npm test` ใช้ PostgreSQL ผ่าน PGlite และตั้ง `auth.uid()`/roles สำหรับทดสอบ SQL ในเครื่อง ไม่ใช่การทดสอบ JWT, PostgREST, Storage หรือเครือข่ายหลาย session บน Supabase

ทดสอบการส่งพร้อมกันเพิ่มเติมด้วย `VOCABENG_TEST_PGPORT=<port> node backend/tests/backend-concurrency.mjs` ใน Bash โดยใช้ PostgreSQL **cluster ทดสอบที่แยกจากข้อมูลจริง** บน `127.0.0.1` และ role ทดสอบ `vocabeng_test` ที่สร้างฐานข้อมูลและ roles ได้ สคริปต์สร้างฐานข้อมูลชื่อสุ่ม โหลด migration แล้วลบเฉพาะฐานข้อมูลนั้นเมื่อจบ ครอบคลุมทั้งส่ง UUID เดิมพร้อมกัน (ได้ receipt เดิม) และส่งคนละ UUID พร้อมกัน (ให้ EXP ครั้งเดียว)

### Supabase dev และเสียง Listening

โปรเจกต์ทดสอบ `dlzanvomievdgbtlsman` ลง migration ครบทั้ง **001–012** และอัปโหลดเสียงทั้งสองไฟล์แล้ว (ไม่ต้องรันซ้ำ):

| ไฟล์ Git | เวอร์ชันใน Supabase dev |
|---|---|
| `202612170001_learning.sql` | `20261217142117` |
| `202612170002_campus_content.sql` | `20261217142139` |
| `202612170003_lesson_audio.sql` | `20261217151404` |
| `202612170004_unit01_expansion.sql` | `20261217160310` |
| `202612170005_short_talks_audio.sql` | `20261217160314` |
| `202612170006_vocab_root_universe.sql` | `20261217170500` |
| `202612170007_advanced_exams.sql` | `20261217170510` |
| `202612180008_profile_closet_quests.sql` | `20261218113600` |
| `202612180009_berry_costumes.sql` | `20261219102500` |
| `202612190010_vocab_3000.sql` | `20261219102510` |
| `202612190011_advanced_exam_expansion.sql` | `20261219102520` |
| `202612190012_advanced_exam_80.sql` | `20261219105400` |

Supabase Management Tool ตั้งหมายเลขคนละชุดกับ git ต้องเทียบ migration history ก่อนเปิด deploy อัตโนมัติ อย่ารันซ้ำเพียงเพราะเลขต่างกัน

สำหรับ `short-talks.wav` ใช้วิธีเดียวกันหลังลง migration `004`/`005` และอัปโหลดเสียงใหม่จาก branch นี้

`audioPath` เป็นชื่อไฟล์ ไม่ใช่ URL: หลังเข้าสู่ระบบ Frontend ใช้ `supabase.storage.from('lesson-audio').createSignedUrl(audioPath, 900)` แล้วใช้ `signedUrl` กับ `<audio>` เมื่อโหลดไม่สำเร็จให้กดลองใหม่และขอ URL ใหม่ ใช้ได้ทั้ง client หรือ server ที่ส่ง session ของผู้เรียนเอง ไม่ต้องใช้ service role และไม่เก็บลิงก์แบบใช้ร่วมกันข้ามผู้ใช้ URL มีอายุ และใช้ได้โดยผู้ถือ URL จนหมดอายุ ไฟล์ [campus-calls.wav](../backend/fixtures/audio/campus-calls.wav) เป็นเสียงสังเคราะห์สำหรับทดสอบ ตรงตาม Transcript ในฐานข้อมูล ไม่ใช่เสียงข้อสอบจริง หากเปลี่ยนไฟล์ให้ตรวจการออกเสียงและคำถามซ้ำ

### Hosted smoke test

```bash
node backend/tests/hosted-smoke.mjs
```

รันจาก root เฉพาะ Supabase **โปรเจกต์ทดสอบที่ได้รับอนุญาต** หลังตั้งตัวแปร `VOCABENG_DEV_REF`, `VOCABENG_DEV_URL`, `VOCABENG_PUBLISHABLE_KEY` และ `VOCABENG_TEST_ADMIN_KEY` ผ่านสภาพแวดล้อมที่ปลอดภัย ห้ามใส่ admin key ใน `frontend/.env.local`, log, Git หรือแชต สคริปต์สร้างผู้เรียนชั่วคราวสองราย (ไม่ส่งอีเมล) ล็อกอินด้วย publishable key แล้วลบบัญชีและข้อมูลของบัญชีทดลองหลังจบ

ผลทดสอบล่าสุดบน hosted dev (`dlzanvomievdgbtlsman`) ผ่านครบทั้ง `001`–`007`: Auth สองบัญชี, Unit 01 4 บทเรียน, WAV ทั้ง 2 ไฟล์ผ่าน signed URL, Root Word Universe (`006`), ข้อสอบระดับสูง B2–C2 (`007`), การแยกผลข้ามบัญชี, การปฏิเสธ guest และลบบัญชีทดสอบทั้ง 2 บัญชีออกเรียบร้อย; ยังเหลือการเชื่อมต่อหน้า UI ใน Next.js และทดสอบบนมือถือจริง

## สถานะฝั่ง Backend ตามรอบ

| สัปดาห์ | ผลที่มี | งานร่วมที่เหลือ |
|---|---|---|
| 1–2 | ERD, schema, ข้อมูลแบบฝึกสองบทและสัญญา RPC | ทีมทวนข้อกำหนดรายวิชาและอนุมัติเสียงที่จะใช้จริง |
| 3–4 | Supabase Auth และ Grammar ผ่าน hosted smoke | เพื่อนเชื่อมหน้า Login และ Map |
| 5–6 | Listening, signed WAV, Transcript, Mistake Review และ EXP ผ่าน hosted smoke | ทดสอบ player, การหมดอายุของลิงก์ และเครือข่ายขาดผ่าน UI |
| 7–8 | RPC คืนผลถูก/ทั้งหมดรายทักษะ | หน้า Dashboard และการทดสอบเกมไม่กระทบผลเรียน |
| 9–10 | มี SQL tests, native concurrency และ hosted smoke | ทดสอบครบเส้นทางบนเว็บและอุปกรณ์จริง |
| 11–12 | มีเกณฑ์ปล่อยรุ่น | เก็บ UAT และ sign-off ก่อนเปิดให้เพื่อน |

ไม่รวม Placement, Mock Exam, Streak, Shop หรือการย้ายเกมและ Canvas ใน branch นี้