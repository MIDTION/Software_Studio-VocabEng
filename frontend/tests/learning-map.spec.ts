import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome' });
const url = process.env.MAP_URL ?? 'http://localhost:3000/playground';

for (const width of [320, 768, 1280]) {
  test('lesson recommendations and progress at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    await page.goto(url);
    const button = (name: RegExp) => page.getByRole('button', { name });
    const progress = page.getByRole('progressbar',{name:'ความคืบหน้าใน Unit'});
    const dialog = page.getByRole('dialog');
    await expect(button(/Past simple/)).toBeEnabled();
    await expect(button(/Short talks/)).toBeEnabled();
    for (const [count, title, action] of [
      [1, 'Campus calls', /เริ่มฝึกฟัง/],
      [0, 'Present simple', /เริ่มไวยากรณ์/],
    ] as const) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
      await expect(progress).toHaveAttribute('value', String(count));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      for (const trigger of [button(action), button(new RegExp(title))]) {
        await trigger.click();
        await expect(dialog).toHaveAccessibleName(title);
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expect(progress).toHaveAttribute('value', String(count));
      }
      if (count) {
        await button(/ตัวอย่างผู้เรียน/).click();
        await button(/ผู้เรียนใหม่/).click();
      }
    }
  });
}
