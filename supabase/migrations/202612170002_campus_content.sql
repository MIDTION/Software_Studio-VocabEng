begin;
insert into learning_private.lessons(slug,title,skill,position,minutes,audio_path,transcript) values
('present-simple','Present simple','grammar',1,4,null,null),
('campus-calls','Campus calls','listening',2,4,'campus-calls.wav',
'Hi, Ben. This is Mina. Can we meet at the library at quarter past eight on Friday? Yes. Let us meet by the front door. Please bring your student card. After we study, we can get coffee.');

insert into learning_private.questions(lesson,position,prompt,choices,correct_choice,explanation) values
('present-simple',1,'Mina _____ to the library every Friday.',array['go','goes','going','gone'],'b','Mina is third-person singular, so use goes.'),
('present-simple',2,'They _____ English on Mondays.',array['studies','studying','study','studied'],'c','Use the base form study with they.'),
('present-simple',3,'My class _____ at nine every day.',array['starts','start','starting','to start'],'a','Class is singular in this sentence, so use starts.'),
('present-simple',4,'Ben and Mina _____ lunch on campus.',array['eats','eat','eating','eaten'],'b','The subject has two people, so use eat.'),
('present-simple',5,'She _____ a student card.',array['have','having','has','had'],'c','Has is the present simple form of have with she.'),
('campus-calls',1,'What time will Mina and Ben meet?',array['8:15','8:30','9:15','9:30'],'a','Quarter past eight means 8:15.'),
('campus-calls',2,'Where will they meet?',array['At the station','At the library','At the sports hall','At the cafe'],'b','Mina asks to meet at the library.'),
('campus-calls',3,'On which day will they meet?',array['Monday','Tuesday','Friday','Sunday'],'c','Mina says Friday.'),
('campus-calls',4,'What should Ben bring?',array['A notebook','A ticket','A student card','A dictionary'],'c','The conversation asks Ben to bring his student card.'),
('campus-calls',5,'What can they do after studying?',array['Get coffee','Play football','Call a taxi','Watch a film'],'a','They can get coffee after they study.');
commit;
