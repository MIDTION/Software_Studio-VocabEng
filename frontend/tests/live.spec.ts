import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome' });
test('authenticated learning, retry, saved words, globe/mindmap, dashboard, closet/quests and logout', async ({ page }) => {
  test.skip(process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://phase-one.supabase.test',
    'Build and run with the isolated Phase 1 test endpoint');
  let completed = false;
  let hasMistakes = false;
  page.on('pageerror', error => { throw error; });
  let saved = false;
  let coins = 0;
  let claimed = false;
  let equippedItem = 'starter-red';
  let ownedGlasses = false;
  let displayName = 'ผู้เรียน';
  const submissions: unknown[] = [];
  const lesson = {slug:'campus-calls', title:'Campus calls', skill:'listening', unit:1};
  const unit2Lesson = {slug:'tenses-in-action', title:'Tenses in Action', skill:'grammar', unit:2};
  const exam = {slug:'exit-b2-c1-mock', title:'Exit Exam', minutes:10, questionCount:1};
  const user = { id:'learner-one', email:'one@example.test' };

  const hubPayload = () => ({
    displayName,
    equippedItem,
    coins,
    items: [
      { slug:'starter-red', name:'Berry Classic', category:'outfit', price:0, isStarter:true, owned:true, equipped:equippedItem==='starter-red' },
      { slug:'study-glasses', name:'Study Glasses', category:'glasses', price:20, isStarter:false, owned:ownedGlasses, equipped:equippedItem==='study-glasses' },
    ],
    quests: [
      { slug:'finish-lesson-today', title:'จบบทเรียนวันนี้', rewardCoins:20, requiredLessons:1, completedToday:Number(completed), canClaim:completed && !claimed, claimedToday:claimed, questDate:'2026-12-18' },
    ],
  });

  await page.route('https://phase-one.supabase.test/**', async route => {
    const request = route.request();
    const name = new URL(request.url()).pathname.split('/').pop();
    const send = (json: unknown) => route.fulfill({json});
    if (name === 'signup') return send({user, session:null});
    if (name === 'token') return send({user, access_token:'local', refresh_token:'test', expires_in:3600, token_type:'bearer'});
    if (name === 'user') return send(user);
    if (name === 'logout') return route.fulfill({status:204});
    if (name === 'learning_overview') return send({
      completed:Number(completed), total:2, xp:completed ? 25 : 0,
      nextLesson:completed ? unit2Lesson.slug : lesson.slug,
      lessons:[{...lesson, completed}, {...unit2Lesson, completed:false}],
      units:[
        { unit:1, title:'Berry Island', subtitle:'Campus life', completed:Number(completed), total:1 },
        { unit:2, title:'Grammar & Errors', subtitle:'Tenses, Modals, Clauses & Common Mistakes', completed:0, total:1 },
      ],
      skills:{ grammar:{correct:0, total:0}, listening:{correct:Number(completed), total:Number(completed)} },
    });
    if (name === 'campus-calls.wav') {
      if (request.method() === 'POST') return send({signedURL:'/object/sign/lesson-audio/campus-calls.wav?token=test'});
      return route.fulfill({path:'backend/fixtures/audio/campus-calls.wav',contentType:'audio/wav'});
    }
    if (name === 'mistake_review') return send(hasMistakes ? [{
      lesson:lesson.slug, skill:'listening', position:1, prompt:'She ___',
      selectedChoice:'b', correctChoice:'a', correct:false, explanation:'เลือกตามเสียงที่ได้ยิน',
    }] : []);
    if (name === 'get_lesson') return send({...lesson, minutes:5, audioPath:'campus-calls.wav',
      questions:[{position:1, prompt:'She ___', choices:['runs','run','ran','running']}]});
    if (name === 'submit_lesson') {
      submissions.push(request.postDataJSON());
      if (submissions.length === 1) return route.fulfill({status:400, json:{message:'temporary failure'}});
      completed = true;
      return send({score:1,total:1,xpAward:25,feedback:[{position:1,correctChoice:'a',correct:true}]});
    }
    if (name === 'get_root_universe') return send({
      morphemes:[{slug:'spect', kind:'root', form:'spect', meaning:'look', origin:'Latin'}],
      words:[{slug:'inspect', word:'inspect', cefr:'B1', partOfSpeech:'verb', meaning:'ตรวจสอบ', exampleSentence:'Inspect it.', morphemes:[{slug:'spect', kind:'root', form:'spect', meaning:'look'}], saved, mastered:false, reviewCount:0}],
    });
    if (name === 'save_vocab_card') {
      saved = request.postDataJSON().p_saved;
      return send({wordSlug:'inspect', saved, mastered:false, reviewCount:1});
    }
    if (name === 'list_advanced_exams') return send([exam]);
    if (name === 'get_advanced_exam_history') return send([]);
    if (name === 'get_advanced_exam') return send({...exam, questions:[
      {position:1, prompt:'Choose two', requiredSelections:2, options:['fast','quick','slow']},
    ]});
    if (name === 'submit_advanced_exam') {
      expect(request.postDataJSON().p_answers).toEqual([[0,1]]);
      return send({score:1,total:1,estimatedCefr:'C1',accuracyPercent:100,feedback:[]});
    }
    if (name === 'get_learner_hub') return send(hubPayload());
    if (name === 'update_profile_name') {
      displayName = request.postDataJSON().p_display_name;
      return send(hubPayload());
    }
    if (name === 'claim_daily_quest') {
      if (!claimed) { claimed = true; coins += 20; }
      return send({questSlug:'finish-lesson-today', questDate:'2026-12-18', rewardCoins:20, coins, claimed:true});
    }
    if (name === 'buy_closet_item') {
      if (!ownedGlasses && coins >= 20) { ownedGlasses = true; coins -= 20; }
      return send({itemSlug:'study-glasses', price:20, coins, owned:true});
    }
    if (name === 'equip_closet_item') {
      equippedItem = request.postDataJSON().p_item_slug;
      return send(hubPayload());
    }
    return route.abort();
  });

  await page.goto(process.env.LOGIN_URL!);
  await page.getByRole('button', { name: 'ยังไม่มีบัญชี?　สมัครสมาชิก' }).click();
  await page.getByLabel('อีเมล').fill(user.email);
  await page.getByLabel('รหัสผ่าน').fill('local-test-only');
  await page.getByRole('button', { name: 'สมัครสมาชิก', exact: true }).click();
  await expect(page.getByText(/สร้างบัญชีแล้ว/)).toBeVisible();
  await page.getByLabel('อีเมล').fill(user.email);
  await page.getByLabel('รหัสผ่าน').fill('local-test-only');
  const click = (name:string) => page.getByRole('button',{name,exact:true}).click();
  await click('เข้าสู่ระบบ');
  await click('เริ่มเรียน');
  await expect.poll(() => page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.duration)).toBeGreaterThan(0);
  await page.getByLabel('runs',{exact:true}).check();
  await click('ส่งคำตอบ');
  await expect(page.getByText(/ยังยืนยันผลไม่ได้/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('runs',{exact:true})).toBeChecked();
  expect(submissions).toHaveLength(1);
  await click('ลองส่งอีกครั้ง');
  await expect(page.getByText(/คะแนน 1\/1/)).toBeVisible();
  expect(submissions[0]).toEqual(submissions[1]);
  expect(submissions[0]).toMatchObject({p_answers:['a'],p_lesson:lesson.slug});
  await page.reload();
  await expect(page.getByText('25 EXP')).toBeVisible();
  await page.setViewportSize({width:320,height:800});
  await expect(page.getByRole('navigation',{name:'เมนูหลัก'}).getByRole('button')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.screenshot({path:'test-results/live-home-320.png'});
  await page.setViewportSize({width:1280,height:880});
  await expect(page.getByRole('tab', { name: /UNIT 02: Grammar & Errors/ })).toBeVisible();
  await page.getByRole('tab', { name: /UNIT 02: Grammar & Errors/ }).click();
  await expect(page.getByRole('button', { name: /Tenses in action/ })).toBeVisible();
  await click('ห้องเรียน');
  await click('คู่มือไวยากรณ์');
  await expect(page.getByText('8 Tense ที่ใช้จริง')).toBeVisible();
  await expect(page.getByText('10 จุดที่คนไทยพลาดบ่อย')).toBeVisible();
  await click('← กลับแผนที่บทเรียน');
  await expect(page.getByRole('heading',{name:'แผนที่บทเรียน',level:1})).toBeInViewport();
  await click('ฝึกฝน');
  await click('ทบทวนข้อผิดพลาด');
  await expect(page.getByText('ยังไม่มีข้อผิดพลาดให้ทบทวน')).toBeVisible();
  hasMistakes = true;
  await click('ฝึกฝน');
  await click('ทบทวนข้อผิดพลาด');
  await click('Listening (1)');
  await click('ฝึกเฉพาะข้อผิด · 1 ข้อ');
  await expect(page.getByLabel('เสียงบทเรียน')).toBeVisible();
  await click('run');
  await expect(page.getByText('รอบนี้ตอบถูก 0 จาก 1 ข้อ')).toBeVisible();
  await click('ดูสรุปการฝึก');
  await expect(page.getByRole('dialog')).toContainText('ยังผิด 1 ข้อ');
  await click('ฝึกต่ออีก 1 ข้อ');
  await click('runs');
  await click('ดูสรุปการฝึก');
  await expect(page.getByRole('dialog')).toContainText('ตอบถูกในรอบที่ 2');
  await click('ฝึกข้อที่เลือก · 1 ข้อ');
  await expect(page.getByLabel('เสียงบทเรียน')).toBeVisible();
  await click('runs');
  await click('ดูสรุปการฝึก');
  await expect(page.getByRole('dialog')).toContainText('ถูกทุกข้อตั้งแต่รอบแรก');
  await click('กลับสรุปเดิม');
  await expect(page.getByRole('dialog')).toContainText('ตอบถูกในรอบที่ 2');
  await click('กลับหน้าทบทวน');
  expect(submissions).toHaveLength(2);

  // TC-09: Root Word list + 3D Globe + Mind Map switching
  await click('ห้องเรียน');
  await click('รากศัพท์');
  await click('3D Globe');
  await expect(page.locator('[data-globe=true]')).toBeVisible();
  await click('Mind Map');
  await expect(page.locator('[data-globe=false]')).toBeVisible();
  await click('รายการ');
  await click('บันทึกคำ');
  await expect(page.getByText('เลิกบันทึก')).toBeVisible();

  // Advanced Exam
  await click('ห้องสอบ');
  await click('เริ่มสอบ');
  await page.getByLabel('quick').check();
  await page.getByLabel('fast').check();
  await click('ส่งคำตอบ');
  await expect(page.getByText(/C1 · 100%/)).toBeVisible();
  await click('กลับห้องสอบ');
  await expect(page.getByRole('heading', {name:'ประวัติการสอบ'})).toBeVisible();

  // TC-08, TC-10, TC-11: Avatar -> Dashboard, Quests, Closet
  await page.getByRole('button', { name: 'โปรไฟล์และ Dashboard' }).click();
  await expect(page.getByText('เลเวล 1 · ไม่ใช่ระดับ CEFR')).toBeVisible();
  const summary = page.getByRole('region', {name:'ภาพรวมการเรียน'});
  await expect(summary.getByText('1 จาก 2 บท')).toBeVisible();
  await expect(summary.getByText('100%')).toBeVisible();
  await expect(summary.getByText('Tenses in Action')).toBeVisible();
  await expect(page.getByText('ยังไม่ได้ฝึก')).toBeVisible();
  await click('รับเหรียญ');
  await expect(page.getByText('รับแล้ววันนี้')).toBeVisible();
  await click('ซื้อ (20)');
  await click('สวมชุด');
  await expect(page.getByText('กำลังสวม')).toBeVisible();
  await expect(page.locator('[aria-label="Berry · Study glasses"] canvas[data-clip="Idle"]')).toBeVisible();

  await click('ออกจากระบบ');
  await expect(page.getByLabel('อีเมล')).toBeVisible();
});
