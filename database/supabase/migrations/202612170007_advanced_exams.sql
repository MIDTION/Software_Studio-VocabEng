begin;

create table learning_private.exam_sets (
  slug text primary key,
  title text not null,
  target_level text not null,
  minutes smallint not null check (minutes > 0),
  description text not null
);

create table learning_private.exam_items (
  exam_slug text references learning_private.exam_sets(slug) on delete cascade,
  position smallint not null check (position > 0),
  skill text not null check (skill in ('grammar', 'vocabulary', 'reading')),
  format text not null check (format in ('single_choice', 'sentence_equivalence', 'cloze_academic')),
  cefr text not null check (cefr in ('B2', 'C1', 'C2')),
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 4),
  correct_indices smallint[] not null check (cardinality(correct_indices) >= 1),
  explanation text not null,
  distractor_rationales jsonb not null default '{}'::jsonb,
  primary key (exam_slug, position)
);

create table learning_private.exam_sessions (
  id bigint generated always as identity unique,
  learner uuid references auth.users(id) on delete cascade,
  request_key uuid not null,
  exam_slug text not null references learning_private.exam_sets(slug) on delete cascade,
  answers jsonb not null,
  score smallint not null check (score >= 0),
  total smallint not null check (total > 0),
  accuracy_percent smallint not null check (accuracy_percent between 0 and 100),
  estimated_cefr text not null check (estimated_cefr in ('B1', 'B2', 'C1', 'C2')),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  receipt jsonb not null,
  submitted_at timestamptz not null default now(),
  primary key (learner, request_key)
);

create index exam_sessions_learner_recent on learning_private.exam_sessions(learner, submitted_at desc, id desc);

alter table learning_private.exam_sets enable row level security;
alter table learning_private.exam_items enable row level security;
alter table learning_private.exam_sessions enable row level security;

revoke all on learning_private.exam_sets, learning_private.exam_items, learning_private.exam_sessions
  from public, anon, authenticated;

insert into learning_private.exam_sets (slug, title, target_level, minutes, description) values
  ('exit-b2-c1-mock', 'University Exit Exam Practice (B2–C1)', 'B2-C1', 15, 'Timed university exit-exam practice covering academic grammar, cloze vocabulary, and short reading comprehension.'),
  ('advanced-c1-c2-drill', 'IELTS / TOEFL / GRE Advanced Lexis (C1–C2)', 'C1-C2', 12, 'High-difficulty academic collocation, formal register, and GRE-style two-answer sentence equivalence.');

insert into learning_private.exam_items (
  exam_slug, position, skill, format, cefr,
  prompt, options, correct_indices, explanation, distractor_rationales
) values
  (
    'exit-b2-c1-mock', 1, 'vocabulary', 'cloze_academic', 'C1',
    'Although the initial pilot study yielded promising figures, the researchers cautioned against ______ broad policy changes from such a modest sample.',
    '["extrapolating", "proliferating", "reconciling", "disseminating"]'::jsonb,
    array[0]::smallint[],
    '"Extrapolating" means extending conclusions from limited known data to a broader context.',
    '{"1":"Proliferating means multiplying rapidly.","2":"Reconciling means making incompatible things consistent.","3":"Disseminating means spreading information widely."}'::jsonb
  ),
  (
    'exit-b2-c1-mock', 2, 'vocabulary', 'single_choice', 'B2',
    'Choose the word that best collocates in formal academic prose: "The committee is committed to ______ a culture of transparent peer review."',
    '["instigating", "fostering", "inflicting", "provoking"]'::jsonb,
    array[1]::smallint[],
    '"Fostering" naturally collocates with positive institutional traits such as a culture, environment, or innovation.',
    '{"0":"Instigating usually applies to trouble, conflict, or rebellion.","2":"Inflicting collocates with harm, pain, or penalties.","3":"Provoking typically triggers negative reactions or controversy."}'::jsonb
  ),
  (
    'exit-b2-c1-mock', 3, 'grammar', 'cloze_academic', 'C1',
    'Had the laboratory ______ the calibration error earlier, the entire longitudinal dataset would not have required re-collection.',
    '["detected", "been detecting", "detects", "would detect"]'::jsonb,
    array[0]::smallint[],
    'Inverted third conditional uses "Had + subject + past participle" (Had the laboratory detected...) to express a counterfactual past.',
    '{"1":"Continuous aspect is unnatural for an instantaneous discovery here.","2":"Present tense conflicts with counterfactual past result.","3":"Modal \"would\" is ungrammatical inside the conditional clause."}'::jsonb
  ),
  (
    'exit-b2-c1-mock', 4, 'grammar', 'single_choice', 'C1',
    'Not only ______ the existing hypothesis, but the newly sequenced genome also opened an unexpected line of inquiry.',
    '["it corroborated", "did it corroborate", "corroborated it", "was it corroborated"]'::jsonb,
    array[1]::smallint[],
    'Sentence-initial negative adverbials like "Not only" require subject-auxiliary inversion ("did it corroborate").',
    '{"0":"Lacks required subject-auxiliary inversion after Not only.","2":"Main-verb inversion without do-support is ungrammatical here.","3":"Passive voice reverses the intended agent."}'::jsonb
  ),
  (
    'exit-b2-c1-mock', 5, 'reading', 'single_choice', 'B2',
    'Passage: "While urban tree canopies lower daytime street temperatures, dense foliage can trap humidity at night unless airflow corridors are preserved." What does the passage imply about urban planning?',
    '["Planting trees always reduces night humidity.", "Canopy placement should account for air movement.", "Daytime temperatures rise under dense foliage.", "Airflow corridors replace the need for trees."]'::jsonb,
    array[1]::smallint[],
    'The passage states foliage traps night humidity "unless airflow corridors are preserved", implying planners must consider air movement.',
    '{"0":"Contradicts the passage, which says foliage can trap humidity at night.","2":"The passage says tree canopies lower daytime temperatures.","3":"Airflow corridors work alongside trees rather than replacing them."}'::jsonb
  ),
  (
    'exit-b2-c1-mock', 6, 'reading', 'single_choice', 'C1',
    'Passage: "Early automated grading tools penalized unconventional syntax even when arguments were logically sound, prompting universities to restrict them to formative feedback." Why did universities limit automated grading?',
    '["Students refused to submit essays online.", "The tools judged creative grammar unfairly despite strong reasoning.", "Automated tools were too slow for large classes.", "Formative feedback required manual grading only."]'::jsonb,
    array[1]::smallint[],
    'Penalizing unconventional syntax despite sound logic shows the tools misjudged valid writing styles.',
    '{"0":"Not mentioned in the passage.","2":"Speed is never cited as a reason.","3":"The passage says automated tools were restricted to formative feedback, not replaced by manual-only."}'::jsonb
  ),
  (
    'advanced-c1-c2-drill', 1, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "The transition from archaic bureaucratic procedures to an automated workflow was so ______ that veteran staff experienced acute disorientation."',
    '["precipitous", "placid", "abrupt", "halcyon", "nebulous", "fatuous"]'::jsonb,
    array[0, 2]::smallint[],
    'Both "precipitous" and "abrupt" convey suddenness that explains why staff felt acute disorientation.',
    '{"1":"Placid means calm and peaceful.","3":"Halcyon means idyllically peaceful.","4":"Nebulous means vague or hazy.","5":"Fatuous means silly and pointless."}'::jsonb
  ),
  (
    'advanced-c1-c2-drill', 2, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "Far from offering a ______ account of the conflict, the historian deliberately foregrounded uncomfortable contradictions."',
    '["sanitized", "scathing", "bland", "whitewashed", "polemical", "exhaustive"]'::jsonb,
    array[0, 3]::smallint[],
    'Both "sanitized" and "whitewashed" mean concealing unpleasant flaws, contrasting with "foregrounded uncomfortable contradictions".',
    '{"1":"Scathing means harshly critical.","2":"Bland means dull rather than deliberately smoothed over.","4":"Polemical means strongly argumentative.","5":"Exhaustive means comprehensive."}'::jsonb
  ),
  (
    'advanced-c1-c2-drill', 3, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "Because the envoy''s remarks were studiously ______, neither delegation could claim she had endorsed their proposal."',
    '["categorical", "equivocal", "lucid", "ambiguous", "trenchant", "candid"]'::jsonb,
    array[1, 3]::smallint[],
    'Both "equivocal" and "ambiguous" mean intentionally open to multiple interpretations.',
    '{"0":"Categorical means explicit and unconditional.","2":"Lucid means clear and easy to understand.","4":"Trenchant means sharp and forceful.","5":"Candid means frank and straightforward."}'::jsonb
  ),
  (
    'advanced-c1-c2-drill', 4, 'vocabulary', 'cloze_academic', 'C2',
    'The playwright''s dialogue achieves a rare economy of expression: not a single line feels ______ or merely ornamental.',
    '["essential", "otiose", "pithy", "cogent"]'::jsonb,
    array[1]::smallint[],
    '"Otiose" means serving no practical purpose—synonymous with "merely ornamental".',
    '{"0":"Essential contradicts \"merely ornamental\".","2":"Pithy means concise and forcefully expressive.","3":"Cogent means clear, logical, and convincing."}'::jsonb
  ),
  (
    'advanced-c1-c2-drill', 5, 'vocabulary', 'sentence_equivalence', 'C2',
    'Select TWO options that produce equivalent, coherent meanings: "While early critics dismissed the novel as ______, later scholars praised its enduring structural rigor."',
    '["ephemeral", "canonical", "transitory", "monumental", "derivative", "arcane"]'::jsonb,
    array[0, 2]::smallint[],
    'Both "ephemeral" and "transitory" mean short-lived, contrasting directly with "enduring".',
    '{"1":"Canonical means authoritative and enduring.","3":"Monumental means lasting and impressive.","4":"Derivative means unoriginal rather than short-lived.","5":"Arcane means obscure or known by few."}'::jsonb
  ),
  (
    'advanced-c1-c2-drill', 6, 'reading', 'single_choice', 'C1',
    'Passage: "Despite its measured tone, the editorial quietly dismantled every premise of the proposed deregulation bill." Which statement best describes the editorial?',
    '["It attacked the bill in loud, emotional language.", "It calmly refuted the bill''s core arguments.", "It praised the bill while suggesting minor edits.", "It avoided taking a position on deregulation."]'::jsonb,
    array[1]::smallint[],
    '"Measured tone" means calm and restrained, while "dismantled every premise" means thoroughly refuted the bill''s foundational arguments.',
    '{"0":"Contradicts \"measured tone\" and \"quietly\".","2":"It dismantled every premise rather than praising it.","3":"Refuting every premise is a clear critical stance."}'::jsonb
  );

create function public.list_advanced_exams() returns jsonb
language sql stable security definer set search_path = '' as $$
  with who as (select learning_private.require_user() as uid),
  stats as (
    select s.exam_slug,
      count(*) as attempt_count,
      max(s.score) as best_score,
      (array_agg(s.estimated_cefr order by s.submitted_at desc, s.id desc))[1] as latest_cefr
    from learning_private.exam_sessions s, who
    where s.learner = who.uid
    group by s.exam_slug
  )
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'slug', e.slug,
      'title', e.title,
      'targetLevel', e.target_level,
      'minutes', e.minutes,
      'description', e.description,
      'questionCount', (select count(*) from learning_private.exam_items i where i.exam_slug = e.slug),
      'attemptCount', coalesce(st.attempt_count, 0),
      'bestScore', st.best_score,
      'latestCefr', st.latest_cefr
    )
    order by e.slug
  ), '[]'::jsonb)
  from learning_private.exam_sets e
  cross join who
  left join stats st on st.exam_slug = e.slug
$$;

create function public.get_advanced_exam(p_exam_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  result jsonb;
begin
  perform learning_private.require_user();
  select jsonb_build_object(
    'slug', e.slug,
    'title', e.title,
    'targetLevel', e.target_level,
    'minutes', e.minutes,
    'description', e.description,
    'questions', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'position', i.position,
          'skill', i.skill,
          'format', i.format,
          'cefr', i.cefr,
          'prompt', i.prompt,
          'options', i.options,
          'requiredSelections', cardinality(i.correct_indices)
        )
        order by i.position
      ), '[]'::jsonb)
      from learning_private.exam_items i
      where i.exam_slug = e.slug
    )
  )
  into result
  from learning_private.exam_sets e
  where e.slug = p_exam_slug;

  if result is null then
    raise sqlstate '22023' using message = 'Unknown exam set';
  end if;

  return result;
end $$;

create function public.submit_advanced_exam(
  p_exam_slug text,
  p_request_key uuid,
  p_answers jsonb,
  p_duration_seconds integer default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  exam_row learning_private.exam_sets%rowtype;
  old_session learning_private.exam_sessions%rowtype;
  total_items integer;
  points integer := 0;
  acc_pct integer := 0;
  cefr_est text;
  skill_breakdown jsonb;
  feedback jsonb;
  result jsonb;
begin
  if p_request_key is null or jsonb_typeof(p_answers) is distinct from 'array' then
    raise sqlstate '22023' using message = 'Expected a request UUID and an answer array';
  end if;
  if p_duration_seconds is not null and p_duration_seconds < 0 then
    raise sqlstate '22023' using message = 'Duration must be non-negative';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(u::text, 91433));

  select * into old_session
  from learning_private.exam_sessions s
  where s.learner = u and s.request_key = p_request_key;

  if found then
    if old_session.exam_slug is distinct from p_exam_slug or old_session.answers <> p_answers then
      raise sqlstate '22023' using message = 'Request key already used with different exam data';
    end if;
    return old_session.receipt;
  end if;

  select * into exam_row from learning_private.exam_sets where slug = p_exam_slug;
  if not found then
    raise sqlstate '22023' using message = 'Unknown exam set';
  end if;

  select count(*) into total_items from learning_private.exam_items where exam_slug = p_exam_slug;
  if total_items = 0 or jsonb_array_length(p_answers) <> total_items then
    raise sqlstate '22023' using message = 'Provide one selection array per exam item';
  end if;

  if exists (
    select 1
    from learning_private.exam_items i
    join jsonb_array_elements(p_answers) with ordinality a(sel, pos) on i.position = a.pos
    where i.exam_slug = p_exam_slug
      and (
        jsonb_typeof(a.sel) is distinct from 'array'
        or jsonb_array_length(a.sel) <> cardinality(i.correct_indices)
        or (
          select count(distinct (v.val)::integer)
          from jsonb_array_elements_text(a.sel) v(val)
          where v.val ~ '^[0-9]+$'
            and (v.val)::integer >= 0
            and (v.val)::integer < jsonb_array_length(i.options)
        ) <> cardinality(i.correct_indices)
      )
  ) then
    raise sqlstate '22023' using message = 'Invalid selection count or option index';
  end if;

  with graded as (
    select
      i.position,
      i.skill,
      i.format,
      i.cefr,
      i.correct_indices,
      i.explanation,
      i.distractor_rationales,
      (
        select array_agg((v.val)::smallint order by (v.val)::smallint)
        from jsonb_array_elements_text(a.sel) v(val)
      ) as selected_arr,
      (
        select array_agg(c order by c)
        from unnest(i.correct_indices) c
      ) as expected_arr
    from learning_private.exam_items i
    join jsonb_array_elements(p_answers) with ordinality a(sel, pos) on i.position = a.pos
    where i.exam_slug = p_exam_slug
  ),
  scored as (
    select *,
      (selected_arr = expected_arr) as is_correct
    from graded
  ),
  by_skill as (
    select
      skill,
      count(*) filter (where is_correct)::integer as correct,
      count(*)::integer as total
    from scored
    group by skill
  )
  select
    count(*) filter (where is_correct)::integer,
    (select coalesce(jsonb_object_agg(skill, jsonb_build_object('correct', correct, 'total', total)), '{}'::jsonb) from by_skill),
    jsonb_agg(
      jsonb_build_object(
        'position', position,
        'skill', skill,
        'format', format,
        'cefr', cefr,
        'selectedIndices', to_jsonb(selected_arr),
        'correctIndices', to_jsonb(expected_arr),
        'correct', is_correct,
        'explanation', explanation,
        'distractorRationales', distractor_rationales
      )
      order by position
    )
  into points, skill_breakdown, feedback
  from scored;

  acc_pct := round((points::numeric / total_items) * 100)::integer;
  cefr_est := case
    when p_exam_slug = 'advanced-c1-c2-drill' and acc_pct >= 80 then 'C2'
    when acc_pct >= 75 then 'C1'
    when acc_pct >= 50 then 'B2'
    else 'B1'
  end;

  result := jsonb_build_object(
    'examSlug', p_exam_slug,
    'requestKey', p_request_key,
    'score', points,
    'total', total_items,
    'accuracyPercent', acc_pct,
    'estimatedCefr', cefr_est,
    'skills', skill_breakdown,
    'durationSeconds', p_duration_seconds,
    'feedback', feedback
  );

  insert into learning_private.exam_sessions (
    learner, request_key, exam_slug, answers, score, total,
    accuracy_percent, estimated_cefr, duration_seconds, receipt
  ) values (
    u, p_request_key, p_exam_slug, p_answers, points, total_items,
    acc_pct, cefr_est, p_duration_seconds, result
  );

  return result;
end $$;

create function public.get_advanced_exam_history() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'examSlug', s.exam_slug,
      'requestKey', s.request_key,
      'score', s.score,
      'total', s.total,
      'accuracyPercent', s.accuracy_percent,
      'estimatedCefr', s.estimated_cefr,
      'durationSeconds', s.duration_seconds,
      'submittedAt', s.submitted_at
    )
    order by s.submitted_at desc, s.id desc
  ), '[]'::jsonb)
  from learning_private.exam_sessions s
  where s.learner = learning_private.require_user()
$$;

revoke all on function public.list_advanced_exams(),
  public.get_advanced_exam(text),
  public.submit_advanced_exam(text, uuid, jsonb, integer),
  public.get_advanced_exam_history()
  from public, anon, authenticated;

grant execute on function public.list_advanced_exams(),
  public.get_advanced_exam(text),
  public.submit_advanced_exam(text, uuid, jsonb, integer),
  public.get_advanced_exam_history()
  to authenticated;

commit;