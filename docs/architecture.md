# Software Architecture • Client–Server แยกตามหน้าที่

เลือก Next.js App Router + TypeScript + Tailwind CSS ตามเครื่องมือเพื่อน และ Supabase เพื่อลดงานดูแล server ของทีมสองคน ไม่เพิ่ม Express, ORM หรือระบบจัดเก็บรหัสผ่านซ้ำ

```mermaid
flowchart TD
  U[ผู้เรียน] --> UI[Next.js App Router + Tailwind]
  UI --> F[Learning features / TypeScript]
  UI --> C[Canvas + Mind Map + เกมแบบโหลดเมื่อใช้]
  F --> A[Supabase Auth]
  F -->|session ของผู้เรียน| R[Data API / RPC]
  F -->|สิทธิ์อ่านสื่อ| S[Private Storage]
  R --> L[PostgreSQL ตรวจ uid ตรวจคำตอบ และให้ EXP]
  L --> D[(learning_private + RLS)]
```

- **Presentation:** เส้นทางและ layout อยู่ `frontend/src/app` แยกส่วนแสดงผลร่วมใน `frontend/src/components` ไม่ให้ browser อ่านเฉลยก่อนส่ง
- **Application:** `frontend/src/features` จัด state Loading / Ready / Error / Completed สร้าง UUID ต่อการส่ง ไม่คำนวณยอดเอง เก็บคีย์เดิมไว้เมื่อ retry; Canvas และ audio ใช้ Client Component
- **Business logic:** `public.get_lesson`, `public.submit_lesson`, `public.learning_overview`, `public.mistake_review` ใช้ session จริง ไม่มีพารามิเตอร์ผู้เรียนที่ลูกค้ากำหนดได้
- **Data:** SQL Migration เป็นหลักฐาน schema; ไม่ expose `learning_private` ผ่าน Data API. การตั้ง RLS และสิทธิ์ RPC ต้องทดสอบร่วมกับ JWT จริง ห้าม cache ผลเรียนข้าม session หรือใส่ secret ในตัวแปร `NEXT_PUBLIC_*`

## Sequence • ส่งบทเรียน

```mermaid
sequenceDiagram
  actor Student as ผู้เรียน
  participant Web as Next.js
  participant Auth as Supabase Auth
  participant RPC as PostgreSQL RPC
  Student->>Web: เข้าสู่ระบบ
  Web->>Auth: ขอ session
  Auth-->>Web: session ของบัญชี
  Web->>RPC: learning_overview และ get_lesson
  RPC-->>Web: ความคืบหน้าและโจทย์ ไม่มีเฉลย
  Student->>Web: ส่งครบทุกข้อ
  Web->>RPC: submit_lesson(slug, request UUID, answers)
  RPC->>RPC: ตรวจ uid และล็อกธุรกรรมต่อผู้เรียน
  alt UUID เดิม ชุดเดิม
    RPC-->>Web: ส่ง receipt เดิม
  else UUID ซ้ำแต่ข้อมูลเปลี่ยน หรือข้อมูลผิดรูป
    RPC-->>Web: 22023 ไม่บันทึก
  else คำขอใหม่
    RPC->>RPC: คำนวณ บันทึก attempts และ progress ใน transaction เดียว
    RPC-->>Web: คะแนน เฉลย และ Transcript ถ้ามี
  end
  Web->>RPC: learning_overview / mistake_review
  RPC-->>Web: ยอดล่าสุดและข้อที่ยังผิด
```

**ข้อแลกเปลี่ยน:** ใช้ RPC ลดจำนวนบริการ แต่การเปลี่ยนชื่อหรือรูปแบบผลลัพธ์กระทบหน้าเว็บ ต้องอัปเดตสัญญา TypeScript, SQL tests และคู่มือพร้อมกัน เสียงโหลดไม่ได้ต้องให้ลองใหม่และไม่ส่งคำตอบเอง
