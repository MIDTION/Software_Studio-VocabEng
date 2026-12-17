begin;

create table learning_private.morphemes (
  slug text primary key,
  kind text not null check (kind in ('prefix', 'root', 'suffix')),
  form text not null,
  meaning text not null,
  origin text not null default 'Latin'
);

create table learning_private.vocab_words (
  slug text primary key,
  word text not null unique,
  cefr text not null check (cefr in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  part_of_speech text not null,
  meaning text not null,
  example_sentence text not null
);

create table learning_private.vocab_morphemes (
  word_slug text references learning_private.vocab_words(slug) on delete cascade,
  morpheme_slug text references learning_private.morphemes(slug) on delete cascade,
  position smallint not null check (position > 0),
  primary key (word_slug, morpheme_slug)
);

create table learning_private.saved_vocab (
  learner uuid references auth.users(id) on delete cascade,
  word_slug text references learning_private.vocab_words(slug) on delete cascade,
  mastered boolean not null default false,
  review_count integer not null default 0 check (review_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (learner, word_slug)
);

alter table learning_private.morphemes enable row level security;
alter table learning_private.vocab_words enable row level security;
alter table learning_private.vocab_morphemes enable row level security;
alter table learning_private.saved_vocab enable row level security;

revoke all on learning_private.morphemes, learning_private.vocab_words,
  learning_private.vocab_morphemes, learning_private.saved_vocab
  from public, anon, authenticated;

insert into learning_private.morphemes (slug, kind, form, meaning, origin) values
  ('pre', 'prefix', 'pre-', 'before', 'Latin'),
  ('re', 'prefix', 're-', 'again or back', 'Latin'),
  ('in', 'prefix', 'in-', 'into or upon', 'Latin'),
  ('contra', 'prefix', 'contra-', 'against', 'Latin'),
  ('trans', 'prefix', 'trans-', 'across', 'Latin'),
  ('sub', 'prefix', 'sub-', 'under', 'Latin'),
  ('per', 'prefix', 'per-', 'through', 'Latin'),
  ('spect', 'root', 'spect', 'look or see', 'Latin'),
  ('dict', 'root', 'dict', 'say or speak', 'Latin'),
  ('port', 'root', 'port', 'carry', 'Latin'),
  ('cred', 'root', 'cred', 'believe or trust', 'Latin'),
  ('scribe', 'root', 'scribe / script', 'write', 'Latin'),
  ('able', 'suffix', '-able / -ible', 'capable of being', 'Latin'),
  ('ive', 'suffix', '-ive', 'having the quality of', 'Latin');

insert into learning_private.vocab_words (slug, word, cefr, part_of_speech, meaning, example_sentence) values
  ('inspect', 'inspect', 'B1', 'verb', 'examine carefully to check condition or quality', 'The coordinator will inspect the audio lab before the exam.'),
  ('respect', 'respect', 'B1', 'noun', 'admiration or careful regard for someone or something', 'Academic writing requires respect for verified sources.'),
  ('perspective', 'perspective', 'B2', 'noun', 'a particular attitude toward or way of regarding something', 'Reading international journals broadens your perspective on research.'),
  ('predict', 'predict', 'B1', 'verb', 'say what will happen in the future based on evidence', 'Mock scores help predict readiness for the exit exam.'),
  ('contradict', 'contradict', 'B2', 'verb', 'assert the opposite of a statement made by someone', 'The new survey data contradict the earlier assumption.'),
  ('transfer', 'transfer', 'B1', 'verb', 'move from one place, context, or account to another', 'Students can transfer credits after completing the orientation.'),
  ('portable', 'portable', 'B1', 'adjective', 'able to be easily carried or moved', 'A portable audio recorder helps during field interviews.'),
  ('credible', 'credible', 'C1', 'adjective', 'able to be believed and convincing', 'Every academic argument needs credible empirical evidence.'),
  ('reversible', 'reversible', 'C1', 'adjective', 'capable of being undone or returned to a previous state', 'Ensure database changes remain reversible during staging tests.'),
  ('subscribe', 'subscribe', 'B2', 'verb', 'agree to receive or express support for an idea', 'Many linguists subscribe to usage-based theories of grammar.');

insert into learning_private.vocab_morphemes (word_slug, morpheme_slug, position) values
  ('inspect', 'in', 1),
  ('inspect', 'spect', 2),
  ('respect', 're', 1),
  ('respect', 'spect', 2),
  ('perspective', 'per', 1),
  ('perspective', 'spect', 2),
  ('perspective', 'ive', 3),
  ('predict', 'pre', 1),
  ('predict', 'dict', 2),
  ('contradict', 'contra', 1),
  ('contradict', 'dict', 2),
  ('transfer', 'trans', 1),
  ('portable', 'port', 1),
  ('portable', 'able', 2),
  ('credible', 'cred', 1),
  ('credible', 'able', 2),
  ('reversible', 're', 1),
  ('reversible', 'able', 2),
  ('subscribe', 'sub', 1),
  ('subscribe', 'scribe', 2);

create function public.get_root_universe(p_cefr text default null, p_query text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  q text := nullif(btrim(coalesce(p_query, '')), '');
begin
  if p_cefr is not null and p_cefr not in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2') then
    raise sqlstate '22023' using message = 'Invalid CEFR level';
  end if;

  return jsonb_build_object(
    'morphemes', (
      select coalesce(jsonb_agg(
        jsonb_build_object('slug', m.slug, 'kind', m.kind, 'form', m.form, 'meaning', m.meaning, 'origin', m.origin)
        order by m.kind, m.slug
      ), '[]'::jsonb)
      from learning_private.morphemes m
    ),
    'words', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'slug', w.slug,
          'word', w.word,
          'cefr', w.cefr,
          'partOfSpeech', w.part_of_speech,
          'meaning', w.meaning,
          'exampleSentence', w.example_sentence,
          'saved', sv.word_slug is not null,
          'mastered', coalesce(sv.mastered, false),
          'reviewCount', coalesce(sv.review_count, 0),
          'morphemes', (
            select coalesce(jsonb_agg(
              jsonb_build_object('slug', m.slug, 'kind', m.kind, 'form', m.form, 'meaning', m.meaning)
              order by vm.position
            ), '[]'::jsonb)
            from learning_private.vocab_morphemes vm
            join learning_private.morphemes m on m.slug = vm.morpheme_slug
            where vm.word_slug = w.slug
          )
        )
        order by w.cefr, w.word
      ), '[]'::jsonb)
      from learning_private.vocab_words w
      left join learning_private.saved_vocab sv
        on sv.learner = u and sv.word_slug = w.slug
      where (p_cefr is null or w.cefr = p_cefr)
        and (
          q is null
          or w.word ilike '%' || q || '%'
          or w.meaning ilike '%' || q || '%'
          or exists (
            select 1
            from learning_private.vocab_morphemes vm
            join learning_private.morphemes m on m.slug = vm.morpheme_slug
            where vm.word_slug = w.slug
              and (m.form ilike '%' || q || '%' or m.meaning ilike '%' || q || '%')
          )
        )
    )
  );
end $$;

create function public.save_vocab_card(p_word_slug text, p_saved boolean default true, p_mastered boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  row_out learning_private.saved_vocab%rowtype;
begin
  if p_word_slug is null or not exists (select 1 from learning_private.vocab_words where slug = p_word_slug) then
    raise sqlstate '22023' using message = 'Unknown vocabulary word';
  end if;

  if coalesce(p_saved, true) = false then
    delete from learning_private.saved_vocab
    where learner = u and word_slug = p_word_slug;
    return jsonb_build_object('wordSlug', p_word_slug, 'saved', false, 'mastered', false, 'reviewCount', 0);
  end if;

  insert into learning_private.saved_vocab (learner, word_slug, mastered, review_count, updated_at)
  values (u, p_word_slug, coalesce(p_mastered, false), 1, now())
  on conflict (learner, word_slug) do update
    set mastered = coalesce(p_mastered, false),
        review_count = learning_private.saved_vocab.review_count + 1,
        updated_at = now()
  returning * into row_out;

  return jsonb_build_object(
    'wordSlug', row_out.word_slug,
    'saved', true,
    'mastered', row_out.mastered,
    'reviewCount', row_out.review_count
  );
end $$;

create function public.get_vocab_quiz(p_limit smallint default 5) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform learning_private.require_user();
  if p_limit is null or p_limit < 1 or p_limit > 20 then
    raise sqlstate '22023' using message = 'Limit must be between 1 and 20';
  end if;

  return (
    select coalesce(jsonb_agg(item), '[]'::jsonb)
    from (
      select jsonb_build_object(
        'slug', w.slug,
        'word', w.word,
        'cefr', w.cefr,
        'partOfSpeech', w.part_of_speech,
        'answer', w.meaning,
        'distractors', (
          select coalesce(jsonb_agg(d.meaning order by d.slug), '[]'::jsonb)
          from (
            select vw.slug, vw.meaning
            from learning_private.vocab_words vw
            where vw.slug <> w.slug
            order by md5(w.slug || ':' || vw.slug)
            limit 3
          ) d
        )
      ) as item
      from learning_private.vocab_words w
      order by w.cefr desc, w.word
      limit p_limit
    ) sub
  );
end $$;

revoke all on function public.get_root_universe(text, text),
  public.save_vocab_card(text, boolean, boolean),
  public.get_vocab_quiz(smallint)
  from public, anon, authenticated;

grant execute on function public.get_root_universe(text, text),
  public.save_vocab_card(text, boolean, boolean),
  public.get_vocab_quiz(smallint)
  to authenticated;

commit;
