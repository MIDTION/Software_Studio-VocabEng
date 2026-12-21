import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome' });
const url = process.env.LOGIN_URL ?? 'http://localhost:3000/';

test('login adapts to mobile and desktop', async ({page}) => {
  await page.goto(url);
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({width, height:880});
    await expect(page.getByLabel('อีเมล')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({path: 'test-results/login-' + width + '.png', fullPage:true});
  }
});

test('preview opens the sample map without credentials', async ({page}) => {
  await page.goto(url);
  await expect(page.getByLabel('อีเมล')).toHaveValue('');
  await page.getByRole('button', {name: /เข้าสู่ระบบตัวอย่าง · Demo Login/}).click();
  await expect(page.getByRole('heading', {name:'Berry Island'})).toBeVisible();
  await page.getByText('กลับหน้าเข้าสู่ระบบ').click();
  await expect(page.getByLabel('อีเมล')).toBeVisible();
});

test('only the public login page opts into indexing', async ({page}) => {
  await page.goto(url);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Exit Exam/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index,/);
  await page.goto(new URL('/playground', url).href);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
