import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome' });
for (const width of [320, 1280]) {
  test('five learning destinations at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
    const nav = page.getByRole('navigation', { name: 'เมนูหลัก' });
    const visit = (name: string) => nav.getByRole('button', { name, exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(nav.getByRole('button')).toHaveCount(5);
    await visit('ห้องเรียน');
    await page.getByRole('button', {name:'เปิดแผนที่บทเรียน'}).click();
    await expect(page.getByRole('heading', {name:'แผนที่บทเรียน'})).toBeVisible();
    await expect(page.getByRole('heading', {name:/Berry Island/})).toBeHidden();
    for (const [group, option] of [['ห้องเรียน','รากศัพท์ 3D'], ['ฝึกฝน','เริ่มเรียงประโยค'], ['ห้องสอบ','จำลองการสอบ']]) {
      await visit(group);
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('heading', { name: group, level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.screenshot({path: 'test-results/' + group + width + '.png', fullPage:true});
      if (group === 'ห้องสอบ') {
        for (const goal of ['Exit Exam', 'TOEIC']) {
          await page.getByRole('button', {name:goal, exact:true}).click();
          await page.getByRole('button', {name:'เริ่มฝึก ' + goal}).click();
          const answers = goal === 'TOEIC' ? ['C. carefully','A. held','D. on','B. since'] :
            ['A. open','C. by','A. because','D. entering'];
          for (const [i, answer] of answers.entries()) {
            await dialog.getByRole('button', {name:answer, exact:true}).click();
            await expect(dialog.getByRole('status')).toBeVisible();
            expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
            if (i < 3) await dialog.getByText('ข้อต่อไป').click();
          }
          await expect(dialog.getByRole('status')).toContainText(goal === 'TOEIC' ? '4 จาก 4' : '3 จาก 4');
          await dialog.getByText('กลับห้องสอบ').click();
        }
      }
      await page.getByRole('button', { name: option, exact: true }).click();
      if (group === 'ฝึกฝน') {
        await expect(dialog).toHaveAccessibleName('เรียงประโยค');
        await page.keyboard.press('Escape');
      } else {
        await expect(nav.locator('[aria-current]')).toHaveText(group);
      }
      await visit('หน้าหลัก');
      await expect(page.getByRole('heading', {name:/Berry Island/})).toBeVisible();
    }
    await visit('ผลเรียน');
    await expect(nav.locator('[aria-current]')).toHaveText('ผลเรียน');
    await expect(page.getByText('ยังไม่ได้ฝึก')).toHaveCount(2);
    await expect(page.getByRole('button',{name:'เริ่มบทแรก'})).toBeVisible();
    await visit('หน้าหลัก');
    await expect(nav.locator('[aria-current]')).toHaveText('หน้าหลัก');
  });
}
test('demo island welcomes learners and offers unscored sentence practice', async ({page}) => {
  await page.goto(process.env.LOGIN_URL ?? 'http://localhost:3000/');
  await page.getByRole('button', {name: /Demo Login/}).click();
  await expect(page.getByText('วันนี้เราจะมาเรียนอะไรกันดี?')).toBeVisible();
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({width, height: 880});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.getByRole('navigation').evaluate(nav => nav.scrollWidth <= nav.clientWidth)).toBe(true);
    await page.screenshot({path: 'test-results/island-' + width + '.png'});
  }
  await page.getByRole('button', {name: /ดูแผนที่บทเรียน/}).click();
  await expect(page.getByRole('heading', {name: 'แผนที่บทเรียน'})).toBeInViewport();
  await page.getByRole('button', {name: /เรียงประโยค/}).click();
  const dialog = page.getByRole('dialog');
  const click = (name: string) => dialog.getByRole('button', {name, exact:true}).click();
  for (const sentence of ['She checks her inbox','The meeting|has|been|postponed','Could you|send|me|the report']) {
    for (const word of sentence.split(sentence.includes('|') ? '|' : ' ')) await click(word);
    await click('ตรวจคำตอบ');
    await expect(dialog.getByText('ถูกต้อง!')).toBeVisible();
    await click(sentence.startsWith('Could') ? 'จบการฝึก' : 'ข้อต่อไป →');
  }
  await expect(dialog).toBeHidden();
  await page.getByRole('button', {name: /เริ่มเรียนกับ Berry/}).click();
  await expect(page.getByText('วันนี้เราจะมาเรียนอะไรกันดี?')).toBeHidden();
});
