begin;
create schema learning_private;
revoke all on schema learning_private from public, anon, authenticated;

create table learning_private.lessons (
 slug text primary key, title text not null, skill text not null check (skill in ('grammar','listening')),
 position smallint unique not null check (position > 0), minutes smallint not null check (minutes > 0),
 audio_path text, transcript text,
 check ((skill='listening') = (audio_path is not null and transcript is not null))
);
create table learning_private.questions (
 lesson text references learning_private.lessons(slug), position smallint check (position > 0), prompt text not null,
 choices text[] not null check (cardinality(choices)=4 and array_position(choices,null) is null),
 correct_choice text not null check (correct_choice in ('a','b','c','d')), explanation text not null,
 primary key (lesson, position)
);
create table learning_private.attempts (
 learner uuid references auth.users(id) on delete cascade,
 request_key uuid, lesson text not null references learning_private.lessons(slug),
 answers jsonb not null, receipt jsonb not null, created_at timestamptz not null default now(),
 id bigint generated always as identity unique,
 primary key (learner, request_key)
);
create index attempts_latest on learning_private.attempts(learner, lesson, id desc);
create table learning_private.progress (
 learner uuid references auth.users(id) on delete cascade,
 lesson text references learning_private.lessons(slug), xp smallint not null check (xp>=0),
 completed_at timestamptz not null default now(), primary key (learner, lesson)
);
alter table learning_private.lessons enable row level security;
alter table learning_private.questions enable row level security;
alter table learning_private.attempts enable row level security;
alter table learning_private.progress enable row level security;
revoke all on all tables in schema learning_private from public, anon, authenticated;

create function learning_private.require_user() returns uuid
language plpgsql stable set search_path = '' as $$
declare u uuid := auth.uid();
begin
 if u is null then raise sqlstate '42501' using message='Sign in first'; end if;
 return u;
end $$;

create function public.get_lesson(p_lesson text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
 perform learning_private.require_user();
 select jsonb_build_object('slug',l.slug,'title',l.title,'skill',l.skill,'minutes',l.minutes,
   'audioPath', l.audio_path,'questions', (select coalesce(jsonb_agg(jsonb_build_object('position',q.position,'prompt',q.prompt,'choices',q.choices) order by q.position),'[]') from learning_private.questions q where q.lesson=l.slug))
 into result from learning_private.lessons l where l.slug=p_lesson;
 if result is null then raise sqlstate '22023' using message='Unknown lesson'; end if;
 return result;
end $$;

create function public.submit_lesson(p_lesson text,p_request_key uuid,p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := learning_private.require_user(); l learning_private.lessons%rowtype;
 old learning_private.attempts%rowtype; n integer; points integer; award integer;
 feedback jsonb; result jsonb;
begin
 if p_request_key is null or jsonb_typeof(p_answers) is distinct from 'array' then
   raise sqlstate '22023' using message='Expected a request UUID and an answer array'; end if;
 -- Serialize writes per learner, including requests with different UUIDs.
 perform pg_advisory_xact_lock(hashtextextended(u::text,82751));
 select * into old from learning_private.attempts a where a.learner=u and a.request_key=p_request_key;
 if found then
   if old.lesson is distinct from p_lesson or old.answers <> p_answers then
     raise sqlstate '22023' using message='Request key already used with different data'; end if;
   return old.receipt;
 end if;
 select * into l from learning_private.lessons where slug=p_lesson;
 if not found then raise sqlstate '22023' using message='Unknown lesson'; end if;
 select count(*) into n from learning_private.questions where lesson=p_lesson;
 if n=0 or jsonb_array_length(p_answers)<>n or exists (
   select 1 from jsonb_array_elements(p_answers) a(v) where a.v not in ('"a"'::jsonb,'"b"'::jsonb,'"c"'::jsonb,'"d"'::jsonb)
 ) then raise sqlstate '22023' using message='Provide exactly one A–D choice per question'; end if;
 select count(*) filter (where q.correct_choice=a.choice),
   jsonb_agg(jsonb_build_object('position',q.position,'selectedChoice',a.choice,'correctChoice',q.correct_choice,
     'correct',q.correct_choice=a.choice,'explanation',q.explanation) order by q.position)
 into points,feedback
 from (select q.*,row_number() over (order by position) as ord from learning_private.questions q where q.lesson=p_lesson) q
 join jsonb_array_elements_text(p_answers) with ordinality a(choice,ord) on q.ord=a.ord;
 award := 20 + points * 5 + case when points=n then 30 else 0 end;
 insert into learning_private.progress(learner,lesson,xp) values(u,p_lesson,award)
 on conflict do nothing;
 if not found then award := 0; end if;
 result := jsonb_build_object('lesson',p_lesson,'requestKey',p_request_key,'score',points,'total',n,
   'xpAward',award,'feedback',feedback,'transcript',l.transcript);
 insert into learning_private.attempts(learner,request_key,lesson,answers,receipt)
 values(u,p_request_key,p_lesson,p_answers,result);
 return result;
end $$;

create function public.learning_overview() returns jsonb
language sql stable security definer set search_path = '' as $$
 with who as (select learning_private.require_user() as uid),
 catalog as (select l.*,p.learner is not null as done,p.xp from learning_private.lessons l cross join who
   left join learning_private.progress p on p.learner=who.uid and p.lesson=l.slug),
 latest as (select distinct on (a.lesson) a.lesson,a.receipt from learning_private.attempts a,who where a.learner=who.uid order by a.lesson,a.id desc),
 skill_totals as (select c.skill,coalesce(sum((latest.receipt->>'score')::integer),0) as correct,
   coalesce(sum((latest.receipt->>'total')::integer),0) as total from catalog c left join latest on c.slug=latest.lesson group by c.skill)
 select jsonb_build_object('completed',count(*) filter(where done),'total',count(*),'xp',coalesce(sum(xp),0),
   'nextLesson',(select slug from catalog where not done order by position limit 1),
   'lessons',coalesce(jsonb_agg(jsonb_build_object('slug',slug,'title',title,'skill',skill,'completed',done) order by position),'[]'),
   'skills',(select coalesce(jsonb_object_agg(skill,jsonb_build_object('correct',correct,'total',total)),'{}') from skill_totals))
 from catalog
$$;

create function public.mistake_review() returns jsonb
language sql stable security definer set search_path = '' as $$
 with latest as (select distinct on (a.lesson) a.lesson,a.receipt from learning_private.attempts a
 where a.learner=learning_private.require_user() order by a.lesson,a.id desc)
 select coalesce(jsonb_agg(f.item || jsonb_build_object('lesson',l.slug,'skill',l.skill,'prompt',q.prompt)
   order by l.position,q.position),'[]')
 from latest join learning_private.lessons l on latest.lesson=l.slug
 cross join lateral jsonb_array_elements(latest.receipt->'feedback') f(item)
 join learning_private.questions q on q.lesson=l.slug and q.position=(f.item->>'position')::smallint
 where (f.item->>'correct')::boolean=false
$$;

revoke all on function public.get_lesson(text), public.submit_lesson(text,uuid,jsonb),
 public.learning_overview(), public.mistake_review() from public, anon, authenticated;
grant execute on function public.get_lesson(text), public.submit_lesson(text,uuid,jsonb),
 public.learning_overview(), public.mistake_review() to authenticated;
commit;
