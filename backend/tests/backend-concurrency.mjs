import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
process.env.PGCLIENTENCODING = 'UTF8';

const db = `vocabeng_test_${randomBytes(6).toString('hex')}`;
const port = process.env.VOCABENG_TEST_PGPORT;
if (!/^\d+$/.test(port ?? '')) throw Error('Set VOCABENG_TEST_PGPORT to a dedicated disposable PostgreSQL cluster.');
const shell = promisify(execFile);
const psql = async (target, ...args) => (await shell('psql', ['-X','-qAt','-w','-h','127.0.0.1','-p',port,'-U','vocabeng_test','-d',target,'-v','ON_ERROR_STOP=1',...args],{encoding:'utf8'})).stdout.trim();
const sql = (s)=>psql(db,'-c',s);
const who='10000000-0000-4000-8000-000000000001';
const session = `set request.jwt.claim.sub='${who}'; set role authenticated;`;
const request=(n)=>`public.submit_lesson('present-simple','20000000-0000-4000-8000-${String(n).padStart(12,'0')}','["b","c","a","b","c"]')`;
const overlap=async (first,second)=>{
 const a=sql(`begin; set application_name='vocabeng_first_writer'; ${session} select ${first}; select pg_sleep(2); commit;`);
 let locked=false;
 for(let i=0;i<12;i++) {
   if (await sql("select exists(select from pg_stat_activity where application_name='vocabeng_first_writer' and wait_event='PgSleep')")==='t') {locked=true; break;}
   await new Promise(r=>setTimeout(r,30));
 }
 if(!locked){await a;throw Error('Could not observe the first transaction holding its lock');}
 const b=sql(`${session} select ${second};`);
 return Promise.all([a,b]).then(v=>v.map(x=>JSON.parse(x)));
};
await psql('postgres','-c',`create database ${db}`);
try {
 await sql(`do $$begin if not exists(select from pg_roles where rolname='anon') then create role anon; end if; if not exists(select from pg_roles where rolname='authenticated') then create role authenticated; end if; end $$;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 insert into auth.users values ('${who}');`);
 for(const path of ['202612170001_learning.sql','202612170002_campus_content.sql']) await psql(db,'-f',`database/supabase/migrations/${path}`);
 const [a,b]=await overlap(request(1),request(1));
 assert.deepEqual(a,b);assert.equal(a.xpAward,75);
 assert.equal(await sql('select count(*) from learning_private.attempts'),'1');
 console.log('PASS: overlapping identical requests create one attempt and return one receipt');
 await sql('truncate learning_private.attempts, learning_private.progress');
 const result=await overlap(request(2),request(3));
 assert.deepEqual(result.map(x=>x.xpAward).sort((a,b)=>a-b),[0,75]);
 assert.equal(await sql('select count(*) from learning_private.attempts'),'2');
 assert.equal(await sql('select count(*) from learning_private.progress'),'1');
 console.log('PASS: overlapping distinct requests create two attempts but award EXP once');
} finally { await psql('postgres','-c',`drop database ${db}`); }
