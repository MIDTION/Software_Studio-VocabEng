begin;

create table learning_private.closet_items (
  slug text primary key,
  name text not null,
  category text not null check (category in ('hat', 'glasses', 'outfit')),
  price integer not null check (price >= 0),
  is_starter boolean not null default false
);

create table learning_private.profiles (
  learner uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'ผู้เรียน' check (char_length(btrim(display_name)) between 1 and 40),
  equipped_item text not null default 'starter-red' references learning_private.closet_items(slug),
  updated_at timestamptz not null default now()
);

create table learning_private.owned_items (
  learner uuid references auth.users(id) on delete cascade,
  item_slug text references learning_private.closet_items(slug),
  acquired_at timestamptz not null default now(),
  primary key (learner, item_slug)
);

create table learning_private.coin_ledger (
  id bigint generated always as identity primary key,
  learner uuid not null references auth.users(id) on delete cascade,
  request_key uuid not null,
  delta integer not null check (delta <> 0),
  reason text not null,
  created_at timestamptz not null default now(),
  unique (learner, request_key)
);

create index coin_ledger_learner_idx on learning_private.coin_ledger(learner, id);

create table learning_private.daily_quests (
  slug text primary key,
  title text not null,
  reward_coins integer not null check (reward_coins > 0),
  required_lessons smallint not null check (required_lessons > 0)
);

create table learning_private.quest_claims (
  learner uuid references auth.users(id) on delete cascade,
  quest_slug text references learning_private.daily_quests(slug),
  quest_date date not null,
  request_key uuid not null,
  reward_coins integer not null check (reward_coins > 0),
  claimed_at timestamptz not null default now(),
  primary key (learner, quest_slug, quest_date),
  unique (learner, request_key)
);

alter table learning_private.closet_items enable row level security;
alter table learning_private.profiles enable row level security;
alter table learning_private.owned_items enable row level security;
alter table learning_private.coin_ledger enable row level security;
alter table learning_private.daily_quests enable row level security;
alter table learning_private.quest_claims enable row level security;

revoke all on learning_private.closet_items, learning_private.profiles,
  learning_private.owned_items, learning_private.coin_ledger,
  learning_private.daily_quests, learning_private.quest_claims
  from public, anon, authenticated;

insert into learning_private.closet_items (slug, name, category, price, is_starter) values
  ('starter-red', 'Berry Classic', 'outfit', 0, true),
  ('study-glasses', 'Study Glasses', 'glasses', 20, false),
  ('grad-cap', 'Graduation Cap', 'hat', 40, false),
  ('detective-coat', 'Berry Detective Coat', 'outfit', 80, false);

insert into learning_private.daily_quests (slug, title, reward_coins, required_lessons) values
  ('finish-lesson-today', 'จบบทเรียนวันนี้', 20, 1);

create function public.get_learner_hub() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  today_bkk date := (now() at time zone 'Asia/Bangkok')::date;
  d_name text;
  eq_item text;
  coin_bal integer;
  lessons_today integer;
begin
  select p.display_name, p.equipped_item into d_name, eq_item
  from learning_private.profiles p
  where p.learner = u;

  d_name := coalesce(d_name, 'ผู้เรียน');
  eq_item := coalesce(eq_item, 'starter-red');

  select coalesce(sum(c.delta), 0)::integer into coin_bal
  from learning_private.coin_ledger c
  where c.learner = u;

  select count(*)::integer into lessons_today
  from learning_private.attempts a
  where a.learner = u
    and (a.created_at at time zone 'Asia/Bangkok')::date = today_bkk;

  return jsonb_build_object(
    'displayName', d_name,
    'equippedItem', eq_item,
    'coins', coin_bal,
    'items', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'slug', ci.slug,
          'name', ci.name,
          'category', ci.category,
          'price', ci.price,
          'isStarter', ci.is_starter,
          'owned', (ci.is_starter or oi.item_slug is not null),
          'equipped', (ci.slug = eq_item)
        )
        order by ci.price, ci.slug
      ), '[]'::jsonb)
      from learning_private.closet_items ci
      left join learning_private.owned_items oi
        on oi.learner = u and oi.item_slug = ci.slug
    ),
    'quests', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'slug', dq.slug,
          'title', dq.title,
          'rewardCoins', dq.reward_coins,
          'requiredLessons', dq.required_lessons,
          'completedToday', lessons_today,
          'canClaim', (lessons_today >= dq.required_lessons and qc.quest_slug is null),
          'claimedToday', (qc.quest_slug is not null),
          'questDate', today_bkk
        )
        order by dq.slug
      ), '[]'::jsonb)
      from learning_private.daily_quests dq
      left join learning_private.quest_claims qc
        on qc.learner = u and qc.quest_slug = dq.slug and qc.quest_date = today_bkk
    )
  );
end $$;

create function public.update_profile_name(p_display_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  cleaned text := btrim(coalesce(p_display_name, ''));
begin
  if char_length(cleaned) < 1 or char_length(cleaned) > 40 then
    raise sqlstate '22023' using message = 'Display name must be 1 to 40 characters';
  end if;

  insert into learning_private.profiles (learner, display_name, updated_at)
  values (u, cleaned, now())
  on conflict (learner) do update
    set display_name = excluded.display_name,
        updated_at = now();

  return public.get_learner_hub();
end $$;

create function public.equip_closet_item(p_item_slug text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  item_row learning_private.closet_items%rowtype;
begin
  select * into item_row from learning_private.closet_items where slug = p_item_slug;
  if not found then
    raise sqlstate '22023' using message = 'Unknown closet item';
  end if;

  if not item_row.is_starter and not exists (
    select 1 from learning_private.owned_items oi
    where oi.learner = u and oi.item_slug = p_item_slug
  ) then
    raise sqlstate '42501' using message = 'Item not owned';
  end if;

  insert into learning_private.profiles (learner, equipped_item, updated_at)
  values (u, p_item_slug, now())
  on conflict (learner) do update
    set equipped_item = excluded.equipped_item,
        updated_at = now();

  return public.get_learner_hub();
end $$;

create function public.buy_closet_item(p_item_slug text, p_request_key uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  item_row learning_private.closet_items%rowtype;
  old_ledger learning_private.coin_ledger%rowtype;
  bal integer;
begin
  if p_request_key is null or p_item_slug is null then
    raise sqlstate '22023' using message = 'Expected item slug and request UUID';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(u::text, 99101));

  select * into old_ledger
  from learning_private.coin_ledger c
  where c.learner = u and c.request_key = p_request_key;

  if found then
    if old_ledger.reason is distinct from ('buy:' || p_item_slug) then
      raise sqlstate '22023' using message = 'Request key already used with different action';
    end if;
    select coalesce(sum(c.delta), 0)::integer into bal
    from learning_private.coin_ledger c where c.learner = u;
    return jsonb_build_object(
      'itemSlug', p_item_slug,
      'price', abs(old_ledger.delta),
      'coins', bal,
      'owned', true
    );
  end if;

  select * into item_row from learning_private.closet_items where slug = p_item_slug;
  if not found or item_row.is_starter or item_row.price <= 0 then
    raise sqlstate '22023' using message = 'Item cannot be purchased';
  end if;

  if exists (
    select 1 from learning_private.owned_items oi
    where oi.learner = u and oi.item_slug = p_item_slug
  ) then
    raise sqlstate '22023' using message = 'Item already owned';
  end if;

  select coalesce(sum(c.delta), 0)::integer into bal
  from learning_private.coin_ledger c
  where c.learner = u;

  if bal < item_row.price then
    raise sqlstate '22023' using message = 'Insufficient coins';
  end if;

  insert into learning_private.coin_ledger (learner, request_key, delta, reason)
  values (u, p_request_key, -item_row.price, 'buy:' || p_item_slug);

  insert into learning_private.owned_items (learner, item_slug)
  values (u, p_item_slug);

  return jsonb_build_object(
    'itemSlug', p_item_slug,
    'price', item_row.price,
    'coins', bal - item_row.price,
    'owned', true
  );
end $$;

create function public.claim_daily_quest(p_quest_slug text, p_request_key uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := learning_private.require_user();
  today_bkk date := (now() at time zone 'Asia/Bangkok')::date;
  q_row learning_private.daily_quests%rowtype;
  old_claim learning_private.quest_claims%rowtype;
  lessons_today integer;
  bal integer;
begin
  if p_request_key is null or p_quest_slug is null then
    raise sqlstate '22023' using message = 'Expected quest slug and request UUID';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(u::text, 99101));

  select * into old_claim
  from learning_private.quest_claims qc
  where qc.learner = u and qc.request_key = p_request_key;

  if found then
    if old_claim.quest_slug is distinct from p_quest_slug then
      raise sqlstate '22023' using message = 'Request key already used with different quest';
    end if;
    select coalesce(sum(c.delta), 0)::integer into bal
    from learning_private.coin_ledger c where c.learner = u;
    return jsonb_build_object(
      'questSlug', old_claim.quest_slug,
      'questDate', old_claim.quest_date,
      'rewardCoins', old_claim.reward_coins,
      'coins', bal,
      'claimed', true
    );
  end if;

  select * into q_row from learning_private.daily_quests where slug = p_quest_slug;
  if not found then
    raise sqlstate '22023' using message = 'Unknown quest';
  end if;

  if exists (
    select 1 from learning_private.quest_claims qc
    where qc.learner = u and qc.quest_slug = p_quest_slug and qc.quest_date = today_bkk
  ) then
    raise sqlstate '22023' using message = 'Quest already claimed today';
  end if;

  select count(*)::integer into lessons_today
  from learning_private.attempts a
  where a.learner = u
    and (a.created_at at time zone 'Asia/Bangkok')::date = today_bkk;

  if lessons_today < q_row.required_lessons then
    raise sqlstate '22023' using message = 'Complete a lesson today before claiming';
  end if;

  insert into learning_private.quest_claims (learner, quest_slug, quest_date, request_key, reward_coins)
  values (u, p_quest_slug, today_bkk, p_request_key, q_row.reward_coins);

  insert into learning_private.coin_ledger (learner, request_key, delta, reason)
  values (u, p_request_key, q_row.reward_coins, 'quest:' || p_quest_slug || ':' || today_bkk::text);

  select coalesce(sum(c.delta), 0)::integer into bal
  from learning_private.coin_ledger c where c.learner = u;

  return jsonb_build_object(
    'questSlug', p_quest_slug,
    'questDate', today_bkk,
    'rewardCoins', q_row.reward_coins,
    'coins', bal,
    'claimed', true
  );
end $$;

revoke all on function public.get_learner_hub(),
  public.update_profile_name(text),
  public.equip_closet_item(text),
  public.buy_closet_item(text, uuid),
  public.claim_daily_quest(text, uuid)
  from public, anon, authenticated;

grant execute on function public.get_learner_hub(),
  public.update_profile_name(text),
  public.equip_closet_item(text),
  public.buy_closet_item(text, uuid),
  public.claim_daily_quest(text, uuid)
  to authenticated;

commit;