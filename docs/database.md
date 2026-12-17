# ERD & Data Dictionary · Unit 01

อ้างอิง [SQL จริงใน dev](https://github.com/MIDTION/Software_Studio-VocabEng/tree/dev/supabase/migrations) ไม่เพิ่มตารางอนาคตเข้าไปปะปนกับ schema ปัจจุบัน

```mermaid
erDiagram
    AUTH_USERS ||--o{ ATTEMPTS : submits
    AUTH_USERS ||--o{ PROGRESS : earns
    LESSONS ||--o{ QUESTIONS : contains
    LESSONS ||--o{ ATTEMPTS : receives
    LESSONS ||--o{ PROGRESS : tracks
    AUTH_USERS {
        uuid id PK
    }
    LESSONS {
        text slug PK
        text title
        text skill
        smallint position UK
        smallint minutes
        text audio_path
        text transcript
    }
    QUESTIONS {
        text lesson PK, FK
        smallint position PK
        text prompt
        text_array choices
        text correct_choice
        text explanation
    }
    ATTEMPTS {
        uuid learner PK, FK
        uuid request_key PK
        text lesson FK
        jsonb answers
        jsonb receipt
        timestamptz created_at
        bigint id UK
    }
    PROGRESS {
        uuid learner PK, FK
        text lesson PK, FK
        smallint xp
        timestamptz completed_at
    }
```

ตารางผู้ใช้คือ `auth.users` ของ Supabase ส่วนอีกสี่ตารางอยู่ใน `learning_private` และเปิด RLS ใช้การปิดสิทธิ์โดยปริยาย ไม่เพิ่ม policy ให้เว็บอ่านตารางโดยตรง

| ตาราง | ความหมาย / เงื่อนไข |
|---|---|
| `lessons` | slug คงที่ เช่น `campus-calls`; skill = grammar/listening; position และ minutes เป็นบวก; Listening ต้องมีทั้งชื่อไฟล์และบทพูด ชื่อไฟล์ไม่ได้ยืนยันว่ามีไฟล์จริง |
| `questions` | คีย์ร่วมบท+ลำดับ ตัวเลือก `text[]` 4 ค่าไม่เป็น null คำตอบ `a`–`d` ตรงตามลำดับ เก็บเหตุผลไว้ในฐานข้อมูล |
| `attempts` | คีย์ร่วมผู้เรียน+UUID คำขอ เก็บชุดคำตอบและ receipt ที่ส่งกลับ เลือกครั้งล่าสุดตาม id มากที่สุดต่อบท ไม่ใช้ timestamp ตัดสินเมื่อชนกัน |
| `progress` | คีย์ร่วมผู้เรียน+บท จบครั้งแรกเมื่อส่งคำตอบครบแม้ผิดทั้งหมด เก็บ XP ครั้งเดียว: 20 + 5 ต่อข้อถูก + 30 เมื่อถูกครบ ไม่บวกเพิ่มเมื่อฝึกซ้ำ |

ลบผู้ใช้แล้ว attempts/progress ของคนนั้นถูกลบตาม FK ส่วนการแก้ลำดับโจทย์ที่มีประวัติแล้วต้องออก slug รุ่นใหม่หรือวาง migration ย้ายประวัติ ไม่เขียนทับให้เฉลยเดิมจับคู่ผิด ใช้ `lesson-audio` แบบ private สำหรับสื่อที่จะอัปโหลด ห้ามนำ key ลับใส่ Git

**หากขยายภายหลัง:** คำศัพท์กับรากศัพท์ใช้ตารางเชื่อมหลายต่อหลาย แยก saved words ตามผู้ใช้ และแยก session สอบจำลองจากแบบฝึกที่เปิดเฉลยได้หลังจบบท
