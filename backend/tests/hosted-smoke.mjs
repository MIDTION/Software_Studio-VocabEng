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
async function verifyAudio(c, path) {
  assert.ok((await guest.storage.from('lesson-audio').createSignedUrl(path,60)).error,'Guests must not sign an audio URL');
  const { signedUrl }=checked(await c.storage.from('lesson-audio').createSignedUrl(path,60),'sign lesson audio');
  const res=await fetch(signedUrl);
  assert.equal(res.status,200);
  assert.match(res.headers.get('content-type')??'',/^audio\/(x-)?wav/i);
  const bytes=Buffer.from(await res.arrayBuffer());
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WAVE');
  assert.ok(bytes.length>44);
}

try {
  assert.ok((await guest.rpc('learning_overview')).error,'Guests must not read the overview');
  const a=await createLearner(), b=await createLearner();
  const expectedLessons=['present-simple','campus-calls','past-simple','short-talks'];
  const expectedUnit2=['tenses-in-action','past-and-future','modals-conditionals','clauses-voice','thai-common-errors'];
  for (const c of [a,b]) {
    const home=await overview(c);
    assert.equal(home.completed,0);
    assert.deepEqual(home.lessons.filter(l=>(l.unit??1)===1).map(l=>l.slug),expectedLessons);
    assert.deepEqual(home.lessons.filter(l=>l.unit===2).map(l=>l.slug),expectedUnit2);
  }
  for(const [lesson,path] of [['campus-calls','campus-calls.wav'],['short-talks','short-talks.wav']]) {
    const intro=checked(await a.rpc('get_lesson',{p_lesson:lesson}),'read listening lesson');
    assert.equal(intro.questions.length,5);
    assert.equal(intro.audioPath,path);
    assert.doesNotMatch(JSON.stringify(intro),/correctChoice|transcript|explanation/i);
    await verifyAudio(a,path);
  }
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
  assert.equal((await overview(a)).nextLesson,'past-simple');
  const past=await submit(a,'past-simple',randomUUID(),['b','c','a','d','b']);
  assert.equal(past.score,5);
  assert.equal(past.transcript,null);
  assert.equal((await overview(a)).nextLesson,'short-talks');
  const talks=await submit(a,'short-talks',randomUUID(),['b','c','a','d','b']);
  assert.equal(talks.score,5);
  assert.match(talks.transcript,/Science Building/i);
  const finished=await overview(a);
  assert.equal(finished.completed,4);
  assert.equal(finished.nextLesson,'tenses-in-action');
  assert.equal(finished.xp,250);
  assert.deepEqual(finished.skills,{grammar:{correct:6,total:10},listening:{correct:10,total:10}});
  assert.deepEqual(finished.units.map(u=>[u.unit,u.completed,u.total]),[[1,4,4],[2,0,5]]);
  const unit2Lesson=checked(await a.rpc('get_lesson',{p_lesson:'tenses-in-action'}),'read unit 02 lesson');
  assert.equal(unit2Lesson.questions.length,10);
  assert.doesNotMatch(JSON.stringify(unit2Lesson),/correctChoice|transcript|explanation/i);
  assert.equal((await overview(b)).completed,1);

  // Verify 006: Root Word Universe, saved_vocab isolation, and quiz
  assert.ok((await guest.rpc('get_root_universe')).error, 'Guests must not read root universe');
  const tVocab0 = performance.now();
  const fullUniverse = checked(await a.rpc('get_root_universe', { p_cefr: null, p_query: null }), 'read full root universe');
  const vocabMs = Math.round(performance.now() - tVocab0);
  const vocabKiB = Math.round(Buffer.byteLength(JSON.stringify(fullUniverse), 'utf8') / 1024);
  assert.ok(fullUniverse.words.length >= 3000, `Expected >= 3000 words, got ${fullUniverse.words.length}`);
  console.log(`Hosted get_root_universe(): ${fullUniverse.words.length} words, ${fullUniverse.morphemes.length} morphemes, ${vocabKiB} KiB JSON in ${vocabMs} ms`);
  const universeA = checked(await a.rpc('get_root_universe', { p_cefr: 'C1', p_query: null }), 'read C1 root universe');
  assert.ok(universeA.words.length >= 2 && universeA.words.every(w => w.cefr === 'C1'));
  const savedCard = checked(await a.rpc('save_vocab_card', { p_word_slug: 'credible', p_saved: true, p_mastered: true }), 'save vocab card');
  assert.equal(savedCard.saved, true);
  assert.equal(savedCard.mastered, true);
  const universeB = checked(await b.rpc('get_root_universe', { p_cefr: null, p_query: 'credible' }), 'read learner B root universe');
  assert.equal(universeB.words[0].saved, false);
  const quiz = checked(await a.rpc('get_vocab_quiz', { p_limit: 4 }), 'read vocab quiz');
  assert.equal(quiz.length, 4);

  // Verify 007: Advanced Proficiency Exams (B2-C2) & isolation from Unit 01
  assert.ok((await guest.rpc('list_advanced_exams')).error, 'Guests must not list advanced exams');
  const examList = checked(await a.rpc('list_advanced_exams'), 'list advanced exams');
  assert.equal(examList.length, 9);
  assert.equal(examList.reduce((n, e) => n + e.questionCount, 0), 80);
  const examDetail = checked(await a.rpc('get_advanced_exam', { p_exam_slug: 'advanced-c1-c2-drill' }), 'get advanced exam');
  assert.doesNotMatch(JSON.stringify(examDetail), /correctIndices|explanation|distractorRationales/i);
  const examKey = randomUUID();
  const examReceipt = checked(await a.rpc('submit_advanced_exam', {
    p_exam_slug: 'advanced-c1-c2-drill',
    p_request_key: examKey,
    p_answers: [[0, 2], [0, 3], [1, 3], [1], [0, 2], [1]],
    p_duration_seconds: 360,
  }), 'submit advanced exam');
  assert.equal(examReceipt.score, 6);
  assert.equal(examReceipt.estimatedCefr, 'C2');
  assert.deepEqual(await overview(a), finished);
  assert.deepEqual(checked(await b.rpc('get_advanced_exam_history'), 'read learner B exam history'), []);

  // Verify 008: Profile, Closet, Coins, and Daily Quests (TC-10 & TC-11)
  assert.ok((await guest.rpc('get_learner_hub')).error, 'Guests must not read learner hub');
  const hubA0 = checked(await a.rpc('get_learner_hub'), 'read learner A hub');
  assert.equal(hubA0.coins, 0);
  assert.equal(hubA0.quests[0].canClaim, true);
  assert.ok(hubA0.items.some(i => i.slug === 'peach-bunny') && hubA0.items.some(i => i.slug === 'rose-princess'), '009 Berry costumes missing');
  const questKey = randomUUID();
  const claimedA = checked(await a.rpc('claim_daily_quest', { p_quest_slug: 'finish-lesson-today', p_request_key: questKey }), 'claim daily quest');
  assert.equal(claimedA.coins, 20);
  const claimedRetry = checked(await a.rpc('claim_daily_quest', { p_quest_slug: 'finish-lesson-today', p_request_key: questKey }), 'retry claim daily quest');
  assert.deepEqual(claimedRetry, claimedA);
  const buyKey = randomUUID();
  const boughtA = checked(await a.rpc('buy_closet_item', { p_item_slug: 'study-glasses', p_request_key: buyKey }), 'buy study glasses');
  assert.equal(boughtA.coins, 0);
  const equippedA = checked(await a.rpc('equip_closet_item', { p_item_slug: 'study-glasses' }), 'equip study glasses');
  assert.equal(equippedA.equippedItem, 'study-glasses');
  assert.deepEqual(await overview(a), finished);
  const hubB = checked(await b.rpc('get_learner_hub'), 'read learner B hub');
  assert.equal(hubB.coins, 0);
  assert.equal(hubB.equippedItem, 'starter-red');

  console.log('PASS hosted: two Auth logins, four learning RPCs, isolated progress, safe retries, both signed WAV downloads');
} finally {
  let failed=0;
  for (const id of users) {
    try { if ((await admin.auth.admin.deleteUser(id)).error) failed++; }
    catch { failed++; }
  }
  if(failed) { console.error(`Could not clean up ${failed} disposable learner(s); check Supabase Auth users with prefix vocabeng-smoke-.`); process.exitCode=1; }
  else if(users.length) console.log(`Cleaned up ${users.length} disposable learners.`);
}