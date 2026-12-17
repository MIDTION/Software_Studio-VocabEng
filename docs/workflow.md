# GitHub และกระบวนการพัฒนา

ใช้ Agile แบบเพิ่มทีละส่วน และประเมินการใช้โค้ดเดิมก่อนเขียนใหม่ รอบละ 2 สัปดาห์ ทวนงานที่ยังค้างทุกครั้ง ไม่รอทดสอบเดือนสุดท้าย

```mermaid
flowchart LR
 P[planning] -->|PR เอกสาร| D[dev]
 D -->|แตกงานสั้นเมื่อจำเป็น| F[feat หรือ fix]
 F -->|PR ตรวจงาน| D
 D -->|PR ออกรุ่นเท่านั้น| M[main]
```

| Branch ระยะยาว | บทบาท |
|---|---|
| `planning` | แผน, ER, FR/NFR, เรื่องผู้ใช้, ข้อตกลงและเกณฑ์ทดสอบ แก้เอกสารที่นี่แล้วส่ง PR ไป dev ไม่ใช่ที่เก็บ secret |
| `dev` | รวมงานทั้งสองฝั่ง รันแอปและทดสอบก่อนปล่อย ตั้งเป็น base เมื่อเปิด PR งานทั่วไป |
| `main` | รุ่นเสถียร รับ PR จาก `dev` ใน repository เดียวเท่านั้น ไม่ push โดยตรง |

## หนึ่งงานตั้งแต่เริ่มจนส่ง

1. เปิด Issue ด้วย Bxx + FR/NFR + TC ระบุผู้รับผิดชอบและขอบเขต จัดคอลัมน์ Backlog → Ready → Doing → Review/Test → Done จำกัด Doing คนละหนึ่งงาน
2. วิเคราะห์ข้อกำหนดและความเสี่ยง → ดู Figma และตกลง payload → เขียนเทสต์ที่คาดหวัง → พัฒนา → เปิด PR ระบุสิ่งที่เปลี่ยนและหลักฐาน
3. อีกคนตรวจความถูกต้อง สิทธิ์และผลทดสอบ ถ้าทำไม่ผ่านให้เปิด defect พร้อมขั้นตอนทำซ้ำ ห้ามส่งรหัสผ่านหรือข้อมูลบัญชีในหลักฐาน
4. หลังรวมเข้า dev ให้ลบเฉพาะ branch งานสั้นที่ตรวจแล้วว่ารวมครบ เก็บ `planning` ไว้ เมื่อ `dev` ผ่านเกณฑ์เปิดใช้จึงเปิด PR เข้า `main` และทดสอบซ้ำบน build เดียวกัน เก็บ feedback เป็น backlog รอบถัดไป

```bash
git switch dev
git pull --ff-only origin dev
git switch -c feat/B07-listening
# ทำงานและตรวจตาม README ก่อน commit เฉพาะไฟล์ของงาน
git push -u origin HEAD
gh pr create --base dev --fill
# สำหรับผู้ปล่อยรุ่นเมื่อทั้งทีมเห็นชอบเท่านั้น:
# gh pr create --base main --head dev --title 'Release Unit 01' --body 'แนบผลทดสอบและความเสี่ยง'
```

## โครงสร้างที่ใช้ใน dev

```text
.github/
  workflows/          CI ตรวจ PR และ build
  ISSUE_TEMPLATE/     แบบรับงานและแจ้งบั๊ก
  pull_request_template.md
frontend/src/
  app/                Next.js App Router, layout และ global styles
  components/         UI ใช้ซ้ำ
  features/learning/  การเลือกบทและแสดงสถานะ
  lib/supabase/       ตัวแปรเชื่อมต่อและขอบเขต RPC
api/learning.ts       ข้อมูลที่ใช้ร่วมกันสำหรับ RPC
backend/tests/        ชุดทดสอบ SQL และ concurrency
database/supabase/migrations/  โครงสร้างและข้อมูลบทเรียน (TEE)
tests/                ตรวจโครงสร้างและลิงก์เอกสาร
design/berry-island/  HTML จำลองสำหรับรีวิว ไม่ใช่หน้าเว็บจริง
docs/                 เอกสารจาก planning + backend handoff
frontend/.env.example          ชื่อตัวแปร ไม่ใส่ค่าจริง
package.json          scripts และ dependencies ใช้ npm lockfile เดียว
```

เพิ่ม `frontend/src/features/auth`, `listening`, `review`, `games`, `vocabulary`, `dashboard` และ `tests/e2e` เมื่อเริ่มมีงานจริง ไม่เก็บโฟลเดอร์เปล่าหรือแตก repository ต่อคน

**การบังคับใช้:** CI ตรวจ PR ปลายทาง แต่การบล็อก merge/push ตรงบน GitHub ต้องให้ผู้ดูแลเปิด Ruleset สำหรับ `main` บังคับ PR, 1 approval และ required check `branch-policy` หลัง workflow ถูกติดตั้ง ห้ามถือว่าไฟล์ workflow แทน branch protection ได้
