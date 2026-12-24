# Berry Island — คู่มือพรีเซนต์ VocabEng

**โพยวันนี้ 24 ธันวาคม 2026** เปิด [เฉลยครบ 9 บท พร้อมเหตุผลและบทฟัง](berry-island-daily-answers.md) บนจอส่วนตัว หรือดูโพยย่อในหัวข้อ 1

**นำเสนอ 25 ธันวาคม 2026 · 5 นาที · อัปเดต 24 ธันวาคม 2026** คู่มือนี้อ้างอิงรุ่นแผนที่เดียว ก่อนสาธิตให้ตรวจว่าเว็บออนไลน์แสดงรุ่นเดียวกับในเครื่อง

**เปิดก่อนขึ้นจอ** ใช้ <http://127.0.0.1:3001/> ในโปรไฟล์แยก กด **Demo Login → ดูแผนที่บทเรียน** ตรวจว่ามีแท็บ UNIT 01 และ UNIT 02 และกดด่านบนเกาะแล้วเห็นข้อ 1/10 หากเปิดไม่ได้ ดูหัวข้อ 2

**ทางลัดในเครื่อง** เดโม <http://127.0.0.1:3001/#unit01> · วัดระดับ <http://127.0.0.1:3001/#placement> · [แผนและข้อจำกัด](berry-island-7-phases.md)

## เปิดไฟล์ไหนเมื่ออาจารย์ถามถึงหน้าที่เห็น

กดชื่อไฟล์ในตารางเพื่อเปิดโค้ด หรือใช้ Ctrl+P ใน VS Code แล้วพิมพ์ชื่อไฟล์ โค้ดหน้าจอส่วนใหญ่อยู่ใน `frontend/src/features/learning/` ส่วนหน้าแรกอยู่ใน `frontend/src/app/` หัวข้อ 3 มีรายการกิจกรรมย่อยและหัวข้อ 4 มีลำดับเปิดโค้ดขณะสาธิต

| หน้าที่เห็นหรือปุ่มที่กด | ไฟล์ที่แสดงหน้าจอ | ถ้าจะอธิบายการทำงาน ให้เปิดต่อที่ |
|---|---|---|
| เข้าสู่ระบบ สมัครสมาชิก และ Demo Login | [app/page.tsx](../frontend/src/app/page.tsx) ส่งต่อไป [app/home.tsx](../frontend/src/app/home.tsx) | ค้น `StudyPlanProvider` ใน home.tsx เพื่อดูการแยกเดโมและบัญชี |
| แถบเมนู 5 ปุ่ม | [learning-nav.tsx](../frontend/src/features/learning/learning-nav.tsx) แสดงชื่อและไอคอน | [learning-map.tsx](../frontend/src/features/learning/learning-map.tsx) ใช้ `view` ในเดโม ส่วน [live.tsx](../frontend/src/features/learning/live.tsx) ใช้ `page` ในบัญชี |
| หน้าหลักและตัวละคร Berry | [island-home.tsx](../frontend/src/features/learning/island-home.tsx) และ [island-home.module.css](../frontend/src/features/learning/island-home.module.css) | [berry.tsx](../frontend/src/features/learning/berry.tsx) เรียกฉากใน [berry-scene.ts](../frontend/src/features/learning/berry-scene.ts) |
| หน้าหลัก → เส้นทางฝึกภาษา Exit Exam / TOEIC | [trail-map.tsx](../frontend/src/features/learning/trail-map.tsx) ค้น `TrailMap` | [trail.ts](../frontend/src/features/learning/trail.ts) จัดโจทย์และคำนวณหัวใจที่ฟื้นคืน บทอ่านอยู่ใน [trail-stories.ts](../frontend/src/features/learning/trail-stories.ts) และ [trail-reading.ts](../frontend/src/features/learning/trail-reading.ts) |
| ห้องเรียนและฝึกฝน | [activity-page.tsx](../frontend/src/features/learning/activity-page.tsx) ค้น `ActivityPage` | ค่า `classroom` และ `training` เลือกหน้าที่แสดง ส่วน `playing` เลือกกิจกรรมที่เปิดซ้อน |
| แผนที่บทเรียน → UNIT 01 หรือ 02 → กดด่าน | [unit-daily-panel.tsx](../frontend/src/features/learning/unit-daily-panel.tsx) ค้น `UnitDaily` และ [map.module.css](../frontend/src/features/learning/map.module.css) ค้น `.node` | [unit-daily.ts](../frontend/src/features/learning/unit-daily.ts) เลือกข้อและกำหนดวันไทย ส่วน [unit-daily-bank.ts](../frontend/src/features/learning/unit-daily-bank.ts) สร้างโจทย์ ตัวเลือก และเฉลย |
| แบบฝึกบทเรียนหลักและหน้าตรวจคำตอบ | เดโม [practice.tsx](../frontend/src/features/learning/practice.tsx) · บัญชี [live-exercise.tsx](../frontend/src/features/learning/live-exercise.tsx) | เดโมอ่าน [catalog.ts](../frontend/src/features/learning/catalog.ts) และเก็บผลผ่าน [demo.ts](../frontend/src/features/learning/demo.ts) ส่วนบัญชีเรียก [rpc.ts](../frontend/src/features/learning/rpc.ts) |
| ฝึกฝน → Flashcards คำศัพท์ | [exam-flashcards.tsx](../frontend/src/features/learning/exam-flashcards.tsx) และ [flip-card.tsx](../frontend/src/features/learning/flip-card.tsx) | [exam-vocabulary.ts](../frontend/src/features/learning/exam-vocabulary.ts) ให้ชุดคำศัพท์ ส่วน [card-review.ts](../frontend/src/features/learning/card-review.ts) คำนวณวันทวน |
| ห้องสอบ | [exam-center.tsx](../frontend/src/features/learning/exam-center.tsx) ค้น `ExamCenter` | เดโมวัดระดับและสอบจำลองใน [exam.tsx](../frontend/src/features/learning/exam.tsx) ส่วนบัญชีเปิดข้อสอบผ่าน [live.tsx](../frontend/src/features/learning/live.tsx) และ [live-exercise.tsx](../frontend/src/features/learning/live-exercise.tsx) |
| ผลเรียน | เดโม [hub.tsx](../frontend/src/features/learning/hub.tsx) · บัญชี [live-dashboard.tsx](../frontend/src/features/learning/live-dashboard.tsx) ทั้งคู่เรียก [progress-summary.tsx](../frontend/src/features/learning/progress-summary.tsx) | [daily-report.tsx](../frontend/src/features/learning/daily-report.tsx) คำนวณเป้าวันนี้ กราฟ 7/30 วัน และบทแนะนำ ส่วน `VocabularySummary` อยู่ใน [progress-summary.tsx](../frontend/src/features/learning/progress-summary.tsx) |

**จำให้แม่นก่อนพูด** ด่านรายวันบนเกาะเปลี่ยนโจทย์ตอนเที่ยงคืนไทย ส่วนเส้นทาง Exit Exam / TOEIC มีหัวใจและปลดล็อกด่านต่อเนื่อง ขณะที่บทเรียนหลักเก็บผลสะสม เช่น 9/9 บท ตัวเลขทั้งสามส่วนตอบคนละคำถาม

## 1. โพยพูดหน้าห้อง

> สวัสดีครับ วันนี้ผมจะพาดู Berry Island เว็บฝึกภาษาอังกฤษสำหรับนักศึกษาที่เตรียม Exit Exam และ TOEIC ครับ เราเริ่มจากปัญหาง่าย ๆ ว่า ถ้าเรียนจบสองบทแล้ว พรุ่งนี้กลับมาจะเรียนอะไรต่อ ผมจะลองตอบผิดหนึ่งข้อ ปิดหน้า แล้วกลับมาให้ดูว่าเว็บจำอะไรไว้ และเราจะใช้ข้อที่ผิดเพื่อเรียนต่ออย่างไรครับ

| เวลา | สาธิต | พูดประกอบ |
|---|---|---|
| 0:00–0:35 | เปิดหน้าแรก กด Demo Login เลื่อนถึง **เส้นทางฝึกภาษา** | “รอบนี้ใช้ข้อมูลตัวอย่างเพื่อให้ทุกคนเห็นตั้งแต่เริ่มต้น โดยไม่เปิดข้อมูลส่วนตัวของผู้เรียนครับ” |
| 0:35–1:05 | ชี้ KMITL Exit Exam และ TOEIC เลือก KMITL Exit Exam ระดับพื้นฐาน ชี้รูปกุญแจด่าน 11 | “แต่ละเป้าหมายมี 20 ด่าน ผ่าน 10 ด่านแรกจึงไปฝึกตีความในระดับสองได้ ส่วนเมนูพื้นฐานกับท้าทายใช้เลือกความช่วยเหลือครับ” |
| 1:05–1:45 | กด **เริ่มฝึก ด่าน 1** เลือกคำที่ไม่ใช่ “หลักฐาน” กด **ตรวจคำตอบ** ให้เห็นเฉลยและหัวใจลดเหลือ 4 จาก 5 | “Evidence แปลว่าหลักฐาน ตัวอย่างคือ The article provides evidence for this claim. บทความนี้ให้หลักฐานสนับสนุนข้อกล่าวอ้างนี้ครับ” |
| 1:45–2:15 | กดข้อต่อไป ปิดหน้าต่าง รีโหลด แล้วกด **เล่นต่อ ด่าน 1** | “ตอนนี้กลับมาข้อสอง หัวใจยังเท่าเดิม การรีโหลดไม่หักซ้ำ ทุกห้าชั่วโมงจะได้คืนหนึ่งดวง ถ้าหมดยังทวนฟรีได้ครับ” |
| 2:15–3:25 | ตอบข้อ 2–10 ตามโพย กดฟังข้อ 7 หรือกดอ่านแทนเสียง จากนั้นแก้ข้อ 1 ให้ถูกแล้วตรวจคำตอบ ถ้ายังมีปุ่มสรุปผลให้กดต่อ | “ด่านเดียวได้ฝึกทั้งคำศัพท์ การฟัง อ่าน และไวยากรณ์ เกณฑ์คือถูกครั้งแรกอย่างน้อยแปดในสิบแล้วแก้ข้อที่พลาดให้ครบ จึงจะผ่านครับ” |
| 3:25–4:00 | ชี้คะแนนครั้งแรก 9/10 และ +20 EXP กด **พักไว้ก่อน** ชี้ด่าน 2 ที่เปิดแล้ว | “คะแนนครั้งแรกยังอยู่แม้แก้ถูกแล้ว เราเก็บจุดเรียนต่อให้ ไม่บังคับเริ่มด่านใหม่ทันทีครับ” |
| 4:00–4:35 | เมนูห้องสอบ → **แหล่งฝึกจากมหาวิทยาลัยและ ETS** | “ห้องสอบแยกจากหัวใจ มีแบบฝึกที่ทีมสร้างและลิงก์ต้นฉบับจาก สจล. มข. ม.อ. และ ETS เอกสารโครงสร้างกับข้อสอบตัวอย่างมีป้ายแยกกันครับ” |
| 4:35–5:00 | กลับหน้าหลัก → ดูแผนที่บทเรียน → UNIT 02 → Past and future แล้วเปิดผลเรียน | “ที่เกาะนี้เราได้โจทย์ใหม่ทุกวันครับ แต่ละด่านมีสิบข้อ กราฟใช้คะแนนครั้งแรก จึงเล่นซ้ำเพื่อทบทวนได้โดยไม่ทำให้กราฟสูงขึ้นครับ” |

### โพยสำหรับคนสาธิตเท่านั้น

#### แผนที่บทเรียนวันนี้ · 24 ธันวาคม 2026

ระบบสุ่ม 10 ข้อต่อบทตอนเริ่มเล่นและสลับลำดับแต่ละรอบใหม่ ให้จับคู่จาก **ข้อความโจทย์** เพราะแม้เปิดวันเดียวกัน คนละเครื่องก็อาจได้คนละชุด กด Ctrl+F ในภาคผนวกแล้วค้นวลีที่จำเพาะ เช่น `Jane looks forward` สำหรับข้อฟังให้กด **อ่านแทนเสียง** แล้วเทียบประโยคเต็ม

| ด่าน | ตัวอย่างที่ใช้สังเกต | คำตอบของตัวอย่าง |
|---|---|---|
| [01 · Present simple](berry-island-daily-answers.md#lesson-1) | `Mina ___ the report every Friday.` | **writes** |
| [01 · Campus calls](berry-island-daily-answers.md#lesson-2) | ได้ยิน “let’s meet at the library instead” | **library** |
| [01 · Past simple](berry-island-daily-answers.md#lesson-3) | `Mina ___ the report yesterday.` | **wrote** |
| [01 · Short talks](berry-island-daily-answers.md#lesson-4) | ได้ยิน “Please move to the library instead” | **library** |
| [02 · Tenses in action](berry-island-daily-answers.md#lesson-5) | `Mina is ___ the report right now.` | **writing** |
| [02 · Past and future](berry-island-daily-answers.md#lesson-6) | `Tomorrow, Mina will ___ the report.` | **write** |
| [02 · Modals and conditionals](berry-island-daily-answers.md#lesson-7) | `Mina can ___ the report without help.` | **write** |
| [02 · Clauses and voice](berry-island-daily-answers.md#lesson-8) | `The report was ___ by Mina yesterday.` | **written** |
| [02 · Common errors](berry-island-daily-answers.md#lesson-9) | `Jane looks forward to ___ the worksheet.` | **printing** |

**ถ้าเลือก Past and future ตามบทสาธิต** ดูคำรอบช่องว่างแล้วเลือกกริยาตามตารางนี้ ครบทั้ง 10 รูปประโยค ลำดับบนจออาจต่างกัน

| คำใบ้ | รูปที่เลือก | ตัวอย่าง |
|---|---|---|
| will / are going to / Will + ประธาน / promised to | กริยารูปพื้นฐาน | write, check, choose, copy |
| was / will be | กริยาเติม -ing | taking, making |
| will have / had / had already | กริยาช่อง 3 | sent, prepared, printed |
| last Tuesday | กริยาช่อง 2 | reviewed |

#### บทเรียนหลักเดโม · 5 ข้อต่อบท

ใช้เมื่อเข้าจากปุ่มเริ่มไวยากรณ์หรือเริ่มฝึกฟัง ตรวจจาก [demo.ts](../frontend/src/features/learning/demo.ts) หากเห็นข้อ 1/10 ให้ใช้ตารางแผนที่ด้านบน

| ข้อ | Present simple | Campus calls |
|---|---|---|
| 1 | goes | At the library |
| 2 | study | At 8:15 |
| 3 | starts | Friday |
| 4 | eat | Her student card |
| 5 | has | Get coffee |

#### เส้นทางฝึกภาษา · ด่าน 1

ใช้กับ **KMITL Exit Exam ด่าน 1 รอบใหม่** เลือกตามข้อความ ตัวเลือกอยู่คนละตำแหน่งในแต่ละข้อ

| ข้อ | คำตอบ |
|---|---|
| 1–3 | หลักฐาน · compare · ข้อกำหนด |
| 4–6 | conclude · significant · หลักฐาน |
| 7 | The library · ห้องสมุดเปิดเก้าโมง ส่วนห้องอ่านหนังสือเปิดเจ็ดโมง |
| 8 | Thursday · วันพฤหัสบดีถูกจองเต็ม |
| 9–10 | อีกครั้ง · needs |
| แก้ข้อ 1 | หลักฐาน → ตรวจคำตอบ → ดูคะแนน 9/10 |

**ถ้าเหลือ 2 นาที** ทำถึงรีโหลดและเล่นต่อข้อ 2 แล้วเปิดห้องสอบ ปิดด้วยความต่างระหว่างบัญชีกับเดโม อย่าอ้างว่าผ่านด่านถ้ายังไม่ได้จบรอบ

## 2. เตรียมเครื่องก่อนพรีเซนต์

**สาธิตเสริม 30 วินาที** เปิดแผนที่บทเรียน → UNIT 02 → กดด่าน **Past and future** ตอบหนึ่งข้อแล้วปิด กดด่านเดิมที่ขึ้น **เล่นต่อ 1/10** เพื่อดูคำตอบเดิม เมื่อจบชุดให้ชี้ ✓ และคะแนนบนด่าน เปิด **ประวัติคะแนนรายวัน** ใต้เกาะเพื่อดูคะแนนดีที่สุดของแต่ละวัน

1. เปิด PowerShell ที่รากโปรเจกต์ ตรวจว่าอยู่บน `dev` แล้วลองเปิด <http://127.0.0.1:3001/> ถ้าเซิร์ฟเวอร์ยังไม่ทำงาน ให้รันคำสั่งนี้

```powershell
npm.cmd run dev -- --hostname 127.0.0.1 --port 3001
```

2. เปิดเทอร์มินัลค้างไว้และใช้ที่อยู่เดิมตลอดการสาธิต ถ้าต้องเปลี่ยนพอร์ต ให้เปลี่ยนลิงก์ที่เปิดตามด้วย เพราะเบราว์เซอร์เก็บผลเดโมแยกตามที่อยู่และพอร์ต
3. เปิด Chrome โปรไฟล์แยกสำหรับเดโม เตรียม ทางลัดเดโม <http://127.0.0.1:3001/#unit01> และ วัดระดับ <http://127.0.0.1:3001/#placement> ก่อนเริ่ม ถ้าซ้อมในโหมดไม่ระบุตัวตน ให้ปิดทุกหน้าต่างในโหมดนั้นแล้วเปิดใหม่เพื่อเริ่มด้วยข้อมูลว่าง ห้ามใช้ปุ่มล้างผลกับข้อมูลที่ต้องการเก็บ
4. ถ้าจะสาธิตบัญชี ให้เข้าบัญชีทดสอบในโปรไฟล์อื่นก่อนต่อจอ ตรวจแท็บ UNIT 01/02 หลีกเลี่ยงการเปิดโปรไฟล์ อีเมล ไฟล์ตั้งค่า หรือรหัสผ่านบนจอ ไม่ส่งคำตอบจากบัญชีส่วนตัวเพียงเพื่อสาธิต
5. ทดสอบลำโพงที่ ฝึกฝน → Flashcards คำศัพท์ → TOEIC → **ฟังเสียงอ่าน** บัตรคำใช้ไฟล์เสียงในเว็บ กดซ้ำเพื่อฟังจากต้นคำได้ สำหรับข้อฟังในด่านใช้ **อ่านแทนเสียง** ได้ ถ้า Supabase ใช้ไม่ได้ให้กลับไปโปรไฟล์เดโมที่เปิดรอไว้ หรือใช้ด่านในเครื่องใต้ปุ่ม **ลองใหม่**

### อธิบาย Backend ใน 30 วินาที

**ถ้าถูกถามเรื่องเล่นต่อข้ามเครื่อง** “เราทดสอบต้นแบบซิงก์กับ SQL ในเครื่องโดยใช้ Chrome สองบริบทที่เก็บข้อมูลแยกกันแล้วครับ เริ่มที่เครื่องแรกแล้วไปทำต่อข้อสองได้ เหลือหัวใจสี่ดวงเหมือนเดิม พอผ่านด่านแล้วกลับมาดูที่เครื่องแรกก็เห็น 20 EXP แต่เวอร์ชันเดโมวันนี้ยังเก็บด่านในเครื่อง รอทีมตรวจบนระบบทดสอบจริงครับ” ดู [แผนทดสอบ Beta](berry-beta.md)

> “หน้าเว็บใช้ Supabase Auth ระบุตัวผู้เรียน เรียก learning_overview เพื่ออ่านผล และ get_lesson เพื่อรับโจทย์ เมื่อส่งคำตอบ submit_lesson จะตรวจและบันทึกในฐานข้อมูล เราทดสอบ Chrome กับ SQL ของทีมในฐานทดสอบ โดยจำลองการยืนยันตัวตน ส่วนบนเซิร์ฟเวอร์จริงตรวจว่าผู้เยี่ยมชมอ่านผลเรียนไม่ได้ครับ”


## 3. แต่ละหน้าใช้ทำอะไร และโค้ดอยู่ที่ไหน

กดชื่อไฟล์เพื่อเปิดโค้ดได้เลย เมนูทั้งห้าสลับหน้าจอภายในหน้าเดียว จึงไม่ได้มี URL เช่น /training หรือไฟล์ page.tsx แยกทุกเมนู หน้าฝึกบางอย่างเป็นหน้าต่างซ้อนที่เปิดจากหลายจุด

### จุดเข้าและหน้าหลัก

| หน้า | ทำอะไรและใช้อย่างไร | ไฟล์หลัก |
|---|---|---|
| เข้าสู่ระบบ / สมัครสมาชิก | เลือก Demo Login เพื่อทดลอง หรือกรอกอีเมลและรหัสผ่านเมื่อใช้ระบบบัญชี เลือกผู้เรียนใหม่เพื่อวัดระดับ | [page.tsx](../frontend/src/app/page.tsx) เรียก [home.tsx](../frontend/src/app/home.tsx) และ [Supabase client](../frontend/src/lib/supabase/client.ts) |
| เมนูหลัก | เลือก หน้าหลัก ห้องเรียน ฝึกฝน ห้องสอบ หรือผลเรียน ระบบเน้นเมนูที่เปิดอยู่ | [learning-nav.tsx](../frontend/src/features/learning/learning-nav.tsx) แสดงปุ่ม · [learning-map.tsx](../frontend/src/features/learning/learning-map.tsx) คุมเดโม · [live.tsx](../frontend/src/features/learning/live.tsx) คุมบัญชี |
| หน้าหลัก Berry Island | ดูคำต้อนรับและบทแนะนำ กดเริ่มเรียน เรียนต่อ หรือดูแผนที่ หากมีข้อผิดจะแนะนำทักษะที่ควรทวน | [island-home.tsx](../frontend/src/features/learning/island-home.tsx) · [island-home.module.css](../frontend/src/features/learning/island-home.module.css) · [berry.tsx](../frontend/src/features/learning/berry.tsx) · [berry-scene.ts](../frontend/src/features/learning/berry-scene.ts) |
| เส้นทางฝึกภาษา | เลือกเป้าหมายและด่าน ฝึก 10 ข้อ บันทึกในเครื่องและทวนฟรีได้ | [trail-map.tsx](../frontend/src/features/learning/trail-map.tsx) คุมหน้าจอ จุดเซฟและหัวใจ · [trail.ts](../frontend/src/features/learning/trail.ts) จัดข้อและฟื้นหัวใจ · [trail-stories.ts](../frontend/src/features/learning/trail-stories.ts) บทอ่านและฟัง |
| แผนเรียนวันนี้ | ตั้งเป้าหมาย Exit Exam หรือ TOEIC เลือก 5/10/15 นาที เทียบเป็น 1/2/3 กิจกรรม กดชื่อกิจกรรมเพื่อฝึก ปรับแผนได้ | [daily-plan.tsx](../frontend/src/features/learning/daily-plan.tsx) จัดลำดับ · [study-plan.tsx](../frontend/src/features/learning/study-plan.tsx) เก็บแผนและสถานะ |
| คำศัพท์รอทบทวน | แถบปรากฏเมื่อถึงวัน กดเริ่มทวนเลย จะหยิบชุดที่ตรงเป้าหมายก่อน สูงสุด 8 ใบต่อรอบ | [daily-plan.tsx](../frontend/src/features/learning/daily-plan.tsx) · [card-review.ts](../frontend/src/features/learning/card-review.ts) · [exam-flashcards.tsx](../frontend/src/features/learning/exam-flashcards.tsx) |

### ห้องเรียนและบทเรียน

| หน้า | ทำอะไรและใช้อย่างไร | ไฟล์หลัก |
|---|---|---|
| ห้องเรียน | เลือกแผนที่ ไวยากรณ์ รากศัพท์ หรือ Flashcards ในเดโมมีทางลัดฝึกฟังด้วย | [activity-page.tsx](../frontend/src/features/learning/activity-page.tsx) |
| แผนที่บทเรียน | เดโมและบัญชีใช้เกาะเดียวกัน สลับ UNIT 01 มี 4 ด่าน หรือ UNIT 02 มี 5 ด่าน กดด่านเพื่อเริ่ม 10 ข้อหรือเล่นต่อ | [unit-daily-panel.tsx](../frontend/src/features/learning/unit-daily-panel.tsx) · [map.module.css](../frontend/src/features/learning/map.module.css) · [unit-daily-bank.ts](../frontend/src/features/learning/unit-daily-bank.ts) · [unit-daily.ts](../frontend/src/features/learning/unit-daily.ts) |
| บทเรียนหลัก | ในเดโมมี Present simple และ Campus calls เข้าจากปุ่มเริ่มไวยากรณ์หรือฝึกฟัง ส่วนบัญชีใช้ปุ่มเริ่มเรียนหรือทบทวนบทเรียนหลัก | [learning-map.tsx](../frontend/src/features/learning/learning-map.tsx) · [catalog.ts](../frontend/src/features/learning/catalog.ts) · [live.tsx](../frontend/src/features/learning/live.tsx) · [live-exercise.tsx](../frontend/src/features/learning/live-exercise.tsx) |
| ไวยากรณ์ | เดโมเปิดบท Present simple เลือกคำกริยาตามประธาน ส่วนบัญชีมีคู่มือกฎและตัวอย่างให้เปิดอ่าน | [practice.tsx](../frontend/src/features/learning/practice.tsx) · [study-guide.tsx](../frontend/src/features/learning/study-guide.tsx) · [live-exercise.tsx](../frontend/src/features/learning/live-exercise.tsx) |
| ฝึกฟัง | เปิด Campus calls เล่นเสียง ฟังซ้ำ ปรับความเร็วแล้วเลือกคำตอบ | [practice.tsx](../frontend/src/features/learning/practice.tsx) · [live-exercise.tsx](../frontend/src/features/learning/live-exercise.tsx) |
| เฉลยหลังส่ง | ทำครบแล้วตรวจคำตอบ เลือกดูรายข้อ เปรียบเทียบคำตอบ และเปิดฝึกอีกครั้ง | [practice.tsx](../frontend/src/features/learning/practice.tsx) ส่วน Report · [demo.ts](../frontend/src/features/learning/demo.ts) · [hub.tsx](../frontend/src/features/learning/hub.tsx) · [live-exercise.tsx](../frontend/src/features/learning/live-exercise.tsx) |
| รากศัพท์ | ห้องเรียน → รากศัพท์ 3D ในเดโม ค้นคำ เลือกคำในกลุ่ม หมุนมุมมอง ดูส่วนประกอบและบันทึกคำ ฝั่งบัญชีใช้ข้อมูลผ่าน API | [words.tsx](../frontend/src/features/learning/words.tsx) · [word-globe.tsx](../frontend/src/features/learning/word-globe.tsx) · [demo-families.ts](../frontend/src/features/learning/demo-families.ts) · [live-vocabulary.tsx](../frontend/src/features/learning/live-vocabulary.tsx) · [root-explorer.tsx](../frontend/src/app/playground/roots/root-explorer.tsx) |

### ฝึกฝนและหน้าต่างกิจกรรม

| กิจกรรม | วิธีใช้และผลที่ได้ | ไฟล์หลัก |
|---|---|---|
| เรียงประโยค | อ่านโจทย์ไทย แตะคำอังกฤษตามลำดับ แตะคำที่เลือกแล้วเพื่อเอาออก จากนั้นตรวจคำตอบ 3 ข้อ | [island-home.tsx](../frontend/src/features/learning/island-home.tsx) ส่วน SentencePractice · [activity-page.tsx](../frontend/src/features/learning/activity-page.tsx) |
| แปลประโยค | อ่านประโยค เลือกคำแปลไทยหรืออังกฤษ แล้วตรวจพร้อมเหตุผล 5 ข้อ | [language-drill.tsx](../frontend/src/features/learning/language-drill.tsx) |
| ฟังแล้วพิมพ์ | ฟังช้าหรือปกติ พิมพ์สิ่งที่ได้ยิน แล้วตรวจเทียบประโยค 5 ข้อ | [language-drill.tsx](../frontend/src/features/learning/language-drill.tsx) |
| ฝึกพูด | ฟังตัวอย่าง อนุญาตไมโครโฟน อัดเสียงแล้วฟังเปรียบเทียบด้วยตัวเอง ไม่มีคะแนนออกเสียงอัตโนมัติ | [speaking.tsx](../frontend/src/features/learning/speaking.tsx) |
| ฝึกเขียน | เลือกเขียนตามโครงสร้าง แต่งจากศัพท์ หรือแก้ประโยคผิด ชุดละ 3 ข้อ ใช้คำใบ้แล้วเปรียบเทียบตัวอย่าง | [writing.tsx](../frontend/src/features/learning/writing.tsx) |
| Flashcards คำศัพท์ | เปิดจากห้องเรียนหรือฝึกฝน เลือกชุดสอบ แตะบัตรหรือกด Enter เมื่อโฟกัสอยู่บนบัตร พลิกกลับได้ ฟังเสียงและประเมินความจำ | [exam-flashcards.tsx](../frontend/src/features/learning/exam-flashcards.tsx) · [flip-card.tsx](../frontend/src/features/learning/flip-card.tsx) · [flip-card.module.css](../frontend/src/features/learning/flip-card.module.css) |
| คลังศัพท์และวันทวน | ชุดสอบละ 50 คำ รวม 100 คำ เมื่อจำได้ตามกำหนด เว้น 1, 3, 7, 14 และ 30 วัน ถ้าลืม ทวนท้ายรอบและนัดวันถัดไป | [exam-vocabulary.ts](../frontend/src/features/learning/exam-vocabulary.ts) · [card-review.ts](../frontend/src/features/learning/card-review.ts) |
| บัตรคำรากศัพท์ | ในเดโมเลือกบัตรคำ กรองทั้งหมด ที่บันทึก หรือยังจำไม่ได้ พลิกดูความหมายและประเมิน แยกจากชุดสอบ 100 คำ | [words.tsx](../frontend/src/features/learning/words.tsx) ส่วน Flashcards · [workspace.ts](../frontend/src/features/learning/workspace.ts) · [live-vocabulary.tsx](../frontend/src/features/learning/live-vocabulary.tsx) |
| ทบทวนข้อผิดพลาด | เลือก Grammar, Listening หรือทั้งหมด ฝึกเฉพาะข้อผิด ดูคำอธิบายและทวนซ้ำได้ | [smart-review.tsx](../frontend/src/features/learning/smart-review.tsx) · [hub.tsx](../frontend/src/features/learning/hub.tsx) · [live.tsx](../frontend/src/features/learning/live.tsx) |
| ฝึกต่อ / เริ่มใหม่ | เปิดแบบฝึกเดิมในแท็บเดิม เลือกฝึกต่อเพื่อกู้คำตอบ หรือเริ่มใหม่เพื่อล้างร่างชุดนั้น | [round.tsx](../frontend/src/features/learning/round.tsx) · [learning-session.ts](../frontend/src/features/learning/learning-session.ts) |

### ห้องสอบ ผลเรียน และเครื่องมือผู้เรียน

| หน้า | วิธีใช้และผลที่ได้ | ไฟล์หลัก |
|---|---|---|
| ห้องสอบ | เปิดฝึกตามเป้าหมาย เลือก Exit Exam หรือ TOEIC ทำชุดสั้นแล้วดูผล หรือขยายแหล่งฝึกจากมหาวิทยาลัยและ ETS | [exam-center.tsx](../frontend/src/features/learning/exam-center.tsx) ส่วน ExamCenter และ MiniTest |
| วัดระดับ / จำลองการสอบ | ในเดโมเลือกชุด ตอบและยืนยันทีละข้อ ส่งแล้วดูผลและเฉลย ชุดจำลองแสดงเวลาโดยไม่จำกัดเวลา | [exam.tsx](../frontend/src/features/learning/exam.tsx) · [exam-center.tsx](../frontend/src/features/learning/exam-center.tsx) ส่วน DemoExams · [hub.tsx](../frontend/src/features/learning/hub.tsx) |
| Advanced Exam ในบัญชี | เลือกชุดสอบที่มีข้อมูล เลือกคำตอบตามจำนวนที่โจทย์กำหนด ส่งและดูผลหรือประวัติ | [live.tsx](../frontend/src/features/learning/live.tsx) · [live-exercise.tsx](../frontend/src/features/learning/live-exercise.tsx) · [rpc.ts](../frontend/src/features/learning/rpc.ts) |
| ผลเรียน → เป้าหมายวันนี้ | แผน 5/10/15 นาทีให้เป้า 1/2/3 ชุดตามลำดับ บทเดิมจบซ้ำในวันเดียวกันนับครั้งเดียว | [study-plan.tsx](../frontend/src/features/learning/study-plan.tsx) · [daily-report.tsx](../frontend/src/features/learning/daily-report.tsx) |
| ผลเรียน → ความแม่นยำและกราฟ | เลือก 7 หรือ 30 วันเพื่อเปลี่ยนช่วงกราฟ ส่วน Grammar และ Listening ใช้ 30 วันเสมอ ต้องมีอย่างน้อย 20 ข้อต่อทักษะจึงแสดงเปอร์เซ็นต์ | [daily-report.tsx](../frontend/src/features/learning/daily-report.tsx) · [unit-daily-panel.tsx](../frontend/src/features/learning/unit-daily-panel.tsx) |
| ผลเรียน → ผลสะสม | ดูจำนวนบทหลักที่ทำแล้ว คะแนนรายทักษะของบทหลัก และด่านสะสม | [progress-summary.tsx](../frontend/src/features/learning/progress-summary.tsx) · [trail-map.tsx](../frontend/src/features/learning/trail-map.tsx) ส่วน `TrailStats` |
| คำศัพท์ของฉัน | เลื่อนในผลเรียน ดูจำนวนฝึกแล้วจาก 100 คำ จำได้จากการประเมินล่าสุด และถึงวันทวน แยกตามชุดสอบ คำที่จำได้อาจถึงวันทวนอีกครั้ง | [progress-summary.tsx](../frontend/src/features/learning/progress-summary.tsx) ส่วน VocabularySummary · [card-review.ts](../frontend/src/features/learning/card-review.ts) |
| ภารกิจและ Streak | เดโมเปิดผลเรียน → ภารกิจวันนี้ ดูเงื่อนไข รับ Coins เมื่อครบ และเปิดดู Streak หรือใช้สิทธิ์รักษาสถิติเมื่อมี | [community.tsx](../frontend/src/features/learning/community.tsx) · [workspace.ts](../frontend/src/features/learning/workspace.ts) · [live-dashboard.tsx](../frontend/src/features/learning/live-dashboard.tsx) ส่วนภารกิจบัญชี |
| โปรไฟล์และอันดับ | ในเดโมเปิดโปรไฟล์ แก้ชื่อแล้วบันทึก กดดูอันดับเพื่อดูตำแหน่งในข้อมูลตัวอย่าง | [hub.tsx](../frontend/src/features/learning/hub.tsx) · [community.tsx](../frontend/src/features/learning/community.tsx) · [live-dashboard.tsx](../frontend/src/features/learning/live-dashboard.tsx) ส่วนโปรไฟล์บัญชี |
| รางวัล ร้านค้า และตู้เสื้อผ้า | ดูรางวัล เปิดตู้เสื้อผ้า เลือกชุด ดูตัวอย่าง ตรวจ Coins และยืนยันแลกหรือสวมชุดที่มี | [community.tsx](../frontend/src/features/learning/community.tsx) · [dress.ts](../frontend/src/features/learning/dress.ts) · [costumes.ts](../frontend/src/features/learning/costumes.ts) · [live-dashboard.tsx](../frontend/src/features/learning/live-dashboard.tsx) |

### หน้าทดลองสำหรับทีมพัฒนา

- /playground <http://127.0.0.1:3001/playground> เปิดตัวอย่างแผนที่จาก [playground/page.tsx](../frontend/src/app/playground/page.tsx) สำหรับพรีเซนต์ให้ใช้ Demo Login เพื่อได้เส้นทางแบบฝึกครบกว่า
- /playground/components <http://127.0.0.1:3001/playground/components> ทดสอบปุ่ม ฟอร์ม หน้าต่าง และสถานะ UI จาก [components/page.tsx](../frontend/src/app/playground/components/page.tsx) และ [ชุด UI กลาง](../frontend/src/components/ui/index.tsx)
- /playground/roots <http://127.0.0.1:3001/playground/roots> ทดลองค้นคำและสำรวจต้นไม้รากศัพท์จาก [roots/page.tsx](../frontend/src/app/playground/roots/page.tsx) ใช้ข้อมูลตัวอย่าง อ่านรายละเอียดใน [แผน Root Word Universe V2](root-word-universe-v2.md)

## 4. ถ้าอาจารย์ขอให้เปิดโค้ด

เปิด VS Code แล้วกด Ctrl+P พิมพ์ชื่อไฟล์ ใช้ Ctrl+F ค้นชื่อฟังก์ชันตามลำดับนี้

### ตัวอย่างแรก กดด่านบนเกาะแล้วคะแนนไปไหน

1. เปิด [learning-map.tsx](../frontend/src/features/learning/learning-map.tsx) สำหรับเดโม หรือ [live.tsx](../frontend/src/features/learning/live.tsx) ฟังก์ชัน `Overview` สำหรับบัญชี ค้น `<UnitDaily` เพื่อชี้ว่าทั้งสองโหมดใช้แผนที่เดียวกัน
2. เปิด [unit-daily-panel.tsx](../frontend/src/features/learning/unit-daily-panel.tsx) ค้น `start(s)` ตรงปุ่มด่าน เมื่อกด ระบบค้นรอบของบทนั้นในวันนี้ ถ้าพบจะเปิดต่อ ถ้ายังไม่มีจึงสร้างชุดใหม่
3. เปิด [unit-daily.ts](../frontend/src/features/learning/unit-daily.ts) ค้น `thaiDay` และ `createRound` อธิบายการเปลี่ยนวันตามเวลาไทย เลี่ยงข้อที่เจอใน 7 วันล่าสุด และนำข้อผิดที่ถึงเวลาทวนกลับมาได้สูงสุด 2 ข้อ จากนั้นเปิด [unit-daily-bank.ts](../frontend/src/features/learning/unit-daily-bank.ts) ค้น `dailyItem` เพื่อดูโจทย์ 9 บท บทละ 100 ข้อ
4. กลับไป [unit-daily-panel.tsx](../frontend/src/features/learning/unit-daily-panel.tsx) ค้น `updated.first` และ `updated.best` ถ้าทำครั้งแรก 6/10 แล้วเล่นซ้ำได้ 9/10 ด่านแสดง 9/10 แต่กราฟยังใช้ 6/10 เมื่อข้ามเที่ยงคืน ✓ หายไป ประวัติเดิมยังอยู่ รอบที่เปิดค้างทำต่อได้โดยนับตามวันเริ่ม
5. เปิด [daily-report.tsx](../frontend/src/features/learning/daily-report.tsx) ค้น `recent`, `period` และ `recommended` เพื่อชี้ช่วงเวลาและการเลือกบทที่ควรทวน ประวัติเก่าที่มีเฉพาะคะแนนสูงสุดจะไม่ถูกนับเป็นครั้งแรก ดูหลักฐานใน [unit-daily.spec.ts](../frontend/tests/unit-daily.spec.ts)

**ถ้าถามถึงฐานข้อมูล** เปิด [rpc.ts](../frontend/src/features/learning/rpc.ts) ค้น `submit_lesson` แล้วเปิด [SQL บทเรียนหลัก](../database/supabase/migrations/202612170001_learning.sql) เพื่อดูการตรวจผลบทหลักในบัญชี ส่วนประวัติรายวันบนเกาะใช้ `storageKey` ใน [unit-daily.ts](../frontend/src/features/learning/unit-daily.ts) ยังไม่ซิงก์ข้ามอุปกรณ์

### ตัวอย่างที่สอง พลิกบัตรคำแล้วระบบนัดทวนอย่างไร

1. **ทางเข้าระบบ** เปิด [home.tsx](../frontend/src/app/home.tsx) ค้น LearningMap และ LiveLearning อธิบายว่าหนึ่งทางเข้ามีทั้งเดโมและโหมดบัญชี
2. **หน้าจอ** เปิด [activity-page.tsx](../frontend/src/features/learning/activity-page.tsx) ค้น ExamFlashcards เพื่อชี้ว่าปุ่มเรียกหน้าต่างฝึกอย่างไร
3. **การโต้ตอบ** เปิด [flip-card.tsx](../frontend/src/features/learning/flip-card.tsx) ค้น data-flipped แล้วเปิด [flip-card.module.css](../frontend/src/features/learning/flip-card.module.css) ค้น rotateY แสดงว่าการแตะเปลี่ยนสถานะและ CSS หมุนสองด้าน 180 องศา
4. **การคิดวันทวน** เปิด [card-review.ts](../frontend/src/features/learning/card-review.ts) ค้น rate และ intervals อธิบายว่าคำตอบของผู้เรียนเปลี่ยนวันทวนอย่างไร
5. **การแสดงผล** เปิด [progress-summary.tsx](../frontend/src/features/learning/progress-summary.tsx) ค้น VocabularySummary เพื่อชี้ว่าหน้าผลเรียนอ่านข้อมูลชุดเดียวกัน

## 5. คำถามที่อาจเจอ

**ข้อมูลเก็บที่ไหน?** เดโมใช้ข้อมูลในเบราว์เซอร์ ร่างบางแบบฝึกเก็บใน sessionStorage ของแท็บ ส่วนแผนและตารางทวนใช้ localStorage แยกตามขอบเขตผู้ใช้ โหมดบัญชีมีโค้ดเชื่อม Supabase ผ่าน [rpc.ts](../frontend/src/features/learning/rpc.ts) สำหรับข้อมูลเรียนและการส่งผล แต่ยังไม่ได้ยืนยันทุกเส้นทางบนบัญชีจริงและอุปกรณ์อื่น

**ใช้เทคโนโลยีอะไร?** หน้าเว็บใช้ Next.js, React และ TypeScript บัตรพลิกใช้ CSS 3D ส่วน Berry มีโค้ดแสดงโมเดลแยกใน [berry-scene.ts](../frontend/src/features/learning/berry-scene.ts) เสียงอ่านบัตรคำชุดสอบใช้ไฟล์ WAV ใน `frontend/public/pronunciation/` ก่อน หากเล่นไม่ได้จึงลองใช้เสียงสังเคราะห์ของเบราว์เซอร์ ดู [exam-flashcards.tsx](../frontend/src/features/learning/exam-flashcards.tsx)

**คะแนนเชื่อถือได้แค่ไหน?** แยกคะแนนโจทย์ที่มีเฉลยออกจากการกดจำได้เอง การฝึกพูดเป็นการอัดแล้วฟังเทียบ ชุดข้อสอบสั้นใช้ฝึกและยังไม่รับรองคะแนนสอบจริงหรือเกณฑ์ผ่านมหาวิทยาลัย

**ทำไมมี EXP สองชุด?** คะแนนบทเรียนของบัญชีมาจากฐานข้อมูล ส่วนแต้มเส้นทางคิดจากจำนวนด่านที่ผ่านในเบราว์เซอร์นี้ ด่านละ 20 EXP ทวนซ้ำไม่เพิ่มแต้ม ถ้าล้างข้อมูลเว็บไซต์จะเสียจุดเซฟในเครื่อง

**ข้อสอบมาจากไหน?** สถานการณ์ฝึกในด่านเป็นเนื้อหาที่สร้างขึ้นเพื่อฝึกภาษา เสียงอ่านสังเคราะห์ขึ้นกับอุปกรณ์ ส่วนห้องสอบมีลิงก์ไปยังเอกสารของสถาบัน ยังไม่มีหลักฐานว่ามีข้อสอบจริงครบทุกปีย้อนหลัง คะแนนฝึกใช้แทนผลสอบของสถาบันไม่ได้

**ทดสอบอะไรแล้ว?** ดู [ทดสอบการส่งคำตอบถึง SQL](../frontend/tests/sql-learning.spec.ts), [ทดสอบเส้นทาง](../frontend/tests/trail.spec.ts) และ [ผลแยกตามสภาพแวดล้อม](frontend-roadmap.md) การจำลองหน้าจอใน Chrome ยังไม่ครอบคลุมมือถือจริงและ Safari

**ต่อไปจะทำอะไร?** ตรวจคุณภาพภาษาและเสียงกับผู้สอน ทดสอบบัญชีจริง แล้วประสาน Backend เพื่อซิงก์ด่านข้ามเครื่องตาม [แผน 7 ช่วง](berry-island-7-phases.md)
