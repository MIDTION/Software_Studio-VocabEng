import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome', viewport: { width: 320, height: 800 } });
test.beforeEach(async ({page}) => {
  await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
  await page.getByRole('button', {name:'ฝึกฝน', exact:true}).click();
});

test('flashcards resume and repeat missed words only', async ({page}) => {
  const dialog = page.getByRole('dialog');
  const click = (name: string) => dialog.getByRole('button', {name, exact:true}).click();
  async function open() {
    await page.getByRole('button', {name:'Flashcards คำศัพท์'}).click();
    await dialog.getByRole('button', {name:/TOEIC/}).click();
  }
  await open();
  await click('พลิกบัตร');
  await expect(dialog).toContainText('กำหนดส่งงาน');
  await click('ยังจำไม่ได้');
  await page.reload();
  await open();
  await click('ฝึกต่อ');
  await expect(dialog).toContainText('reschedule');
  for (let i = 1; i < 8; i++) {
    await click('พลิกบัตร');
    await click('จำได้แล้ว');
  }
  await click('ทวนอีก 1 คำ');
  await expect(dialog).toContainText('deadline');
  await click('พลิกบัตร');
  await click('จำได้แล้ว');
  await expect(dialog).toContainText('1 / 1');
  await click('เลือกชุดคำศัพท์');
  await dialog.getByRole('button', {name:/Exit Exam/}).click();
  await expect(dialog).toContainText('evidence');
  expect(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true);
});

for (const mode of ['ฝึกเขียน','ฟังแล้วพิมพ์','แปลประโยค','เริ่มเรียงประโยค']) {
  test('resume and reset ' + mode, async ({page}) => {
    const dialog = page.getByRole('dialog');
    const open = () => page.getByRole('button', {name:mode}).first().click();
    const input = dialog.getByRole('textbox');
    const choice = dialog.getByRole('radio').first();
    await open();
    if (mode === 'ฝึกเขียน') await dialog.getByText('เขียนตามโครงสร้าง').click();
    if (mode === 'แปลประโยค') await choice.check();
    else if (mode === 'เริ่มเรียงประโยค') await dialog.locator('button:not([aria-label])').first().click();
    else await input.fill('My draft');
    await page.reload();
    await open();
    await dialog.getByText('ฝึกต่อ', {exact:true}).click();
    if (mode === 'แปลประโยค') await expect(choice).toBeChecked();
    else if (mode === 'เริ่มเรียงประโยค') await expect(dialog.locator('[aria-label="คำตอบ"] button')).toHaveCount(1);
    else await expect(input).toHaveValue('My draft');
    await page.reload();
    await open();
    await dialog.getByText('เริ่มใหม่', {exact:true}).click();
    await expect(dialog.getByText('ฝึกต่อ', {exact:true})).toHaveCount(0);
  });
}

test('vocabulary has 100 distinct entries', async () => {
  const { decks } = await import('../src/features/learning/exam-vocabulary');
  const cards = Object.values(decks).flat();
  expect(new Set(cards.map(([word]) => word)).size).toBe(100);
  for (const deck of Object.values(decks)) {
    expect(deck).toHaveLength(50);
    for (const [word, meaning, example] of deck) {
      expect(meaning).toBeTruthy();
      expect(example.toLowerCase()).toContain(word);
    }
  }
});

test('pronunciation and spaced reviews by local calendar day', async ({page}) => {
  const dialog = page.getByRole('dialog');
  const click = (name: string) => dialog.getByRole('button', {name, exact:true}).click();
  const open = () => page.getByRole('button', {name:'Flashcards คำศัพท์'}).click();
  const deck = dialog.getByRole('button', {name:/TOEIC/});
  await page.clock.setFixedTime(new Date(2026, 11, 23, 12));
  await open();
  await expect(deck).toContainText('ใหม่ 50 คำ');
  await page.route('**/pronunciation/deadline.wav',route=>route.abort());
  await deck.click();
  await page.evaluate(() => {
    window.speechSynthesis.speak = u => { document.title = u.lang + ' ' + u.text; };
  });
  await click('ฟังเสียงอ่าน');
  await expect(page).toHaveTitle('en-US deadline');
  await page.evaluate(() => {
    window.speechSynthesis.speak = () => { throw new Error('no audio'); };
  });
  await click('ฟังเสียงอ่าน');
  await expect(dialog).toContainText('เล่นเสียงไม่ได้');
  for (let i = 0; i < 8; i++) {
    await click('พลิกบัตร');
    await click('จำได้แล้ว');
  }
  await click('เลือกชุดคำศัพท์');
  await expect(deck).toContainText('ใหม่ 42 คำ');
  await page.clock.setFixedTime(new Date(2026, 11, 24, 12));
  await page.reload();
  await open();
  await expect(deck).toContainText('ถึงเวลาทวน 8 คำ');
  await deck.click();
  await expect(dialog).toContainText('deadline');
  await click('พลิกบัตร');
  await click('จำได้แล้ว');
  await click('พลิกบัตร');
  await click('ยังจำไม่ได้');
  await click('เลือกชุดคำศัพท์');
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem('berry:reviews:v1:demo')!));
  expect(records.deadline.due - records.reschedule.due).toBe(2);
});

test('3D flip, keyboard, daily credit and vocabulary stats', async ({page}) => {
  const modal = page.getByRole('dialog');
  const click = (name:string) => page.getByRole('button',{name,exact:true}).click();
  await click('หน้าหลัก');
  await click('ตั้งเป้าหมาย');
  await click('5 นาที');
  await click('บันทึกแผน');
  await click('ห้องเรียน');
  await click('Flashcards คำศัพท์');
  await modal.getByRole('button',{name:/TOEIC/}).click();
  const rotor = modal.locator('[data-flipped]');
  await modal.getByRole('button',{name:'พลิกบัตร'}).evaluate(el => Promise.all(el.parentElement!.getAnimations().map(a => a.finished)));
  await modal.screenshot({path:'test-results/card-front.png'});
  await click('พลิกบัตร');
  await expect(rotor).toHaveAttribute('data-flipped','true');
  await expect.poll(() => rotor.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m11)).toBeLessThan(-0.99);
  await modal.screenshot({path:'test-results/card-back.png'});
  await page.keyboard.press('Enter');
  await expect(rotor).toHaveAttribute('data-flipped','false');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(rotor).toHaveCSS('transition-duration','0s');
  for (let i=0; i<8; i++) {
    await click('พลิกบัตร');
    await click(i === 0 ? 'ยังจำไม่ได้' : 'จำได้แล้ว');
  }
  await page.keyboard.press('Escape');
  await click('หน้าหลัก');
  await expect(page.getByRole('region',{name:'แผนเรียนวันนี้'})).toContainText('ทำแล้ว 1 จาก 1');
  await click('ผลเรียน');
  const stats = page.getByRole('region',{name:'ผลการฝึกคำศัพท์'});
  await expect(stats).toContainText('ฝึกแล้ว 8 / 100 คำ');
  await expect(stats).toContainText('จำได้ 7 คำ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
