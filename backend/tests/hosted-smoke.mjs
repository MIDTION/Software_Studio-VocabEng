import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

// No real learner accounts. Creates and removes two confirmed test users on a dev project.
const { VOCABENG_DEV_URL: url, VOCABENG_DEV_REF: ref,
  VOCABENG_PUBLISHABLE_KEY: publishable, VOCABENG_TEST_ADMIN_KEY: adminKey } = process.env;
if (!/^[a-z]{20}$/.test(ref ?? '') || url !== `https://${ref}.supabase.co` ||
    !publishable?.startsWith('sb_publishable_') || !adminKey) {
  throw Error('Set VOCABENG_DEV_REF, VOCABENG_DEV_URL, VOCABENG_PUBLISHABLE_KEY and VOCABENG_TEST_ADMIN_KEY for the dedicated dev project.');
}
const options = { auth: { persistSession:false, autoRefreshToken:false, detectSessionInUrl:false } };
const client = (key=publishable) => createClient(url,key,options);
const admin = client(adminKey);
const guest = client();
const users = [];
function checked(result, operation) {
  if (result.error) throw Error(`${operation} failed: ${result.error.code ?? result.error.status ?? result.error.name}`);
  return result.data;
}
const overview = async (c) => checked(await c.rpc('learning_overview'),'read learning overview');
const mistakes = async (c) => checked(await c.rpc('mistake_review'),'read mistake review');
const submit = async (c,lesson,key,answers) => checked(await c.rpc('submit_lesson',{
  p_lesson:lesson,p_request_key:key,p_answers:answers,
}),'submit lesson');
async function createLearner() {
  const email=`vocabeng-smoke-${randomUUID()}@example.com`;
  const password=randomBytes(24).toString('base64url');
  const { user }=checked(await admin.auth.admin.createUser({ email,password,email_confirm:true }),'create disposable learner');
  users.push(user.id);
  const c=client();
  checked(await c.auth.signInWithPassword({ email,password }),'sign in disposable learner');
  return c;
}
try {
  assert.ok((await guest.rpc('learning_overview')).error,'Guests must not read the overview');
  assert.ok((await guest.storage.from('lesson-audio').createSignedUrl('campus-calls.wav',60)).error,'Guests must not sign the audio URL');
  const a=await createLearner(), b=await createLearner();
  for (const c of [a,b]) assert.equal((await overview(c)).completed,0);
  const intro=checked(await a.rpc('get_lesson',{p_lesson:'campus-calls'}),'read Campus calls');
  assert.equal(intro.questions.length,5);
  assert.equal(intro.audioPath,'campus-calls.wav');
  assert.doesNotMatch(JSON.stringify(intro),/correctChoice|transcript|explanation/i);
  const { signedUrl }=checked(await a.storage.from('lesson-audio').createSignedUrl(intro.audioPath,60),'sign lesson audio');
  const res=await fetch(signedUrl);
  assert.equal(res.status,200);
  assert.match(res.headers.get('content-type')??'',/^audio\/(x-)?wav/i);
  const bytes=Buffer.from(await res.arrayBuffer());
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WAVE');
  assert.ok(bytes.length>44);
  const key=randomUUID(), wrong=['a','a','a','a','a'];
  const [r1,r2]=await Promise.all(Array.from({length:2},()=>submit(a,'present-simple',key,wrong)));
  assert.deepEqual(r1,r2);
  assert.equal(r1.xpAward,25); assert.equal(r1.feedback.length,5);
  assert.equal((await overview(a)).nextLesson,'campus-calls');
  assert.equal((await mistakes(a)).length,4);
  assert.deepEqual(await mistakes(b),[]);
  assert.equal((await overview(b)).xp,0);
  const independent=await submit(b,'present-simple',key,['b','c','a','b','c']);
  assert.equal(independent.xpAward,75);
  assert.equal((await overview(a)).xp,25);
  const listening=await Promise.all([randomUUID(),randomUUID()].map(k=>submit(a,'campus-calls',k,['a','b','c','c','a'])));
  assert.deepEqual(listening.map(r=>r.xpAward).sort((x,y)=>x-y),[0,75]);
  assert.match(listening[0].transcript,/quarter past eight/i);
  assert.equal((await overview(a)).completed,2);
  assert.equal((await overview(a)).xp,100);
  assert.equal((await overview(b)).completed,1);
  console.log('PASS hosted: two Auth logins, four learning RPCs, isolated progress, safe retries, signed WAV download');
} finally {
  let failed=0;
  for (const id of users) {
    try { if ((await admin.auth.admin.deleteUser(id)).error) failed++; }
    catch { failed++; }
  }
  if(failed) { console.error(`Could not clean up ${failed} disposable learner(s); check Supabase Auth users with prefix vocabeng-smoke-.`); process.exitCode=1; }
  else if(users.length) console.log(`Cleaned up ${users.length} disposable learners.`);
}
