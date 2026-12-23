import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

test('trail RPC: roles, two accounts, duplicate actions, correction, recovery and EXP',async t=>{
  const db = new PGlite();
  t.after(()=>db.close());
  const a='30000000-0000-4000-8000-000000000001',b='30000000-0000-4000-8000-000000000002';
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create schema learning_private;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    insert into auth.users values ('${a}'),('${b}');`);
  await db.exec(await readFile('database/supabase/proposals/trail-v2.sql','utf8'));
  await db.exec(execFileSync(process.execPath,['backend/trail-bank.mjs'],{encoding:'utf8'}));
  const bank=(await db.query("select * from learning_private.trail_bank_v2 where goal='Exit Exam' order by stage,position")).rows;
  assert.equal(bank.length,200);
  async function login(id){
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
    await db.exec('set role authenticated');
  }
  const rpc=async(rev=0,action='read',value='')=>(await db.query('select public.trail_v2($1,$2,$3) as result',[rev,action,value])).rows[0].result;
  await db.exec('set role anon');
  await assert.rejects(rpc(),{code:'42501'});
  await login(a);
  await assert.rejects(db.query('select * from learning_private.trail_progress_v2'),{code:'42501'});
  await assert.rejects(rpc(0,'advance'),{code:'22023'});
  await assert.rejects(rpc(0,'pick','invalid'),{code:'22023'});
  let v=await rpc();
  const send=async(action,value)=>{v=await rpc(v.revision,action,value);assert.equal(v.conflict,false)};
  const wrong=q=>q.options.find(x=>x!==q.answer);
  await send('pick',wrong(bank[0]));
  await send('check');
  const dup=await rpc(1,'check');
  assert.equal(dup.conflict,true);
  assert.equal(dup.state.hearts,4);
  const due=v.state.next;
  await login(b);
  assert.equal((await rpc()).state.hearts,5);
  await login(a);
  assert.deepEqual((await rpc()).state,v.state);
  await send('advance');
  for(let i=1;i<10;i++){
    await send('pick',i===1?wrong(bank[i]):bank[i].answer);
    await send('check');
    await send('advance');
  }
  assert.equal(v.state.next,due);
  assert.equal(v.xp,0);
  for(const i of [0,1]){
    await send('pick',bank[i].answer);
    await send('check');
    await send('advance');
  }
  assert.equal(v.state.hearts,3);
  assert.equal(v.xp,20);
  assert.equal(v.streak,1);
  assert.equal((await rpc(v.revision-1,'advance')).xp,20);
  for(let i=10;i<13;i++){
    await send('pick',wrong(bank[i]));
    await send('check');
    await send('advance');
  }
  assert.equal(v.state.hearts,0);
  await assert.rejects(rpc(v.revision,'pick',bank[13].answer),{code:'22023'});
  await db.exec("reset role; update learning_private.trail_progress_v2 set state=jsonb_set(state,'{next}',to_jsonb(floor(extract(epoch from now())*1000)-1000)) where state->>'hearts'='0'");
  await login(a);
  assert.equal((await rpc()).state.hearts,1);
  await login(b);
  assert.equal((await rpc()).xp,0);
  const started=performance.now();
  const requests=await Promise.all(Array.from({length:100},async()=>{
    const start=performance.now();
    const progress=await rpc();
    assert.equal(progress.xp,0);
    return performance.now()-start;
  }));
  requests.sort((x,y)=>x-y);
  t.diagnostic('100 queued reads, single PGlite instance: total '+Math.round(performance.now()-started)+' ms, p95 '+Math.round(requests[94])+' ms');
  // Only one write at the same revision can succeed, even if two tabs submit together.
  const competing=await Promise.all([rpc(0,'goal','TOEIC'),rpc(0,'goal','Exit Exam')]);
  assert.equal(competing.filter(x=>x.conflict).length,1);
  v=await rpc();
  await send('goal','TOEIC');
  await db.exec('reset role');
  const work=(await db.query("select * from learning_private.trail_bank_v2 where goal='TOEIC' order by stage,position")).rows;
  await login(b);
  for(const item of work){
    await send('pick',item.answer);
    await send('check');
    await send('advance');
  }
  assert.equal(v.state.TOEIC.passed,20);
  assert.equal(v.state['Exit Exam'].passed,0);
  assert.equal(v.xp,400);
  assert.equal(v.streak,1);
  await assert.rejects(rpc(v.revision,'pick',work[0].answer),/Round closed/);
  await login(a);
  assert.equal((await rpc()).xp,20);
});
