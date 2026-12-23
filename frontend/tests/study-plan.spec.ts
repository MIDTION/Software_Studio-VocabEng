import { expect, test } from '@playwright/test';

test.use({channel:'chrome'});
test('recommendations use both lesson scores and preserve the time budget', async ({page}) => {
  await page.clock.setFixedTime(new Date(2026,11,23,12));
  await page.setViewportSize({width:320,height:820});
  await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
  const plan = page.getByRole('region',{name:'แผนเรียนวันนี้'});
  const modal = page.getByRole('dialog');
  const choose = (name:string) => modal.getByRole('button',{name,exact:true}).click();
  const scores = async (grammar:number[], listening?:number[]) => {
    await page.evaluate(records => localStorage.setItem('vocabeng:unit01:demo:v1', JSON.stringify(records)),
      [grammar,listening].map(answers => answers ? {answers,award:20} : null));
    await page.reload();
    await expect(plan.getByText('ปรับแผน')).toBeVisible();
  };
  await plan.getByText('ตั้งเป้าหมาย').click();
  await choose('5 นาที');
  await choose('บันทึกแผน');
  await scores([1,2,0,1,2]);
  await expect(plan).toContainText('Listening · ยังไม่ได้ฝึก');
  await expect(plan).toContainText('ภาษาอังกฤษในมหาวิทยาลัย');
  await scores([1,2,0,1,2],[1,0,3,2,0]);
  await expect(plan).toContainText('สัดส่วนตอบถูกเท่ากัน');
  await scores([1,2,0,1,2],[0,1,0,0,1]);
  await expect(plan).toContainText('Listening · ถูก 0 จาก 5 ข้อ');
  await expect(plan).toContainText('เน้น Listening');
  await expect(plan.getByRole('button')).toHaveCount(2);
  await plan.getByText('ฟังแล้วพิมพ์',{exact:true}).click();
  await expect(modal.locator('audio')).toBeVisible();
  await page.keyboard.press('Escape');
  await plan.getByText('ปรับแผน').click();
  await choose('10 นาที');
  await choose('บันทึกแผน');
  await expect(plan).toContainText('ภาษาอังกฤษในมหาวิทยาลัย');
  await expect(plan.getByRole('button').nth(1)).toContainText('ฟังแล้วพิมพ์');
  await plan.evaluate(el => el.scrollIntoView({block:'start'}));
  await expect.poll(() => plan.evaluate(el => el.getBoundingClientRect().top >=
    document.querySelector('header')!.getBoundingClientRect().bottom)).toBe(true);
  await plan.screenshot({path:'test-results/adaptive-320.png'});
  await scores([0,2,0,1,2],[1,0,3,2,0]);
  await expect(plan).toContainText('เน้น Grammar');
  await expect(plan.getByRole('button').nth(1)).toContainText('ภาษาอังกฤษในมหาวิทยาลัย');
  await plan.getByText('ภาษาอังกฤษในมหาวิทยาลัย').click();
  for (const answer of ['B. opens','C. by','A. because','D. entering']) {
    await choose(answer);
    if (answer !== 'D. entering') await choose('ข้อต่อไป');
  }
  await choose('กลับแผนวันนี้');
  await scores([1,2,0,1,2],[0,1,3,2,0]);
  await expect(plan).toContainText('ทำแล้ว 1 จาก 2');
  await expect(plan).toContainText('เน้น Listening');
  await expect(plan).toContainText('Grammar · ถูก 5 จาก 5 ข้อ');
  await expect(plan).toContainText('Listening · ถูก 3 จาก 5 ข้อ');
  const tomorrow = await page.evaluate(() => Date.now() + 86400000);
  await page.clock.setFixedTime(new Date(tomorrow));
  await page.reload();
  await expect(plan).toContainText('ทำแล้ว 0 จาก 2');
  await expect(plan).toContainText('Grammar · ถูก 5 จาก 5 ข้อ');
  await expect(plan).toContainText('Listening · ถูก 3 จาก 5 ข้อ');
});
for (const width of [320,1280]) {
  test('daily goals, progress and rollover at ' + width, async ({page}) => {
    if (width === 320) await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width,height:820});
    await page.clock.setFixedTime(new Date(2026,11,23,12));
    await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
    const plan = page.getByRole('region',{name:'แผนเรียนวันนี้'});
    const modal = page.getByRole('dialog');
    const click = (name:string) => modal.getByRole('button',{name,exact:true}).click();
    await plan.getByText('ตั้งเป้าหมาย').click();
    await click('TOEIC');
    await click('5 นาที');
    await click('บันทึกแผน');
    await expect(plan).toContainText('ทำแล้ว 0 จาก 1');
    await plan.getByText('เติมประโยคในที่ทำงาน').click();
    const berry = modal.locator('[data-action]');
    await expect(berry).toHaveAttribute('data-action','Study');
    await click('A. care');
    await expect(berry).toHaveAttribute('data-action','Encourage');
    await expect(modal.getByRole('status')).not.toContainText('ครบแล้ววันนี้');
    await page.keyboard.press('Escape');
    await expect(plan).toContainText('ทำแล้ว 0 จาก 1');
    for (let i=0; i<2; i++) {
      await plan.getByText('เติมประโยคในที่ทำงาน').click();
      for (const name of ['C. carefully','A. held','D. on','B. since']) {
        await click(name);
        if (name !== 'B. since') {
          await expect(berry).toHaveAttribute('data-action','HappyJump');
          await click('ข้อต่อไป');
        }
      }
      await expect(berry).toHaveAttribute('data-action', i ? 'HappyJump' : 'Graduation');
      await expect(modal.getByText(/ครบแล้ววันนี้/)).toHaveCount(i ? 0 : 1);
      await click('กลับแผนวันนี้');
      await expect(plan).toContainText('ทำแล้ว 1 จาก 1');
      await expect(plan).toContainText('เรียนต่อเนื่อง 1 วัน');
      await expect(plan.getByRole('status')).toBeVisible();
    }
    await page.reload();
    await expect(plan).toContainText('ทำแล้ว 1 จาก 1');
    await page.getByRole('navigation',{name:'เมนูหลัก'}).getByText('ห้องสอบ').click();
    await expect(page.getByRole('button',{name:'TOEIC',exact:true})).toHaveAttribute('aria-pressed','true');
    await page.getByRole('navigation',{name:'เมนูหลัก'}).getByText('หน้าหลัก').click();
    await plan.getByText('ปรับแผน').click();
    await click('10 นาที');
    await click('บันทึกแผน');
    await expect(plan).toContainText('ทำแล้ว 1 จาก 2');
    await expect(plan).toContainText('ฟังแล้วพิมพ์');
    await plan.getByText('ปรับแผน').click();
    await click('Exit Exam');
    await click('15 นาที');
    await click('บันทึกแผน');
    await expect(plan).toContainText('ทำแล้ว 0 จาก 3');
    await expect(plan).toContainText('ภาษาอังกฤษในมหาวิทยาลัย');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await plan.screenshot({path:'test-results/plan-' + width + '.png'});
    await plan.getByText('แปลประโยค').click();
    for(let i=0;i<5;i++) {
      await modal.getByRole('radio').first().check();
      await click('ตรวจคำตอบ');
      await click(i===4?'จบการฝึก':'ข้อต่อไป');
    }
    await expect(plan).toContainText('ทำแล้ว 1 จาก 3');
    await page.clock.setFixedTime(new Date(2026,11,24,12));
    await page.reload();
    await expect(plan).toContainText('ทำแล้ว 0 จาก 3');
    await expect(plan).toContainText('Exit Exam');
    await expect(plan).toContainText('เรียนต่อเนื่อง 1 วัน');
    await plan.getByText('ภาษาอังกฤษในมหาวิทยาลัย').click();
    await expect(modal).toContainText('If it rains tomorrow');
    for (const answer of ['B. will hold','C. who','A. little','D. seeing']) {
      await click(answer);
      if (answer !== 'D. seeing') await click('ข้อต่อไป');
    }
    await click('กลับแผนวันนี้');
    await page.reload();
    await expect(plan).toContainText('เรียนต่อเนื่อง 2 วัน');
    await plan.getByText('ภาษาอังกฤษในมหาวิทยาลัย').click();
    await expect(modal).toContainText('If it rains tomorrow');
    await page.clock.setFixedTime(new Date(2026,11,26,12));
    await page.reload();
    await expect(plan).toContainText('เรียนต่อเนื่อง 0 วัน');
  });
}

test('Berry counts both decks and credits a finished due round only once', async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
  await page.evaluate(() => {
    const due = {due: 1, level: 0};
    localStorage.setItem('berry:reviews:v1:demo', JSON.stringify({deadline:due, reschedule:due, evidence:due}));
  });
  await page.reload();
  const plan = page.getByRole('region',{name:'แผนเรียนวันนี้'});
  const modal = page.getByRole('dialog');
  const click = (name:string) => modal.getByRole('button',{name,exact:true}).click();
  const reminder = page.getByRole('button',{name:/เริ่มทวนเลย/});
  await expect(reminder).toContainText('รอทบทวน 3 คำ');
  await expect(reminder).toContainText('Exit Exam · รอบนี้ 1 คำ');
  await plan.getByText('ตั้งเป้าหมาย').click();
  await click('TOEIC');
  await click('5 นาที');
  await click('บันทึกแผน');
  await expect(reminder).toContainText('TOEIC · รอบนี้ 2 คำ');
  await reminder.click();
  await expect(modal).toContainText('deadline');
  await click('พลิกบัตร');
  await click('จำได้แล้ว');
  await page.keyboard.press('Escape');
  await expect(plan).toContainText('ทำแล้ว 0 จาก 1');
  await page.reload();
  await expect(reminder).toContainText('รอทบทวน 2 คำ');
  await plan.getByText('ทวนคำศัพท์').click();
  await click('ฝึกต่อ');
  await expect(modal).toContainText('reschedule');
  await click('พลิกบัตร');
  await click('ยังจำไม่ได้');
  await click('กลับหน้าหลัก');
  await expect(plan).toContainText('ทำแล้ว 1 จาก 1');
  await reminder.click();
  await expect(modal).toContainText('evidence');
  await click('พลิกบัตร');
  await click('จำได้แล้ว');
  await click('กลับหน้าหลัก');
  await page.reload();
  await expect(plan).toContainText('ทำแล้ว 1 จาก 1');
  await expect(reminder).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
