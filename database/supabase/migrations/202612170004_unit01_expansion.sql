begin;
-- Append Unit 01 lessons without changing IDs, question order or previous receipts.
insert into learning_private.lessons (slug, title, skill, position, minutes, audio_path, transcript) values
('past-simple','Past simple','grammar',3,4,null,null),
('short-talks','Short talks','listening',4,4,'short-talks.wav','Good morning. The campus photography workshop starts at ten thirty this Saturday. Meet in room two oh four in the Science Building. Please bring your phone and a notebook. The workshop is free, but there are only twenty places. Register online by Thursday.');

insert into learning_private.questions (lesson, position, prompt, choices, correct_choice, explanation) values
('past-simple',1,'Yesterday, Mina _____ to the library.',array['go','went','goes','going'],'b','Yesterday marks a completed past event. Went is the past form of go.'),
('past-simple',2,'Ben _____ his assignment last night.',array['finish','finishes','finished','finishing'],'c','Last night names a finished time. Add -ed to the regular verb finish.'),
('past-simple',3,'Did you _____ the lecture on Monday?',array['attend','attended','attends','attending'],'a','After did, use the base verb attend.'),
('past-simple',4,'Mina did not _____ her student card yesterday.',array['brought','bringing','brings','bring'],'d','After did not, use the base verb bring.'),
('past-simple',5,'The students _____ tired after the exam.',array['was','were','be','is'],'b','Use were for the plural subject the students in the past.'),
('short-talks',1,'What time does the photography workshop start?',array['At 9:30','At 10:30','At 11:00','At 12:30'],'b','The announcement says ten thirty.'),
('short-talks',2,'Where should participants meet?',array['At the library entrance','In room 402','In room 204 in the Science Building','At the student centre'],'c','Room two oh four means room 204.'),
('short-talks',3,'What should participants bring?',array['A phone and a notebook','A laptop and a charger','A printed form and a pen','A camera and a tripod'],'a','The announcement asks for a phone and a notebook.'),
('short-talks',4,'How many places are available?',array['Ten','Twelve','Fifteen','Twenty'],'d','The speaker says there are only twenty places.'),
('short-talks',5,'When must participants register?',array['By Tuesday','By Thursday','On Saturday morning','After the workshop'],'b','The announcement ends with the instruction to register online by Thursday.');
commit;
