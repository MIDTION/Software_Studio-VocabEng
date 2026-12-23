-- Staged for team review. Apply with the matching bank from backend/trail-bank.mjs.
begin;
create table learning_private.trail_bank_v2 (
  goal text not null check (goal in ('TOEIC','Exit Exam')),
  stage integer not null check(stage between 0 and 19),
  position integer not null check(position between 0 and 9),
  options jsonb not null,
  answer text not null check (options ? answer),
  primary key(goal,stage,position)
);
create table learning_private.trail_progress_v2 (
  learner uuid primary key references auth.users(id) on delete cascade,
  revision integer not null default 0,
  state jsonb not null,
  last_day date,
  streak integer not null default 0
);
alter table learning_private.trail_bank_v2 enable row level security;
alter table learning_private.trail_progress_v2 enable row level security;
revoke all on learning_private.trail_bank_v2, learning_private.trail_progress_v2 from public, anon, authenticated;

create function public.trail_v2(p_revision integer, p_action text, p_value text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  fresh constant jsonb := '{"version":3,"passed":0,"answers":[],"pick":"","checked":false,"errors":[]}';
  rec learning_private.trail_progress_v2;
  s jsonb;
  r jsonb;
  g text;
  t bigint;
  today date;
  due bigint;
  hearts integer;
  elapsed integer;
  stage integer;
  n integer;
  idx integer;
  errs jsonb;
  q learning_private.trail_bank_v2;
  picked text;
  checked boolean;
  fixing boolean;
  correct boolean;
  conflict boolean := false;
begin
  if uid is null then raise exception 'Sign in required' using errcode='42501'; end if;
  insert into learning_private.trail_progress_v2(learner,state)
    values(uid,jsonb_build_object('goal','Exit Exam','guided',true,'hearts',5,'next',0,'TOEIC',fresh,'Exit Exam',fresh))
    on conflict(learner) do nothing;
  select * into strict rec from learning_private.trail_progress_v2 where learner=uid for update;
  t := floor(extract(epoch from clock_timestamp())*1000);
  today := (to_timestamp(t/1000.0) at time zone 'Asia/Bangkok')::date;
  s := rec.state;
  hearts := (s->>'hearts')::integer;
  due := (s->>'next')::bigint;
  if due>0 and due<=t then
    elapsed := 1 + (t-due)/18000000;
    hearts := least(5,hearts+elapsed);
    due := case when hearts=5 then 0 else due+elapsed*18000000::bigint end;
  end if;
  if p_action is distinct from 'read' then
    if p_revision is distinct from rec.revision then
      conflict := true;
    else
      g := s->>'goal';
      r := s->g;
      stage := (r->>'passed')::integer;
      n := jsonb_array_length(r->'answers');
      errs := r->'errors';
      checked := (r->>'checked')::boolean;
      picked := r->>'pick';
      fixing := n=10 and jsonb_array_length(errs) between 1 and 2;
      if p_action='goal' and p_value in ('Exit Exam','TOEIC') then
        s := s || jsonb_build_object('goal',p_value);
      elsif p_action='guide' and p_value in ('true','false') then
        s := s || jsonb_build_object('guided',p_value::boolean);
      elsif p_action='retry' and n=10 and jsonb_array_length(errs)>2 then
        r := fresh || jsonb_build_object('passed',stage);
      else
        if stage>=20 or (n>=10 and not fixing) then raise exception 'Round closed'; end if;
        idx := case when fixing then (errs->>0)::integer else n end;
        select * into strict q from learning_private.trail_bank_v2 b
          where b.goal=g and b.stage=(r->>'passed')::integer and b.position=idx;
        correct := picked=q.answer;
        if p_action='pick' and not checked and (hearts>0 or fixing) and q.options ? p_value then
          r := r || jsonb_build_object('pick',p_value);
        elsif p_action='check' and not checked and picked<>'' and (hearts>0 or fixing) then
          if not correct and not fixing then
            if hearts=5 then due := t+18000000; end if;
            hearts := hearts-1;
          end if;
          r := r || '{"checked":true}'::jsonb;
        elsif p_action='advance' and checked then
          if fixing then
            if correct then errs := errs-0; end if;
          else
            if not correct then errs := errs || jsonb_build_array(idx); end if;
            r := jsonb_set(r,'{answers}',(r->'answers') || jsonb_build_array(picked));
            n := n+1;
          end if;
          r := r || jsonb_build_object('errors',errs,'checked',false,'pick','');
          if n=10 and jsonb_array_length(errs)=0 then
            r := fresh || jsonb_build_object('passed',stage+1);
            if rec.last_day is distinct from today then
              rec.streak := case when rec.last_day=today-1 then rec.streak+1 else 1 end;
              rec.last_day := today;
            end if;
          end if;
        else raise exception 'Invalid trail action' using errcode='22023';
        end if;
      end if;
      s := jsonb_set(s,array[g],r);
      rec.revision := rec.revision+1;
    end if;
  end if;
  s := s || jsonb_build_object('hearts',hearts,'next',due);
  if s is distinct from rec.state or (p_action<>'read' and not conflict) then
    update learning_private.trail_progress_v2 set state=s,revision=rec.revision,
      last_day=rec.last_day,streak=rec.streak where learner=uid;
  end if;
  return jsonb_build_object('state',s,'revision',rec.revision,'serverTime',t,'conflict',conflict,
    'xp',20*((s->'Exit Exam'->>'passed')::integer+(s->'TOEIC'->>'passed')::integer),
    'streak',case when rec.last_day>=today-1 then rec.streak else 0 end);
end $$;
revoke all on function public.trail_v2(integer,text,text) from public,anon;
grant execute on function public.trail_v2(integer,text,text) to authenticated;
commit;
