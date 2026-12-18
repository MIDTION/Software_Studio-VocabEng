import { expect, test, type Page } from '@playwright/test';

test.use({ channel: 'chrome' });
const url = process.env.LOGIN_URL ?? 'http://localhost:3000/';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
async function answer(page: Page, choices: number[]) {
  for (const [i, choice] of choices.entries()) {
    const next = button(page, i === 4 ? 'ตรวจคำตอบ' : 'ข้อถัดไป');
    await expect(next).toBeDisabled();
    await page.getByRole('group', { name: 'ตัวเลือก' }).getByRole('button').nth(choice).click();
    await next.click();
  }
}

test('Berry remains usable when GLB is unavailable', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/models/berry-explorer.glb', route => route.abort());
  const failed = page.waitForEvent('requestfailed', request => request.url().endsWith('berry-explorer.glb'));
  await page.goto(url + '#unit01');
  await failed;
  await expect(page.locator('[data-renderer="svg"] svg')).toBeVisible();
  await page.getByText(/เริ่มไวยากรณ์/).click();
  await expect(button(page,'เริ่มทำแบบฝึกหัด')).toBeVisible();
});

for (const width of [320, 1280]) {
  test('Unit 01 preview at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    if (width === 320) await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url + '#unit01');
    const click = (name: string) => button(page, name).click();
    const fits = async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByText(/เริ่มไวยากรณ์/).click();
    await click('เริ่มทำแบบฝึกหัด');
    const capture = (name: string) =>
      page.screenshot({ path: 'test-results/' + name + '-' + width + '.png', fullPage: true });
    await expect(page.locator('canvas[data-clip="Study"]')).toBeVisible();
    await capture('grammar');
    await fits();
    await answer(page, [0, 2, 0, 1, 2]);
    await expect(page.getByRole('heading', { name: /4 \/ 5/ })).toBeVisible();
    await expect(page.locator('canvas[data-clip="Encourage"]')).toBeVisible();
    await capture('explanation');
    await click('เฉลยข้อ 2');
    await expect(page.locator('canvas[data-clip="HappyJump"]')).toBeVisible();
    await expect(page.getByText(/They _____ English/)).toBeVisible();
    await page.reload();
    await expect(page.getByText('1 / 2 บท')).toBeVisible();
    await capture('map');
    await click('ทบทวนข้อผิด');
    await expect(page.getByText('เฉลย · goes')).toBeVisible();
    await capture('mistakes');
    await click('ทบทวน Grammar');
    await answer(page, [1, 2, 0, 1, 2]);
    await click('กลับแผนที่');
    await click('ทบทวนข้อผิด');
    await expect(page.getByText('ยังไม่มีข้อผิดให้ทบทวน')).toBeVisible();
    await click('กลับแผนที่');
    await page.route('**/campus-demo.wav', (route) => route.abort(), { times: 1 });
    await page.getByText(/เริ่มฝึกฟัง/).click();
    await click('เริ่มทำแบบฝึกหัด');
    await expect(page.getByText('Transcript')).toHaveCount(0);
    await click('ลองอีกครั้ง');
    await expect.poll(() => page.locator('audio').evaluate((a) => a.readyState)).toBeGreaterThan(1);
    await capture('listening');
    await page.getByLabel('ความเร็วเสียง').selectOption('0.75');
    await click('เล่นซ้ำ');
    await expect(page.locator('canvas[data-clip="Listening"]')).toBeVisible();
    await expect.poll(() => page.locator('audio').evaluate((a) => a.currentTime)).toBeGreaterThan(0);
    await fits();
    await answer(page, [1, 0, 3, 2, 0]);
    await expect(page.getByText('Transcript')).toBeVisible();
    await capture('transcript');
    await page.reload();
    await expect(page.getByText('2 / 2 บท')).toBeVisible();
    await click('ตัวอย่างผู้เรียน');
    await expect(page.getByText(/115 EXP/).last()).toBeVisible();
    await page.keyboard.press('Escape');
    await click('Dashboard');
    await expect(page.getByText('5 / 5')).toHaveCount(2);
    await fits();
    await click('รากศัพท์ 3D');
    await expect(page.getByRole('link', { name: /เปิดเว็บเดิม/ })).toHaveAttribute('target', '_blank');
    await page.keyboard.press('Escape');
    await click('กลับแผนที่');
    await click('ตัวอย่างผู้เรียน');
    await click('ล้างผลตัวอย่างและเริ่มใหม่');
    await expect(page.getByText('0 / 2 บท')).toBeVisible();
  });
}
