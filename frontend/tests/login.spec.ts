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

test('session survives reload and switching users clears learning data', async ({page}) => {
  test.skip(!process.env.LOGIN_URL, 'Run with the offline Supabase test build');
  await page.route('https://offline-test.supabase.invalid/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/logout')) return route.fulfill({status:204});
    if (path.endsWith('/token')) {
      const { email, password } = request.postDataJSON();
      if (password === 'incorrect') return route.fulfill({status:400,json:{message:'Invalid credentials'}});
      const id = email[0];
      return route.fulfill({json:{access_token:id, refresh_token:'mock', expires_in:3600, token_type:'bearer', user:{id,email}}});
    }
    if (path.endsWith('/learning_overview')) {
      const done = request.headers().authorization === 'Bearer a';
      return route.fulfill({json:{completed:done ? 2 : 0, xp:done ? 150 : 0, nextLesson:done ? null : 'present-simple',
        lessons:['present-simple','campus-calls'].map(slug => ({slug,completed:done}))}});
    }
    return route.abort();
  });
  await page.goto(url);
  const login = async (email:string,password:string) => {
    await page.getByLabel('อีเมล').fill(email);
    await page.getByLabel('รหัสผ่าน',{exact:true}).fill(password);
    await page.getByRole('button',{name:'เข้าสู่ระบบ',exact:true}).click();
  };
  await login('a@example.test','incorrect');
  await expect(page.getByText(/เข้าสู่ระบบไม่ได้/)).toBeVisible();
  await login('a@example.test','example');
  await expect(page.getByText('150 EXP')).toBeVisible();
  await page.reload();
  await expect(page.getByText('จบ Unit 01 แล้ว')).toBeVisible();
  await page.getByText('ออกจากระบบ').click();
  await login('b@example.test','example');
  await expect(page.getByText('0 EXP',{exact:true})).toBeVisible();
  await expect(page.getByText('150 EXP')).toHaveCount(0);
});
