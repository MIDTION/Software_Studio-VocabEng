begin;

create table if not exists learning_private.units (
  unit smallint primary key check (unit > 0),
  title text not null,
  subtitle text not null
);

alter table learning_private.units enable row level security;
revoke all on table learning_private.units from public, anon, authenticated;

insert into learning_private.units (unit, title, subtitle) values
  (1, 'Berry Island', 'Campus life'),
  (2, 'Grammar & Errors', 'Tenses, Modals, Clauses & Common Mistakes')
on conflict (unit) do update set
  title = excluded.title,
  subtitle = excluded.subtitle;

alter table learning_private.lessons
  add column if not exists unit smallint not null default 1 references learning_private.units(unit);

create or replace function public.learning_overview() returns jsonb
language sql stable security definer set search_path = '' as $$
 with who as (select learning_private.require_user() as uid),
 catalog as (
   select l.*, p.learner is not null as done, p.xp
   from learning_private.lessons l cross join who
   left join learning_private.progress p on p.learner = who.uid and p.lesson = l.slug
 ),
 latest as (
   select distinct on (a.lesson) a.lesson, a.receipt
   from learning_private.attempts a, who
   where a.learner = who.uid
   order by a.lesson, a.id desc
 ),
 skill_totals as (
   select c.skill,
     coalesce(sum((latest.receipt->>'score')::integer), 0) as correct,
     coalesce(sum((latest.receipt->>'total')::integer), 0) as total
   from catalog c left join latest on c.slug = latest.lesson
   group by c.skill
 ),
 unit_totals as (
   select u.unit, u.title, u.subtitle,
     count(c.slug) filter (where c.done) as completed,
     count(c.slug) as total
   from learning_private.units u
   left join catalog c on c.unit = u.unit
   group by u.unit, u.title, u.subtitle
 )
 select jsonb_build_object(
   'completed', count(*) filter (where done),
   'total', count(*),
   'xp', coalesce(sum(xp), 0),
   'nextLesson', (select slug from catalog where not done order by unit, position limit 1),
   'lessons', coalesce(
     jsonb_agg(
       jsonb_build_object('slug', slug, 'title', title, 'skill', skill, 'unit', unit, 'completed', done)
       order by unit, position
     ),
     '[]'
   ),
   'units', coalesce(
     (select jsonb_agg(
       jsonb_build_object('unit', unit, 'title', title, 'subtitle', subtitle, 'completed', completed, 'total', total)
       order by unit
     ) from unit_totals),
     '[]'
   ),
   'skills', (
     select coalesce(jsonb_object_agg(skill, jsonb_build_object('correct', correct, 'total', total)), '{}')
     from skill_totals
   )
 )
 from catalog
$$;

revoke all on function public.learning_overview() from public, anon, authenticated;
grant execute on function public.learning_overview() to authenticated;

insert into learning_private.lessons (slug, title, skill, unit, position, minutes, audio_path, transcript) values
  ('tenses-in-action', 'Tenses in Action', 'grammar', 2, 5, 10, null, null),
  ('past-and-future', 'Past & Future', 'grammar', 2, 6, 10, null, null),
  ('modals-conditionals', 'Modals & Conditionals', 'grammar', 2, 7, 12, null, null),
  ('clauses-voice', 'Passive, Reported & Clauses', 'grammar', 2, 8, 12, null, null),
  ('thai-common-errors', 'Common Thai Errors', 'grammar', 2, 9, 10, null, null)
on conflict (slug) do update set
  title = excluded.title,
  skill = excluded.skill,
  unit = excluded.unit,
  position = excluded.position,
  minutes = excluded.minutes;

insert into learning_private.questions (lesson, position, prompt, choices, correct_choice, explanation) values
  -- 1. tenses-in-action (Present Simple/Continuous/Perfect/Perfect Continuous, for/since)
  ('tenses-in-action', 1,
    'Maya ___ in this campus library since 2023.',
    array['works', 'has worked', 'worked', 'is working'],
    'b',
    'มี since 2023 (จุดเริ่มในอดีตที่ต่อเนื่องถึงปัจจุบัน) จึงใช้ Present Perfect (has worked)'),
  ('tenses-in-action', 2,
    'Listen! Someone ___ the piano in the student lounge.',
    array['plays', 'played', 'is playing', 'has played'],
    'c',
    'คำว่า Listen! บอกเหตุการณ์ที่กำลังเกิดขึ้นตอนนี้ จึงใช้ Present Continuous (is playing)'),
  ('tenses-in-action', 3,
    'We have been waiting for the shuttle bus ___ forty minutes.',
    array['since', 'during', 'from', 'for'],
    'd',
    'for ใช้กับระยะเวลา (forty minutes) ส่วน since ใช้กับจุดเริ่มต้นเวลา'),
  ('tenses-in-action', 4,
    'I ___ my lab report yet, so I cannot join dinner now.',
    array['haven''t finished', 'didn''t finish', 'don''t finish', 'wasn''t finishing'],
    'a',
    'yet ในประโยคปฏิเสธที่เชื่อมถึงปัจจุบันใช้คู่กับ Present Perfect (haven''t finished)'),
  ('tenses-in-action', 5,
    'Every Friday, the English club ___ at the main auditorium.',
    array['is meeting', 'meets', 'met', 'has met'],
    'b',
    'Every Friday เป็นกิจวัตรประจำ ใช้ Present Simple และประธานเอกพจน์เติม -s (meets)'),
  ('tenses-in-action', 6,
    'Have you ever ___ a presentation in front of two hundred people?',
    array['give', 'gave', 'given', 'giving'],
    'c',
    'คำถามประสบการณ์ Have you ever + V3 กริยาช่อง 3 ของ give คือ given'),
  ('tenses-in-action', 7,
    'Ken ___ tired because he has been studying all afternoon.',
    array['looked', 'is looking', 'has looked', 'looks'],
    'd',
    'บอกสภาพที่เห็นตอนนี้ด้วยกริยารับรู้ look ใช้ Present Simple (looks)'),
  ('tenses-in-action', 8,
    'My roommate ___ three cups of coffee already this morning.',
    array['has drunk', 'drank', 'drinks', 'is drinking'],
    'a',
    'already + เหตุการณ์ที่ยังไม่จบช่วงเวลา (this morning) ใช้ Present Perfect (has drunk)'),
  ('tenses-in-action', 9,
    'I moved to Chiang Mai three years ___.',
    array['since', 'ago', 'for', 'yet'],
    'b',
    'three years ago บอกเวลาที่จบในอดีตชัดเจน คู่กับ Past Simple (moved)'),
  ('tenses-in-action', 10,
    'They ___ for the scholarship exam since early January, and they still practice daily.',
    array['prepared', 'prepare', 'have been preparing', 'are prepared'],
    'c',
    'เน้นความต่อเนื่องจากอดีตจนถึงปัจจุบันและยังทำอยู่ ใช้ Present Perfect Continuous (have been preparing)'),

  -- 2. past-and-future (Past Simple/Continuous/Perfect, will/be going to)
  ('past-and-future', 1,
    'When I called Nida last night, she ___ her research slides.',
    array['prepares', 'was preparing', 'has prepared', 'is preparing'],
    'b',
    'เหตุการณ์ที่กำลังดำเนินอยู่ในอดีตตอนมีอีกเหตุการณ์แทรก ใช้ Past Continuous (was preparing)'),
  ('past-and-future', 2,
    'By the time we reached the lecture hall, the quiz ___ already started.',
    array['has', 'was', 'had', 'did'],
    'c',
    'เหตุการณ์ที่เกิดก่อนอีกเหตุการณ์ในอดีต (reached) ใช้ Past Perfect (had started)'),
  ('past-and-future', 3,
    'Look at those dark clouds! It ___ rain before our walk home.',
    array['is going to', 'will be', 'rained', 'has to'],
    'a',
    'คาดการณ์จากหลักฐานที่เห็นชัดเจนตอนนี้ (เมฆดำ) ใช้ be going to'),
  ('past-and-future', 4,
    '"This box is too heavy." — "Wait a second, I ___ you carry it."',
    array['am going to help', 'help', 'helped', 'will help'],
    'd',
    'ตัดสินใจช่วยทันทีตอนพูด (spontaneous decision) ใช้ will + V1'),
  ('past-and-future', 5,
    'Last semester, our team ___ second place in the national case competition.',
    array['wins', 'won', 'has won', 'was winning'],
    'b',
    'Last semester ระบุเวลาที่จบแล้วในอดีต ใช้ Past Simple (won)'),
  ('past-and-future', 6,
    'While Tom was cycling to class, his phone ___ out of his jacket pocket.',
    array['falls', 'has fallen', 'fell', 'was falling'],
    'c',
    'เหตุการณ์สั้น ๆ ที่แทรกเข้ามาระหว่างกำลังขี่จักรยาน ใช้ Past Simple (fell)'),
  ('past-and-future', 7,
    'She couldn''t enter the exam room because she ___ her student ID at home.',
    array['had left', 'leaves', 'has left', 'is leaving'],
    'a',
    'ลืมบัตรไว้ที่บ้านเกิดก่อนเดินมาถึงห้องสอบ จึงใช้ Past Perfect (had left)'),
  ('past-and-future', 8,
    'Next Tuesday, we ___ a field trip to the history museum. The bus is already booked.',
    array['will took', 'are going to take', 'take', 'had taken'],
    'b',
    'แผนที่ตั้งใจและเตรียมไว้ล่วงหน้าแล้ว (จองรถแล้ว) ใช้ be going to + V1'),
  ('past-and-future', 9,
    'Choose the correct irregular verb forms: begin – ___ – begun.',
    array['begined', 'begun', 'began', 'begins'],
    'c',
    'กริยาสามช่องที่ถูกต้องคือ begin – began – begun'),
  ('past-and-future', 10,
    'After they ___ dinner, they reviewed the flashcards together.',
    array['have finished', 'finish', 'are finishing', 'had finished'],
    'd',
    'ทานอาหารเย็นเสร็จก่อน แล้วจึงทบทวนบัตรคำ ใช้ Past Perfect (had finished) กับเหตุการณ์แรก'),

  -- 3. modals-conditionals (Modals & Zero/First/Second/Third Conditionals)
  ('modals-conditionals', 1,
    '___ you speak a little more slowly, please? I''m taking notes.',
    array['Must', 'Could', 'Should', 'Need'],
    'b',
    'ขอร้องอย่างสุภาพในห้องเรียนหรือการสนทนาใช้ Could you + V1'),
  ('modals-conditionals', 2,
    'You ___ bring your dictionary; the professor provides one for every desk.',
    array['mustn''t', 'couldn''t', 'don''t have to', 'shouldn''t'],
    'c',
    'don''t have to แปลว่า "ไม่จำเป็น" ส่วน mustn''t แปลว่า "ห้าม"'),
  ('modals-conditionals', 3,
    'Visitors ___ take photos inside the rare-book archive. It is strictly forbidden.',
    array['mustn''t', 'don''t have to', 'might', 'can'],
    'a',
    'strictly forbidden (ห้ามเด็ดขาด) ใช้ mustn''t + V1'),
  ('modals-conditionals', 4,
    'If you leave ice cream in the sun, it ___.',
    array['melted', 'will melted', 'would melt', 'melts'],
    'd',
    'Zero Conditional (ความจริงทั่วไป): If + Present Simple, Present Simple'),
  ('modals-conditionals', 5,
    'If it rains tomorrow morning, we ___ the workshop indoors.',
    array['held', 'will hold', 'would hold', 'holded'],
    'b',
    'First Conditional (โอกาสเกิดจริงในอนาคต): If + Present Simple, will + V1'),
  ('modals-conditionals', 6,
    'If I ___ more free time this semester, I would join the debate society.',
    array['have', 'will have', 'had', 'had had'],
    'c',
    'Second Conditional (สมมติสิ่งที่ไม่จริงในปัจจุบัน): If + Past Simple, would + V1'),
  ('modals-conditionals', 7,
    'If Dao had checked the deadline carefully, she ___ her essay on time.',
    array['would have submitted', 'will submit', 'submits', 'submitted'],
    'a',
    'Third Conditional (สมมติอดีตที่ผ่านไปแล้ว): If + Past Perfect, would have + V3'),
  ('modals-conditionals', 8,
    'He looks exhausted. He ___ take a short break before continuing.',
    array['mustn''t', 'should', 'can''t to', 'might to'],
    'b',
    'ให้คำแนะนำอย่างเหมาะสมใช้ should + V1 และหลัง modal ไม่ใส่ to'),
  ('modals-conditionals', 9,
    'Take an umbrella just in case; it ___ rain later this evening.',
    array['must', 'has to', 'might', 'ought'],
    'c',
    'คาดการณ์ว่า "อาจจะ" เกิดขึ้น (ไม่แน่ใจ) ใช้ might + V1'),
  ('modals-conditionals', 10,
    'Which sentence uses a modal verb correctly?',
    array['She cans finish the project alone.', 'We must to leave before six.', 'He should studies harder.', 'They can stay until the library closes.'],
    'd',
    'หลัง modal verb (can, must, should) ต้องตามด้วย V1 เปล่า ไม่เติม -s และไม่ใส่ to'),

  -- 4. clauses-voice (Passive, Reported Speech, Relative Clauses, Gerund/Infinitive, Articles, Prepositions)
  ('clauses-voice', 1,
    'The final exam schedule ___ by the registrar yesterday afternoon.',
    array['published', 'was published', 'is publishing', 'has published'],
    'b',
    'ตารางสอบถูกประกาศเมื่อวาน (Passive + Past Simple) ใช้ was/were + V3'),
  ('clauses-voice', 2,
    'The dorm wifi ___ right now, so please wait ten minutes.',
    array['is updating', 'updated', 'is being updated', 'has update'],
    'c',
    'ระบบกำลังถูกอัปเดตในขณะนี้ (Present Continuous Passive): is being + V3'),
  ('clauses-voice', 3,
    'Mark said, "I will send the summary tomorrow." → Mark said he ___ the summary the next day.',
    array['would send', 'will send', 'sends', 'sending'],
    'a',
    'Reported Speech: will ถอย tense เป็น would และ tomorrow เปลี่ยนเป็น the next day'),
  ('clauses-voice', 4,
    'She ___ me that the seminar had moved to Room 304.',
    array['said', 'spoke', 'talked', 'told'],
    'd',
    'tell ต้องมีกรรมบุคคลตามหลัง (told me that...) ส่วน say ใช้ said (that) หรือ said to me'),
  ('clauses-voice', 5,
    'He asked ___ I was ready to begin the interview.',
    array['that', 'if', 'did', 'what'],
    'b',
    'Reported Yes/No question ใช้ if หรือ whether และเรียงคำแบบประโยคบอกเล่า'),
  ('clauses-voice', 6,
    'The professor ___ teaches our writing course studied in Melbourne.',
    array['which', 'whose', 'who', 'where'],
    'c',
    'ขยายคำนามที่เป็นคน (The professor) ใช้ relative pronoun คือ who'),
  ('clauses-voice', 7,
    'I really enjoy ___ English podcasts while commuting to campus.',
    array['listening to', 'to listen', 'listen to', 'listened'],
    'a',
    'หลังกริยา enjoy, finish, avoid ต้องตามด้วย Gerund (V-ing)'),
  ('clauses-voice', 8,
    'Our group decided ___ the presentation with a short real-life story.',
    array['starting', 'to start', 'start', 'started'],
    'b',
    'หลังกริยา decide, want, plan ต้องตามด้วย to + V1 (infinitive)'),
  ('clauses-voice', 9,
    'Could you give me some ___ about applying for the exchange program?',
    array['advices', 'an advice', 'advice', 'advise'],
    'c',
    'advice เป็นคำนามนับไม่ได้ ไม่เติม -s และไม่ใช้ a/an นำหน้า (advise เป็นกริยา)'),
  ('clauses-voice', 10,
    'The orientation begins ___ 9 a.m. ___ Monday morning.',
    array['in / on', 'on / at', 'at / in', 'at / on'],
    'd',
    'ใช้ at กับเวลาเฉพาะ (at 9 a.m.) และใช้ on กับวัน (on Monday morning)'),

  -- 5. thai-common-errors (10 Common Thai-Learner Errors)
  ('thai-common-errors', 1,
    'Choose the most natural English sentence.',
    array['I very like this song.', 'I like this song very much.', 'I very much like.', 'I am very like this song.'],
    'b',
    'very ไม่ขยายกริยาโดยตรง ให้ใช้ very much ท้ายประโยคแทน'),
  ('thai-common-errors', 2,
    'Choose the grammatically correct sentence.',
    array['I am agree with your idea.', 'I agree to your plan completely.', 'I agree with your idea.', 'I am agreeing with you always.'],
    'c',
    'agree เป็นกริยาแท้ ไม่ต้องใส่ am นำหน้า ใช้ I agree with...'),
  ('thai-common-errors', 3,
    'Choose the correct negative past sentence.',
    array['I didn''t go to the party.', 'I didn''t went to the party.', 'I not go to the party.', 'I don''t went to the party.'],
    'a',
    'หลัง didn''t ต้องใช้กริยาช่อง 1 (go) ไม่ใช่ช่อง 2 (went)'),
  ('thai-common-errors', 4,
    'That three-hour lecture was exhausting. I felt really ___ at the end.',
    array['boring', 'bore', 'bores', 'bored'],
    'd',
    'คุณศัพท์ลงท้าย -ed บอก "ความรู้สึกของคน" (I felt bored) ส่วน -ing บอกลักษณะของสิ่งนั้น (boring lecture)'),
  ('thai-common-errors', 5,
    'I forgot my charger today. Can you ___ me yours for an hour?',
    array['borrow', 'lend', 'loaned', 'rent'],
    'b',
    'lend = ให้ยืม (Can you lend me...?) ส่วน borrow = ขอยืม (Can I borrow...?)'),
  ('thai-common-errors', 6,
    'Choose the correct way to say your age.',
    array['My sister has 22 years old.', 'My sister have 22 years.', 'My sister is 22 years old.', 'My sister was have 22 years old.'],
    'c',
    'การบอกอายุในภาษาอังกฤษใช้ verb to be (is/am/are) ไม่ใช้ have'),
  ('thai-common-errors', 7,
    'Let''s ___ the final budget during tomorrow''s meeting.',
    array['discuss', 'discuss about', 'talk', 'explain about'],
    'a',
    'discuss เป็นสกรรมกริยาที่มีความหมายว่า "หารือเกี่ยวกับ" อยู่แล้ว จึงไม่ต้องใส่ about'),
  ('thai-common-errors', 8,
    'Thank you for sending me all the helpful ___ about the internship.',
    array['informations', 'information', 'an information', 'many information'],
    'b',
    'information เป็นคำนามนับไม่ได้ ห้ามเติม -s และไม่ใช้ an/many'),
  ('thai-common-errors', 9,
    'It is getting dark in the study room. Could you ___ the light?',
    array['open', 'close', 'turn on', 'open on'],
    'c',
    'เปิด-ปิดไฟและเครื่องใช้ไฟฟ้าใช้ turn on / turn off (ไม่ใช่ open / close)'),
  ('thai-common-errors', 10,
    'Choose the correct third-person singular negative.',
    array['She don''t know the room number.', 'She isn''t know the room number.', 'She doesn''t knows the room number.', 'She doesn''t know the room number.'],
    'd',
    'ประธานเอกพจน์ (She) ในประโยคปฏิเสธ Present Simple ใช้ doesn''t + V1 (know)')
on conflict (lesson, position) do update set
  prompt = excluded.prompt,
  choices = excluded.choices,
  correct_choice = excluded.correct_choice,
  explanation = excluded.explanation;

commit;
