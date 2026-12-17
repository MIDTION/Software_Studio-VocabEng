import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

test('lesson audio: private, authenticated read of only approved WAVs, no writes', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(bucket_id text,name text);
      alter table storage.objects enable row level security;
      grant usage on schema storage to anon,authenticated;
      grant select,insert,update,delete on storage.objects to anon,authenticated;`);
    const path = new URL('../../database/supabase/migrations/202612170003_lesson_audio.sql',import.meta.url);
    assert.ok(await readFile(path,'utf8').catch(()=>null), 'Private audio bucket/policy migration is missing');
    await db.exec(await readFile(path,'utf8'));
    await db.exec(await readFile(new URL('../../database/supabase/migrations/202612170005_short_talks_audio.sql',import.meta.url),'utf8'));
    const { rows: [bucket] } = await db.query("select public,allowed_mime_types from storage.buckets where id='lesson-audio'");
    assert.equal(bucket.public,false);
    assert.deepEqual(bucket.allowed_mime_types,['audio/wav','audio/x-wav']);
    await db.exec("insert into storage.objects values('lesson-audio','campus-calls.wav'),('lesson-audio','short-talks.wav'),('lesson-audio','not-a-lesson.wav'),('unrelated','campus-calls.wav'); set role anon");
    assert.deepEqual((await db.query('select * from storage.objects')).rows,[]);
    await db.exec('set role authenticated');
    assert.deepEqual((await db.query('select * from storage.objects order by name')).rows,[{bucket_id:'lesson-audio',name:'campus-calls.wav'},{bucket_id:'lesson-audio',name:'short-talks.wav'}]);
    await assert.rejects(()=>db.exec("insert into storage.objects values('lesson-audio','campus-calls.wav')"),{code:'42501'});
    assert.equal((await db.query('delete from storage.objects returning *')).rows.length,0);
  } finally { await db.close(); }
});