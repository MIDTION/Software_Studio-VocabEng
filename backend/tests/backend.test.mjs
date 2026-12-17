import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const A='10000000-0000-4000-8000-000000000001', B='10000000-0000-4000-8000-000000000002';
const k=n=>`20000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const grammar='present-simple', listening='campus-calls';
const past='past-simple', talks='short-talks';
const db=new PGlite();
const q=async(s,p)=> (await db.query(s,p)).rows;
const rpc=async(name,params=[]) => (await q(`select public.${name}(${params.map((_,i)=>'$'+(i+1)).join(',')}) as result`,params))[0].result;
const find=(name)=>readFile(new URL(`../../database/supabase/${name}`,import.meta.url),'utf8');
const login=async id=>{await db.exec('reset role');await q("select set_config('request.jwt.claim.sub',$1,false)",[id??'']);await db.exec(`set role ${id?'authenticated':'anon'}`);};
const wrong=['a','a','a','a','a'], correct=['b','c','a','b','c'];
const submit=(lesson,key,answers)=>rpc('submit_lesson',[lesson,key,JSON.stringify(answers)]);
before(async()=>{
 await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to authenticated,anon; insert into auth.users values ('${A}'),('${B}');`);
 await db.exec(await find('migrations/202612170001_learning.sql'));
 await db.exec(await find('migrations/202612170002_campus_content.sql'));
 await db.exec(await find('migrations/202612170004_unit01_expansion.sql'));
});
after(async()=>db.close());

test('Unit 01 lists four lessons in order and omits solutions from the new lesson payloads',async()=>{
 await login(A);
 const home=await rpc('learning_overview');
 assert.equal(home.total,4);
 assert.deepEqual(home.lessons.map(l=>l.slug),[grammar,listening,past,talks]);
 const modules=[await rpc('get_lesson',[past]),await rpc('get_lesson',[talks])];
 assert.deepEqual(modules.map(l=>[l.skill,l.audioPath,l.questions.length]),[
   ['grammar',null,5],['listening','short-talks.wav',5],
 ]);
 for(const l of modules){
   assert.doesNotMatch(JSON.stringify(l),/correctChoice|transcript|explanation/i);
   assert.deepEqual(l.questions.map(q=>q.position),[1,2,3,4,5]);
   for(const q of l.questions) assert.equal(q.choices.length,4);
 }
});

test('anonymous cannot use the learning API',async()=>{await login(null);await assert.rejects(()=>rpc('learning_overview'),{code:'42501'});});
test('initial overview recommends Grammar and public lesson exposes neither keys nor transcript',async()=>{await login(A);const home=await rpc('learning_overview');assert.equal(home.completed,0);assert.equal(home.nextLesson,grammar);const l=await rpc('get_lesson',[listening]);assert.equal(l.questions.length,5);assert.ok(l.audioPath);assert.doesNotMatch(JSON.stringify(l),/transcript|correct|explanation/i);await assert.rejects(()=>q('select * from learning_private.questions'),{code:'42501'});});
test('invalid attempts are rejected without changing progress',async()=>{await login(A);await assert.rejects(()=>submit(grammar,k(1),['a']),{code:'22023'});await assert.rejects(()=>submit(grammar,k(1),[null,'a','b','a','b']),{code:'22023'});await assert.rejects(()=>submit('unknown',k(1),wrong),{code:'22023'});assert.equal((await rpc('learning_overview')).completed,0);});
test('checking Grammar returns feedback, saves mistakes and recommends Campus calls',async()=>{await login(A);const r=await submit(grammar,k(2),wrong);assert.equal(r.score,1);assert.equal(r.xpAward,25);assert.equal(r.feedback.length,5);assert.equal(r.feedback[0].correctChoice,'b');const home=await rpc('learning_overview');assert.equal(home.completed,1);assert.equal(home.nextLesson,listening);assert.equal((await rpc('mistake_review')).length,4);});
test('identical retry returns the stored receipt; changed payload with same key is rejected',async()=>{await login(A);const r=await submit(grammar,k(2),wrong);assert.deepEqual(await submit(grammar,k(2),wrong),r);await assert.rejects(()=>submit(grammar,k(2),correct),{code:'22023'});const improved=await submit(grammar,k(3),correct);assert.equal(improved.score,5);assert.equal(improved.xpAward,0);assert.equal((await rpc('learning_overview')).xp,25);assert.equal((await rpc('mistake_review')).length,0);});
test('listening returns transcript only after submission and recommends Past simple',async()=>{
 await login(A);
 const r=await submit(listening,k(4),wrong);
 assert.match(r.transcript,/quarter past eight/i);
 const h=await rpc('learning_overview');
 assert.equal(h.completed,2); assert.equal(h.nextLesson,past); assert.equal(h.skills.listening.total,5);
});

test('finishing both new lessons completes the unit and counts the latest score by skill',async()=>{
 await login(A);
 const pastResult=await submit(past,k(5),['b','c','a','d','b']);
 assert.equal(pastResult.score,5); assert.equal(pastResult.transcript,null);
 assert.equal((await rpc('learning_overview')).nextLesson,talks);
 const talkResult=await submit(talks,k(6),['b','c','a','d','b']);
 assert.equal(talkResult.score,5); assert.match(talkResult.transcript,/Science Building/i);
 assert.deepEqual(await submit(talks,k(6),['b','c','a','d','b']),talkResult);
 const h=await rpc('learning_overview');
 assert.equal(h.completed,4); assert.equal(h.nextLesson,null);
 assert.deepEqual(h.skills,{grammar:{correct:10,total:10},listening:{correct:7,total:10}});
 assert.equal(h.xp,205);
});
test('separate learners cannot see each other’s records or guess their receipt',async()=>{await login(B);assert.deepEqual(await rpc('mistake_review'),[]);assert.equal((await rpc('learning_overview')).xp,0);await assert.rejects(()=>q('select * from learning_private.attempts'),{code:'42501'});const r=await submit(grammar,k(2),correct);assert.equal(r.xpAward,75);await login(A);assert.equal((await submit(grammar,k(2),wrong)).xpAward,25);});