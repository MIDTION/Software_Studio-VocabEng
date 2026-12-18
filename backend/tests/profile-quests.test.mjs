import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const file = name => new URL(`../../database/supabase/migrations/${name}.sql`, import.meta.url);
const seedIds = ['10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002'];

async function setupDb({ prePopulateA = false } = {}) {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
  for (const id of seedIds) await db.query('insert into auth.users(id) values ($1)', [id]);
  for (const m of [
    '202612170001_learning',
    '202612170002_campus_content',
    '202612170004_unit01_expansion',
  ]) {
    await db.exec(await readFile(file(m), 'utf8'));
  }
  if (prePopulateA) {
    await login(db, seedIds[0]);
    await db.query("select public.submit_lesson('present-simple', $1, '[\"b\",\"c\",\"a\",\"b\",\"c\"]'::jsonb)", [randomUUID()]);
    await db.exec('reset role');
  }
  await db.exec(await readFile(file('202612180008_profile_closet_quests'), 'utf8'));
  await db.exec(await readFile(file('202612180009_berry_costumes'), 'utf8'));
  return db;
}

async function login(db, id) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.exec('set role authenticated');
}

test('anonymous users cannot call B18 profile, closet, or quest RPCs', async () => {
  const db = await setupDb();
  try {
    await db.exec('set role anon');
    await assert.rejects(db.query('select public.get_learner_hub()'), /42501|permission denied/);
    await assert.rejects(db.query("select public.update_profile_name('Berry')"), /42501|permission denied/);
    await assert.rejects(db.query("select public.equip_closet_item('starter-red')"), /42501|permission denied/);
    await assert.rejects(db.query('select public.buy_closet_item($1, $2)', ['study-glasses', randomUUID()]), /42501|permission denied/);
    await assert.rejects(db.query('select public.claim_daily_quest($1, $2)', ['finish-lesson-today', randomUUID()]), /42501|permission denied/);
    await assert.rejects(db.query('select * from learning_private.profiles'), /42501|permission denied/);
  } finally {
    await db.close();
  }
});

test('TC-10 & TC-11: quests award once per Bangkok day, closet purchases prevent negative coins, and accounts stay isolated', async () => {
  const db = await setupDb({ prePopulateA: true });
  try {
    // Existing user A without profiles row still loads hub and can claim quest for today's lesson
    await login(db, seedIds[0]);
    const overviewBefore = (await db.query('select public.learning_overview() as data')).rows[0].data;
    const hubInitial = (await db.query('select public.get_learner_hub() as data')).rows[0].data;
    assert.equal(hubInitial.displayName, 'ผู้เรียน');
    assert.equal(hubInitial.equippedItem, 'starter-red');
    for (const [slug,price] of Object.entries({
      'peach-bunny':80,'star-wizard':160,'puddle-frog':100,'sugar-chef':90,
      'ocean-sailor':120,'honey-bee':140,'rose-princess':180,
    })) {
      const costume = hubInitial.items.find(item => item.slug === slug);
      assert.equal(costume.price,price);
      assert.equal(costume.owned,false);
    }
    assert.equal(hubInitial.coins, 0);
    assert.equal(hubInitial.quests[0].canClaim, true);

    // Cannot equip unowned item or buy without coins
    await assert.rejects(db.query("select public.equip_closet_item('study-glasses')"), /Item not owned/);
    await assert.rejects(db.query('select public.buy_closet_item($1, $2)', ['study-glasses', randomUUID()]), /Insufficient coins/);

    // Claim daily quest idempotently
    const qKey1 = randomUUID();
    const claimed = (await db.query('select public.claim_daily_quest($1, $2) as data', ['finish-lesson-today', qKey1])).rows[0].data;
    assert.equal(claimed.rewardCoins, 20);
    assert.equal(claimed.coins, 20);
    assert.equal(claimed.claimed, true);

    // Same requestKey returns same receipt without adding coins
    const claimedRetry = (await db.query('select public.claim_daily_quest($1, $2) as data', ['finish-lesson-today', qKey1])).rows[0].data;
    assert.deepEqual(claimedRetry, claimed);

    // Different requestKey on same Bangkok day is rejected
    await assert.rejects(
      db.query('select public.claim_daily_quest($1, $2)', ['finish-lesson-today', randomUUID()]),
      /Quest already claimed today/,
    );

    // Update display name and buy Study Glasses (20 coins) idempotently
    const renamed = (await db.query("select public.update_profile_name('Berry Pro') as data")).rows[0].data;
    assert.equal(renamed.displayName, 'Berry Pro');

    const buyKey = randomUUID();
    const bought = (await db.query('select public.buy_closet_item($1, $2) as data', ['study-glasses', buyKey])).rows[0].data;
    assert.deepEqual(bought, { itemSlug: 'study-glasses', price: 20, coins: 0, owned: true });
    const buyRetry = (await db.query('select public.buy_closet_item($1, $2) as data', ['study-glasses', buyKey])).rows[0].data;
    assert.deepEqual(buyRetry, bought);

    // Cannot buy already owned item or exceed 0 coin balance
    await assert.rejects(db.query('select public.buy_closet_item($1, $2)', ['study-glasses', randomUUID()]), /Item already owned/);
    await assert.rejects(db.query('select public.buy_closet_item($1, $2)', ['grad-cap', randomUUID()]), /Insufficient coins/);

    // Equip newly purchased item
    const equipped = (await db.query("select public.equip_closet_item('study-glasses') as data")).rows[0].data;
    assert.equal(equipped.equippedItem, 'study-glasses');

    // EXP and learning_overview must remain completely unaffected
    const overviewAfter = (await db.query('select public.learning_overview() as data')).rows[0].data;
    assert.deepEqual(overviewAfter, overviewBefore);

    // Learner B cannot claim before finishing a lesson and sees zero of Learner A's coins/items/name
    await login(db, seedIds[1]);
    const hubB = (await db.query('select public.get_learner_hub() as data')).rows[0].data;
    assert.equal(hubB.displayName, 'ผู้เรียน');
    assert.equal(hubB.coins, 0);
    assert.equal(hubB.equippedItem, 'starter-red');
    assert.equal(hubB.quests[0].canClaim, false);
    assert.equal(hubB.items.find(i => i.slug === 'study-glasses').owned, false);
    await assert.rejects(
      db.query('select public.claim_daily_quest($1, $2)', ['finish-lesson-today', randomUUID()]),
      /Complete a lesson today before claiming/,
    );
    await assert.rejects(db.query("select public.equip_closet_item('study-glasses')"), /Item not owned/);

    // Simulate yesterday's claim in Asia/Bangkok for A -> A can claim again on a new Bangkok day
    await db.exec('reset role');
    await db.query("update learning_private.quest_claims set quest_date = quest_date - 1 where learner = $1", [seedIds[0]]);
    await login(db, seedIds[0]);
    const nextDayClaim = (await db.query('select public.claim_daily_quest($1, $2) as data', ['finish-lesson-today', randomUUID()])).rows[0].data;
    assert.equal(nextDayClaim.coins, 20);
  } finally {
    await db.close();
  }
});
