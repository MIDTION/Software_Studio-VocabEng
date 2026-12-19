import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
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
    '202612170007_advanced_exams',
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

test('anonymous users cannot access advanced exams or exam tables', async () => {
  const db = await setupDb();
  try {
    await db.exec('set role anon');
    await assert.rejects(db.query('select public.list_advanced_exams()'), /42501|permission denied/);
    await assert.rejects(db.query("select public.get_advanced_exam('exit-b2-c1-mock')"), /42501|permission denied/);
    await assert.rejects(
      db.query('select public.submit_advanced_exam($1, $2, $3::jsonb, $4)', ['exit-b2-c1-mock', randomUUID(), '[[0],[1],[0],[1],[1],[1]]', 300]),
      /42501|permission denied/,
    );
    await assert.rejects(db.query('select public.get_advanced_exam_history()'), /42501|permission denied/);
  } finally {
    await db.close();
  }
});

test('get_advanced_exam hides solutions and rationales while exposing skills and requiredSelections', async () => {
  const db = await setupDb();
  try {
    await login(db, seedIds[0]);
    const list = (await db.query('select public.list_advanced_exams() as data')).rows[0].data;
    assert.deepEqual(list.map(e => e.slug), ['advanced-c1-c2-drill', 'exit-b2-c1-mock']);

    const mock = (await db.query("select public.get_advanced_exam('exit-b2-c1-mock') as data")).rows[0].data;
    assert.equal(mock.questions.length, 6);
    assert.doesNotMatch(JSON.stringify(mock), /correctIndices|explanation|distractorRationales/i);
    assert.deepEqual(mock.questions.map(q => q.skill), ['vocabulary', 'vocabulary', 'grammar', 'grammar', 'reading', 'reading']);
    assert.ok(mock.questions.every(q => q.requiredSelections === 1 && q.options.length === 4));

    const drill = (await db.query("select public.get_advanced_exam('advanced-c1-c2-drill') as data")).rows[0].data;
    assert.equal(drill.questions.length, 6);
    assert.doesNotMatch(JSON.stringify(drill), /correctIndices|explanation|distractorRationales/i);
    assert.equal(drill.questions[0].format, 'sentence_equivalence');
    assert.equal(drill.questions[0].requiredSelections, 2);
    assert.equal(drill.questions[0].options.length, 6);

    await assert.rejects(db.query("select public.get_advanced_exam('unknown-exam')"), /Unknown exam set/);
  } finally {
    await db.close();
  }
});

test('submit_advanced_exam grades Exit B2-C1 and C1-C2 drills idempotently with skill breakdown and without affecting Unit 01', async () => {
  const db = await setupDb();
  try {
    await login(db, seedIds[0]);
    const overviewBefore = (await db.query('select public.learning_overview() as data')).rows[0].data;

    // Invalid payloads rejected
    await assert.rejects(
      db.query('select public.submit_advanced_exam($1, $2, $3::jsonb, $4)', ['advanced-c1-c2-drill', randomUUID(), '[[0],[0,3],[1,3],[1],[0,2],[1]]', 120]),
      /Invalid selection count or option index/,
    );
    await assert.rejects(
      db.query('select public.submit_advanced_exam($1, $2, $3::jsonb, $4)', ['advanced-c1-c2-drill', randomUUID(), '[[0,0],[0,3],[1,3],[1],[0,2],[1]]', 120]),
      /Invalid selection count or option index/,
    );
    await assert.rejects(
      db.query('select public.submit_advanced_exam($1, $2, $3::jsonb, $4)', ['exit-b2-c1-mock', randomUUID(), '[[0],[1],[0],[1],[1],[1]]', -5]),
      /Duration must be non-negative/,
    );

    // Submit Exit B2-C1 Mock with 1 wrong grammar item
    const mockKey = randomUUID();
    const mockReceipt = (await db.query(
      'select public.submit_advanced_exam($1, $2, $3::jsonb, $4) as data',
      ['exit-b2-c1-mock', mockKey, '[[0],[1],[0],[0],[1],[1]]', 510],
    )).rows[0].data;
    assert.equal(mockReceipt.score, 5);
    assert.equal(mockReceipt.total, 6);
    assert.equal(mockReceipt.accuracyPercent, 83);
    assert.equal(mockReceipt.estimatedCefr, 'C1');
    assert.deepEqual(mockReceipt.skills, {
      grammar: { correct: 1, total: 2 },
      reading: { correct: 2, total: 2 },
      vocabulary: { correct: 2, total: 2 },
    });

    // Perfect C1-C2 drill (including reversed index order [2, 0] for item 1)
    const drillKey = randomUUID();
    const drillAnswers = JSON.stringify([[2, 0], [0, 3], [1, 3], [1], [0, 2], [1]]);
    const drillReceipt = (await db.query(
      'select public.submit_advanced_exam($1, $2, $3::jsonb, $4) as data',
      ['advanced-c1-c2-drill', drillKey, drillAnswers, 420],
    )).rows[0].data;

    assert.equal(drillReceipt.score, 6);
    assert.equal(drillReceipt.total, 6);
    assert.equal(drillReceipt.accuracyPercent, 100);
    assert.equal(drillReceipt.estimatedCefr, 'C2');
    assert.ok(drillReceipt.feedback.every(f => f.correct === true && f.explanation && f.distractorRationales));

    // Idempotent retry returns identical receipt; changed payload with same key fails
    const retry = (await db.query(
      'select public.submit_advanced_exam($1, $2, $3::jsonb, $4) as data',
      ['advanced-c1-c2-drill', drillKey, drillAnswers, 420],
    )).rows[0].data;
    assert.deepEqual(retry, drillReceipt);

    await assert.rejects(
      db.query('select public.submit_advanced_exam($1, $2, $3::jsonb, $4)', ['advanced-c1-c2-drill', drillKey, '[[0,1],[0,3],[1,3],[1],[0,2],[1]]', 420]),
      /Request key already used with different exam data/,
    );

    // Unit 01 overview must remain untouched
    const overviewAfter = (await db.query('select public.learning_overview() as data')).rows[0].data;
    assert.deepEqual(overviewAfter, overviewBefore);

    // History & isolation across learners
    const historyA = (await db.query('select public.get_advanced_exam_history() as data')).rows[0].data;
    assert.equal(historyA.length, 2);

    await login(db, seedIds[1]);
    const historyB = (await db.query('select public.get_advanced_exam_history() as data')).rows[0].data;
    assert.deepEqual(historyB, []);
    const listB = (await db.query('select public.list_advanced_exams() as data')).rows[0].data;
    assert.ok(listB.every(e => e.attemptCount === 0 && e.bestScore === null));
    await assert.rejects(db.query('select * from learning_private.exam_sessions'), /42501|permission denied/);
  } finally {
    await db.close();
  }
});

test('advanced exam expansion adds 3 C1-C2 sets (24 items) and grades them accurately', async () => {
  const db = await setupDb();
  try {
    await db.exec(await readFile(file('202612190011_advanced_exam_expansion'), 'utf8'));
    await login(db, seedIds[0]);
    const list = (await db.query('select public.list_advanced_exams() as data')).rows[0].data;
    assert.deepEqual(list.map(e => e.slug), [
      'academic-grammar-c1',
      'advanced-c1-c2-drill',
      'exit-b2-c1-mock',
      'gre-ielts-collocation-c2',
      'reading-inference-c1-c2',
    ]);
    const totalQuestions = list.reduce((n, e) => n + e.questionCount, 0);
    assert.equal(totalQuestions, 36);

    const gExam = (await db.query("select public.get_advanced_exam('academic-grammar-c1') as data")).rows[0].data;
    assert.equal(gExam.questions.length, 8);
    assert.doesNotMatch(JSON.stringify(gExam), /correctIndices|explanation|distractorRationales/i);

    const receipt = (await db.query(
      'select public.submit_advanced_exam($1, $2, $3::jsonb, $4) as data',
      ['academic-grammar-c1', randomUUID(), '[[0],[0],[0],[0],[0],[0],[0],[0]]', 320],
    )).rows[0].data;
    assert.equal(receipt.score, 8);
    assert.equal(receipt.accuracyPercent, 100);
    assert.equal(receipt.estimatedCefr, 'C1');
  } finally {
    await db.close();
  }
});

test('80-question exam expansion adds 4 sets (44 items -> 80 total) and grades accurately', async () => {
  const db = await setupDb();
  try {
    await db.exec(await readFile(file('202612190011_advanced_exam_expansion'), 'utf8'));
    await db.exec(await readFile(file('202612190012_advanced_exam_80'), 'utf8'));
    await login(db, seedIds[0]);
    const list = (await db.query('select public.list_advanced_exams() as data')).rows[0].data;
    assert.equal(list.length, 9);
    assert.equal(list.reduce((n, e) => n + e.questionCount, 0), 80);

    const g2 = (await db.query("select public.get_advanced_exam('c1-advanced-grammar-2') as data")).rows[0].data;
    assert.equal(g2.questions.length, 11);
    assert.doesNotMatch(JSON.stringify(g2), /correctIndices|explanation|distractorRationales/i);
    const g2Receipt = (await db.query(
      'select public.submit_advanced_exam($1, $2, $3::jsonb, $4) as data',
      ['c1-advanced-grammar-2', randomUUID(), JSON.stringify(Array.from({ length: 11 }, () => [0])), 410],
    )).rows[0].data;
    assert.equal(g2Receipt.score, 11);
    assert.equal(g2Receipt.accuracyPercent, 100);

    const gre2Answers = [[0,2],[0,2],[0,2],[0],[0,2],[0,2],[0],[0,2],[0,2],[0],[0,2]];
    const gre2Receipt = (await db.query(
      'select public.submit_advanced_exam($1, $2, $3::jsonb, $4) as data',
      ['c2-gre-equivalence-2', randomUUID(), JSON.stringify(gre2Answers), 480],
    )).rows[0].data;
    assert.equal(gre2Receipt.score, 11);
    assert.equal(gre2Receipt.total, 11);
  } finally {
    await db.close();
  }
});
