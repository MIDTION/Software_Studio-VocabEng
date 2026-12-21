# VocabEng — English Exit Exam

**[เปิดแผนทั้งหมด: ERD, ฟีเจอร์, FR/NFR, User Story, Architecture และงานทีม](docs/README.md)** · [โค้ดสำหรับพัฒนา](https://github.com/MIDTION/Software_Studio-VocabEng/tree/dev)

ใช้ `planning` สำหรับเอกสารและ `dev` สำหรับรวมงานก่อนออก PR ไป `main` รายการฟีเจอร์ระยะยาวด้านล่างไม่ใช่สถานะพร้อมเปิดใช้

โปรเจกต์ Software Studio สำหรับนักศึกษาที่เตรียมสอบภาษาอังกฤษก่อนจบการศึกษา เน้น **Grammar** และ **Listening** ผู้เรียนเลือกบทจากแผนที่ ฝึกโจทย์สั้น ๆ อ่านเหตุผลที่ตอบผิด แล้วกลับมาฝึกจุดอ่อนก่อนลองสอบแบบจับเวลา มี **Berry** หมีแดง 3D เป็นเพื่อนร่วมเรียน

**[Live demo](https://vocabeng-eight.vercel.app/)** · เลือก Demo Login เพื่อทดลองใช้งาน แผนด้านล่างรวมฟีเจอร์ที่ยังอยู่ระหว่างพัฒนา

[เปิด Figma](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs) · [ลองคลิก Prototype](https://www.figma.com/proto/hfe279wzdWK4DYPeFSupbs/VocabEng?node-id=2-2) · [เว็บรากศัพท์เดิม](https://vocab-eng-swart.vercel.app/) · [ซอร์สโปรเจกต์เดิม](https://github.com/Newtee0bit/VocabEng)

## Design preview — Berry Island

[แผนออกแบบและแบ่งงาน](docs/berry-island-plan.md) · [ไฟล์ต้นแบบ Learning Map](design/berry-island/index.html) (ดาวน์โหลดหรือเปิดจากเครื่องเพื่อทดลองคลิก)

ต้นแบบแสดง Unit 01 สองสถานะ: ผู้เรียนใหม่เริ่ม **Present simple** และผู้เรียนที่กลับมาเรียนต่อ **Campus calls** ใช้ธีม Berry ของทีม พร้อมภาพประกอบเกาะ 2.5D ส่วน 3D Globe, Mind Map และเกมคดีคำสุดท้ายจากเว็บเดิมเป็น **กิจกรรมเสริม** ที่วางแผนประเมินการนำกลับมาใช้ ไม่ใช่เงื่อนไขก่อนเรียนต่อ และยังไม่ได้ย้ายระบบมาในต้นแบบนี้

## เส้นทางการเรียน

1. **เข้าสู่ระบบ** เพื่อบันทึกผล ผู้เรียนใหม่ทำ Placement Test เพื่อเลือกจุดเริ่มต้น ส่วนผู้เรียนเดิมกลับไปเรียนต่อจากแผนที่
2. **เลือกบทเรียน** บน Learning Map แต่ละด่านแสดงทักษะ จำนวนข้อ เวลาฝึกโดยประมาณ และความคืบหน้า
3. **ฝึกและดูเฉลย** เมื่อส่งคำตอบแล้วจึงเปิดคำอธิบายหรือบทสนทนาพร้อมคำแปลได้ ข้อที่ผิดจะเข้า Mistake Review
4. **ทบทวน** ผ่านโจทย์ที่เคยพลาดหรือ Flashcards ที่บันทึกจากแผนผังรากศัพท์
5. **ลองสอบจับเวลา** แล้วดูผลแยกตามทักษะบน Dashboard เพื่อเลือกบทถัดไป

ตัวอย่างเช่น ผู้เรียนที่สับสนระหว่าง *eight fifteen* กับ *eight fifty* สามารถย้อนฟังช่วงที่พูดเวลา เทียบเสียงกับ Transcript แล้วกลับไปฝึกหัวข้อ Times & Numbers ได้ทันที

## ฟีเจอร์และหน้าจอ

| ส่วน | สิ่งที่ผู้เรียนทำได้ตามแผน |
| --- | --- |
| [Placement Test](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-1679) | วัดพื้นฐาน Grammar และ Listening พร้อมรับคำแนะนำบทเริ่มต้น |
| [Learning Map](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=2-64) | เลือกด่าน เรียนต่อ และดูเป้าหมาย EXP ประจำวัน |
| [Grammar](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=3-2) | เติมคำหรือเลือกคำตอบ อ่าน Answer Explanation พร้อมตัวอย่างเปรียบเทียบ |
| [Listening](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=3-84) | เล่นเสียง ฟังซ้ำ ปรับความเร็ว และเปิด Transcript พร้อมเวลาและคำแปลหลังตอบ |
| [Root Word Universe](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=3-254) | หมุนและซูมแผนผัง 3D สลับ Mind Map ค้นหาและกรอง A1–B2 สำรวจ Prefix, Root และ Suffix |
| [Flashcards](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-2109) | พลิกดูความหมายและประโยคตัวอย่าง แยกคำที่จำได้กับคำที่ต้องฝึกซ้ำ |
| [Mistake Review](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-1851) | ดูข้อที่พลาดแยกตามหัวข้อ อ่านเฉลย และลองตอบใหม่ |
| [Mock Exam](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-1765) | ทำชุดข้อสอบจับเวลา เก็บเฉลยไว้จนส่งข้อสอบ แล้วดูผลแยกส่วน |
| [Dashboard](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-1584) | เปรียบเทียบจำนวนข้อถูกกับจำนวนที่ทำในแต่ละทักษะ และเลือกฝึกจุดอ่อน |

## ความก้าวหน้าและรางวัล

ใช้ **ความแม่นยำและผลสอบจำลอง** ประเมินทักษะ ส่วน **EXP และ Streak** ใช้ติดตามการฝึกและความสม่ำเสมอ

| ระบบ | กติกาที่เสนอ |
| --- | --- |
| EXP & Level | ตอบถูก +5 EXP จบด่าน +20 EXP ถูกครบทุกข้อรับโบนัส +30 EXP |
| Streak & Streak Freeze | เรียนจบอย่างน้อยหนึ่งด่านต่อวัน ครบ 7 วันรับ +100 EXP ใช้สิทธิ์ Freeze เพื่อรักษาสถิติเมื่อขาดเรียนหนึ่งวัน |
| Mock Exam | ผ่านเป้าฝึกของชุดสอบรับ +200 EXP |
| [Daily Quests](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-2625) | ทำภารกิจ เช่น ฝึก Grammar 5 ข้อ ฟังบทสนทนา 2 รอบ หรือทบทวนศัพท์ 5 คำ เพื่อรับ Coins |
| [Profile & Achievements](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-2268) | ดูเลเวล สถิติ เหรียญความสำเร็จ และเงื่อนไขปลดล็อก |
| [Leaderboard](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-2535) | จัดอันดับเพื่อนด้วย EXP ที่ได้รับในสัปดาห์นั้น |
| [Berry Shop](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-2361) และ [Closet](https://www.figma.com/design/hfe279wzdWK4DYPeFSupbs?node-id=12-2448) | ใช้ Coins แลกของและเปลี่ยนชุดให้ Berry โดย EXP และเลเวลคงเดิม |

## Berry — มาสคอต 3D

แนวทางภาพเป็นมินิมอล โทนแดง `#D92146` ชมพู `#FFE5EC` และพื้นหลัง `#FFF8FA` ใช้ Inter กับ Noto Sans Thai

ตัวอย่างการเคลื่อนไหวใน Blender มี 7 สถานะ วางแผนให้เว็บเรียกใช้ตามเหตุการณ์ต่อไปนี้

| เหตุการณ์ | การตอบสนองของ Berry |
| --- | --- |
| ตอบถูก / ตอบผิด | กระโดดดีใจ / โบกมือให้กำลังใจ |
| ฝึก Grammar / Listening | สวมแว่น / ใส่หูฟังโยกตามจังหวะ |
| เลเวลเพิ่ม | กระโดดฉลองพร้อมกระดาษโปรย |
| กลับมาหลังเว้นช่วง | ทำหน้าเหงาเมื่อรอผู้เรียน |
| สอบจำลองผ่าน | สวมชุดครุยฉลอง |

## Tech Stack สำหรับ MVP

- **Frontend** ใช้ Next.js (App Router) กับ TypeScript และ Tailwind CSS
- **Backend** ใช้ Supabase RPC ตรวจสิทธิ์และคำตอบใน PostgreSQL
- **Database** ใช้ Supabase Database (PostgreSQL) เก็บบทเรียน ผลการเรียน และประวัติ EXP พร้อม Row Level Security (RLS) เพื่อแยกข้อมูลผู้เรียน
- **Auth และ Storage** ใช้ Supabase Auth สำหรับบัญชีผู้เรียน และ Supabase Storage สำหรับไฟล์เสียง
- **Testing** ใช้ Node.js test runner สำหรับ RPC และต้นแบบ วางแผนใช้ Jest ทดสอบกติกาใน TypeScript และ Playwright ทดสอบเส้นทางเรียนตั้งแต่เข้าสู่ระบบจนถึงทบทวนข้อผิด

## โครงสร้างโปรเจกต์

- [frontend](frontend/src) — Next.js, UI และ Supabase client
- [backend](backend/README.md) — TEE ดูแลกติกาและชุดทดสอบ RPC
- [api](api/learning.ts) — ใช้ TypeScript กำหนดข้อมูลที่ส่งเข้า RPC ตาม [คู่มือ API](docs/backend-handoff.md)
- [database](database/supabase/migrations) — SQL, RLS และฟังก์ชัน PostgreSQL

## แผนพัฒนา

[แผนพัฒนาและทดสอบ 12 สัปดาห์](docs/development-plan.md) · [แบ่งงานและรายการสิ่งที่ยังขาด](docs/team-backlog.md) สำหรับทีม 2 คน: แบ่งงานเป็นรอบ กำหนดเกณฑ์รับงาน เชื่อม Requirement กับ Test Case และกำหนดเกณฑ์ก่อนเปิดให้เพื่อนทดลองใช้

### ระยะ 1 — ออกแบบและเตรียมเนื้อหา

- [x] ออกแบบหน้าจอ Desktop และเชื่อมเส้นทางหลักใน Figma
- [x] สร้างโมเดลและตัวอย่าง Motion ของ Berry ใน Blender
- [ ] ยืนยันรูปแบบข้อสอบ จำนวนข้อ เวลา เกณฑ์คะแนน และเงื่อนไขการฟังกับมหาวิทยาลัย
- [x] เลือก Next.js App Router, TypeScript, Tailwind CSS และ Supabase Auth + PostgreSQL
- [ ] ตรวจแหล่งโจทย์และเสียงที่มีสิทธิ์ใช้งาน และทดสอบบัญชีจริง

### ระยะ 2 — เวอร์ชันแรกที่เรียนได้จริง (MVP)

- [ ] สร้างระบบบัญชีและบันทึกความคืบหน้าแยกตามผู้ใช้
- [ ] ทำ Learning Map พร้อมบทตัวอย่าง Present simple และ Campus calls
- [ ] ทำระบบตรวจคำตอบ เฉลย Transcript และ Mistake Review
- [ ] บันทึก EXP และ Streak พร้อมป้องกันการรับรางวัลซ้ำจากการส่งคำตอบเดิม

**เกณฑ์จบ MVP** ผู้เรียนเข้าสู่ระบบ ทำบท Grammar และ Listening ได้ครบ ดูเฉลยและทบทวนข้อผิดได้ เมื่อเปิดเว็บใหม่ต้องเห็นความคืบหน้าเดิมและคะแนนไม่เพิ่มซ้ำ

### ระยะ 3 — วัดผลและทบทวน

- [ ] พัฒนา Placement Test, Mock Exam, Exam Results และ Dashboard
- [ ] เชื่อม Root Word Universe กับ Flashcards และประวัติการทบทวน
- [ ] ทดสอบการส่งข้อสอบเมื่อหมดเวลา การซ่อนเฉลยก่อนส่ง และการคำนวณคะแนนรายทักษะ

### ระยะ 4 — รางวัล มาสคอต และการเปิดใช้งาน

- [ ] เพิ่ม Profile, Achievements, Daily Quests, Leaderboard และ Streak Freeze
- [ ] เพิ่ม Coins, Shop และ Closet พร้อมทดสอบยอดคงเหลือและสิทธิ์ในสินค้า
- [ ] เชื่อม Berry 3D กับเหตุการณ์ในเว็บ เพิ่มตัวเลือกลดการเคลื่อนไหว
- [ ] ทดสอบบนคอมพิวเตอร์ แท็บเล็ต และมือถือ ตรวจการเล่นเสียงและประสิทธิภาพ 3D ก่อน Deploy

## เริ่มต้นสำหรับทีมพัฒนา

```bash
git clone https://github.com/MIDTION/Software_Studio-VocabEng.git
cd Software_Studio-VocabEng
```

ใช้ Node.js 24 กับ npm ที่ root ของ repository:

```bash
git switch feat/frontend
npm ci --ignore-scripts
npm run dev
```

เปิด http://localhost:3000 เพื่อดูหน้าโครงบทเรียน Next.js ที่ยังไม่ได้เชื่อมบัญชีจริง สำหรับการเชื่อม Supabase ให้คัดลอก `frontend/.env.example` เป็น `frontend/.env.local` บนเครื่อง แล้วใช้ URL และ publishable key เท่านั้น ห้าม commit ไฟล์จริง

ก่อนส่ง PR ให้รัน `npm test`, `npm run typecheck` และ `npm run build` ดู [ข้อตกลง RPC และการทดสอบ PostgreSQL](docs/backend-handoff.md) และ [วิธีส่งงานเข้า dev](docs/workflow.md) โปรเจกต์ Supabase ทดสอบลง migration สำหรับ Unit 01 และ Storage แล้ว ห้ามรันซ้ำ ดูหมายเลขที่จับคู่ไว้ในคู่มือ Backend

## Contributors

<table>
  <tr>
    <td align="center" width="145"><a href="https://github.com/MIDTION"><img src="https://github.com/MIDTION.png?size=128" width="64" height="64" alt="" /><br />@MIDTION</a></td>
    <td align="center" width="145"><a href="https://github.com/Newtee0bit"><img src="https://github.com/Newtee0bit.png?size=128" width="64" height="64" alt="" /><br />@Newtee0bit</a></td>
  </tr>
</table>
