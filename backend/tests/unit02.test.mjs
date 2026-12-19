import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';

const A = '10000000-0000-4000-8000-000000000001';
const B = '10000000-0000-4000-8000-000000000002';
const db = new PGlite();
const q = async (s, p) => (await db.query(s, p)).rows;
const rpc = async (name, params = []) =>
  (await q(`select public.${name}(${params.map((_, i) => '$' + (i + 1)).join(',')}) as result`, params))[0].result;
const find = name => readFile(new URL(`../../database/supabase/${name}`, import.meta.url), 'utf8');
const login = async id => {
  await db.exec('reset role');
  await q("select set_config('request.jwt.claim.sub',$1,false)", [id ?? '']);
  await db.exec(`set role ${id ? 'authenticated' : 'anon'}`);
};

const unit2Slugs = [
  'tenses-in-action',
  'past-and-future',
  'modals-conditionals',
  'clauses-voice',
  'thai-common-errors',
];

const unit2Answers = {
  'tenses-in-action': ['b', 'c', 'd', 'a', 'b', 'c', 'd', 'a', 'b', 'c'],
  'past-and-future': ['b', 'c', 'a', 'd', 'b', 'c', 'a', 'b', 'c', 'd'],
  'modals-conditionals': ['b', 'c', 'a', 'd', 'b', 'c', 'a', 'b', 'c', 'd'],
  'clauses-voice': ['b', 'c', 'a', 'd', 'b', 'c', 'a', 'b', 'c', 'd'],
  'thai-common-errors': ['b', 'c', 'a', 'd', 'b', 'c', 'a', 'b', 'c', 'd'],
};

before(async () => {
  await db.exec(`
    create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth to authenticated,anon;
    insert into auth.users values ('${A}'),('${B}');
  `);
  await db.exec(await find('migrations/202612170001_learning.sql'));
  await db.exec(await find('migrations/202612170002_campus_content.sql'));
  await db.exec(await find('migrations/202612170004_unit01_expansion.sql'));
  await db.exec(await find('migrations/202612190013_unit02_grammar_guide.sql'));
});

after(async () => db.close());

test('learning_overview exposes Unit 01 (4 lessons) and Unit 02 (5 lessons) dynamically', async () => {
  await login(A);
  const home = await rpc('learning_overview');
  assert.equal(home.total, 9);
  assert.equal(home.completed, 0);
  assert.equal(home.nextLesson, 'present-simple');
  assert.deepEqual(
    home.units.map(u => [u.unit, u.completed, u.total]),
    [[1, 0, 4], [2, 0, 5]],
  );
  assert.deepEqual(
    home.lessons.filter(l => l.unit === 2).map(l => l.slug),
    unit2Slugs,
  );
});

test('every Unit 02 lesson has 10 questions, 4 choices each, and leaks no answers', async () => {
  await login(A);
  for (const slug of unit2Slugs) {
    const lesson = await rpc('get_lesson', [slug]);
    assert.equal(lesson.skill, 'grammar');
    assert.equal(lesson.questions.length, 10, `${slug} should have 10 questions`);
    assert.deepEqual(lesson.questions.map(x => x.position), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const item of lesson.questions) {
      assert.equal(item.choices.length, 4);
    }
    assert.doesNotMatch(JSON.stringify(lesson), /correctChoice|transcript|explanation/i);
  }
});

test('submitting all Unit 02 lessons scores 10/10 each and rejects wrong answer count', async () => {
  await login(A);
  await assert.rejects(
    () => rpc('submit_lesson', ['tenses-in-action', randomUUID(), JSON.stringify(['a', 'b', 'c', 'd', 'a'])]),
    { code: '22023' },
  );
  for (const slug of unit2Slugs) {
    const receipt = await rpc('submit_lesson', [slug, randomUUID(), JSON.stringify(unit2Answers[slug])]);
    assert.equal(receipt.score, 10, `${slug} expected 10/10`);
    assert.equal(receipt.total, 10);
    assert.equal(receipt.xpAward, 100);
    assert.equal(receipt.feedback.length, 10);
  }
  const home = await rpc('learning_overview');
  assert.equal(home.completed, 5);
  assert.equal(home.xp, 500);
  assert.deepEqual(home.units.map(u => [u.unit, u.completed, u.total]), [[1, 0, 4], [2, 5, 5]]);
  assert.equal(home.nextLesson, 'present-simple');
});

test('units table and overview respect RLS and learner isolation', async () => {
  await login(null);
  await assert.rejects(() => rpc('learning_overview'), { code: '42501' });
  await login(B);
  await assert.rejects(() => q('select * from learning_private.units'), { code: '42501' });
  const homeB = await rpc('learning_overview');
  assert.equal(homeB.completed, 0);
  assert.equal(homeB.xp, 0);
});
