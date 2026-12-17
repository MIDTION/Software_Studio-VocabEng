import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const file = name => new URL(`../../database/supabase/migrations/${name}.sql`, import.meta.url);
const seedIds = ['10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002'];

test('upgrading a two-lesson database preserves existing receipts, EXP and separate account progress', async () => {
  const db = new PGlite();
  try {
    const apply = async name => db.exec(await readFile(file(name), 'utf8'));
    const query = async (sql, args) => (await db.query(sql, args)).rows;
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
    for (const id of seedIds) await query('insert into auth.users(id) values ($1)', [id]);
    const login = async id => {
      await db.exec('reset role');
      await query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
      await db.exec('set role authenticated');
    };
    const home = async () => (await query('select public.learning_overview() as data'))[0].data;
    const wrong = JSON.stringify(['a','a','a','a','a']);
    const submit = async (lesson, key) => (await query('select public.submit_lesson($1,$2,$3::jsonb) as data', [lesson,key,wrong]))[0].data;
    await apply('202612170001_learning');
    await apply('202612170002_campus_content');
    await login(seedIds[0]);
    const grammarKey = randomUUID();
    const receipt = await submit('present-simple', grammarKey);
    await submit('campus-calls', randomUUID());
    const before = await home();
    assert.equal(before.total,2);
    assert.equal(before.completed,2);
    assert.equal(before.nextLesson,null);

    await db.exec('reset role');
    await apply('202612170004_unit01_expansion');
    await login(seedIds[0]);
    const after = await home();
    assert.equal(after.total,4);
    assert.equal(after.completed,2);
    assert.equal(after.nextLesson,'past-simple');
    assert.equal(after.xp,before.xp);
    assert.deepEqual(after.skills,before.skills);
    assert.deepEqual(await submit('present-simple', grammarKey), receipt);
    assert.equal((await home()).xp,before.xp);
    await login(seedIds[1]);
    const independent = await home();
    assert.equal(independent.completed,0);
    assert.equal(independent.xp,0);
    assert.equal(independent.nextLesson,'present-simple');
  } finally { await db.close(); }
});
