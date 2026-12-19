import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const file = name => new URL(`../../database/supabase/migrations/${name}.sql`, import.meta.url);
const seedIds = ['10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002'];

async function setupDb() {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
  for (const id of seedIds) await db.query('insert into auth.users(id) values ($1)', [id]);
  for (const m of [
    '202612170001_learning',
    '202612170002_campus_content',
    '202612170004_unit01_expansion',
    '202612170006_vocab_root_universe',
  ]) {
    await db.exec(await readFile(file(m), 'utf8'));
  }
  return db;
}

async function login(db, id) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.exec('set role authenticated');
}

test('anonymous users cannot call vocab or root universe RPCs', async () => {
  const db = await setupDb();
  try {
    await db.exec('set role anon');
    await assert.rejects(db.query('select public.get_root_universe()'), /42501|permission denied/);
    await assert.rejects(db.query("select public.save_vocab_card('inspect', true, false)"), /42501|permission denied/);
    await assert.rejects(db.query('select public.get_vocab_quiz(5::smallint)'), /42501|permission denied/);
  } finally {
    await db.close();
  }
});

test('get_root_universe filters by CEFR and morpheme/word query and rejects invalid CEFR', async () => {
  const db = await setupDb();
  try {
    await login(db, seedIds[0]);
    const all = (await db.query('select public.get_root_universe() as data')).rows[0].data;
    assert.ok(all.morphemes.length >= 10);
    assert.equal(all.words.length, 10);

    const c1 = (await db.query("select public.get_root_universe('C1', null) as data")).rows[0].data;
    assert.ok(c1.words.length >= 2);
    assert.ok(c1.words.every(w => w.cefr === 'C1'));

    const spect = (await db.query("select public.get_root_universe(null, 'spect') as data")).rows[0].data;
    const slugs = spect.words.map(w => w.slug).sort();
    assert.deepEqual(slugs, ['inspect', 'perspective', 'respect']);

    await assert.rejects(db.query("select public.get_root_universe('Z9', null)"), /Invalid CEFR level/);
  } finally {
    await db.close();
  }
});

test('saved_vocab is isolated per learner and does not affect learning_overview (FR-06)', async () => {
  const db = await setupDb();
  try {
    await login(db, seedIds[0]);
    const before = (await db.query('select public.learning_overview() as data')).rows[0].data;

    const saved = (await db.query("select public.save_vocab_card('credible', true, false) as data")).rows[0].data;
    assert.deepEqual(saved, { wordSlug: 'credible', saved: true, mastered: false, reviewCount: 1 });

    const mastered = (await db.query("select public.save_vocab_card('credible', true, true) as data")).rows[0].data;
    assert.deepEqual(mastered, { wordSlug: 'credible', saved: true, mastered: true, reviewCount: 2 });

    const quiz = (await db.query('select public.get_vocab_quiz(4::smallint) as data')).rows[0].data;
    assert.equal(quiz.length, 4);
    assert.ok(quiz.every(q => q.distractors.length === 3 && !q.distractors.includes(q.answer)));

    const after = (await db.query('select public.learning_overview() as data')).rows[0].data;
    assert.deepEqual(after, before);

    await login(db, seedIds[1]);
    const otherUniverse = (await db.query("select public.get_root_universe(null, 'credible') as data")).rows[0].data;
    assert.equal(otherUniverse.words[0].saved, false);
    assert.equal(otherUniverse.words[0].mastered, false);
    assert.equal(otherUniverse.words[0].reviewCount, 0);

    await login(db, seedIds[0]);
    const unsaved = (await db.query("select public.save_vocab_card('credible', false, false) as data")).rows[0].data;
    assert.deepEqual(unsaved, { wordSlug: 'credible', saved: false, mastered: false, reviewCount: 0 });

    await assert.rejects(db.query("select public.save_vocab_card('nonexistent', true, false)"), /Unknown vocabulary word/);
    await assert.rejects(db.query('select public.get_vocab_quiz(0::smallint)'), /Limit must be between 1 and 20/);
  } finally {
    await db.close();
  }
});

test('3000-word expansion keeps existing words, adds A1-C2 corpus, and queries quickly', async () => {
  const db = await setupDb();
  try {
    await db.exec(await readFile(file('202612190010_vocab_3000'), 'utf8'));
    await db.exec(await readFile(file('202612200014_morpheme_enrichment'), 'utf8'));
    await db.exec(await readFile(file('202612200014_morpheme_enrichment'), 'utf8'));
    await login(db, seedIds[0]);
    const t0 = performance.now();
    const full = (await db.query('select public.get_root_universe() as data')).rows[0].data;
    const elapsedMs = Math.round(performance.now() - t0);
    assert.equal(full.words.length, 3010);
    assert.ok(full.morphemes.length >= 400);
    const withRoot = full.words.filter(w => w.morphemes.some(m => m.kind === 'root')).length;
    assert.ok(withRoot >= 1200, `Expected >= 1200 words with roots, got ${withRoot}`);
    assert.ok(full.words.some(w => w.slug === 'credible' && w.morphemes.length >= 2));
    assert.ok(full.words.some(w => w.cefr === 'C2'));
    assert.ok(elapsedMs < 3000, `Expected fast query, got ${elapsedMs}ms`);
  } finally {
    await db.close();
  }
});
