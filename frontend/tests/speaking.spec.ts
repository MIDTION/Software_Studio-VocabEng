import { expect, test } from '@playwright/test';

test.use({ channel:'chrome', launchOptions: { args: ['--use-fake-device-for-media-stream'] } });
test.beforeEach(async ({page}) => {
  await page.addInitScript(() => {
    const request = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async constraints => {
      document.body.dataset.requested = 'yes';
      const stream = await request(constraints);
      Object.assign(window, {testTrack: stream.getAudioTracks()[0]});
      return stream;
    };
  });
  await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
  await page.getByRole('button',{name:'ฝึกฝน',exact:true}).click();
  await page.getByRole('button',{name:'ฝึกพูด',exact:true}).click();
  await expect(page.locator('body')).not.toHaveAttribute('data-requested','yes');
});

for (const width of [320,1280]) {
  test('record, compare and release at ' + width, async ({page,context}) => {
    await context.grantPermissions(['microphone']);
    await page.setViewportSize({width,height:760});
    const modal = page.getByRole('dialog');
    const click = (name:string) => modal.getByRole('button',{name,exact:true}).click();
    const sample = modal.getByLabel('เสียงต้นแบบ');
    const mine = modal.getByLabel('เสียงของคุณ');
    const track = () => page.evaluate(() => (window as Window & {testTrack?:MediaStreamTrack}).testTrack?.readyState);
    await sample.evaluate((a:HTMLAudioElement) => a.play());
    await click('เริ่มอัดเสียง');
    await expect(modal.getByText(/หยุดอัด · 1 /)).toBeVisible();
    await expect(sample).toHaveJSProperty('paused',true);
    await modal.getByRole('button',{name:/หยุดอัด/}).click();
    await expect.poll(track).toBe('ended');
    await expect(mine).toHaveAttribute('src',/^blob:/);
    await mine.evaluate((a:HTMLAudioElement) => a.play());
    await expect.poll(() => mine.evaluate((a:HTMLAudioElement) => a.currentTime)).toBeGreaterThan(0);
    await sample.evaluate((a:HTMLAudioElement) => a.play());
    await expect(mine).toHaveJSProperty('paused',true);
    expect(await modal.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true);
    await page.screenshot({path:'test-results/speaking-' + width + '.png'});
    await click('ลบเสียงที่อัด');
    await expect(mine).toHaveCount(0);
    await click('เริ่มอัดเสียง');
    await expect.poll(track).toBe('live');
    await page.keyboard.press('Escape');
    await expect.poll(track).toBe('ended');
  });
}

test('stops at the time limit and clears a take on advance', async ({page,context}) => {
  test.setTimeout(45000);
  await context.grantPermissions(['microphone']);
  const dialog = page.getByRole('dialog');
  await dialog.getByText('เริ่มอัดเสียง').click();
  const recorded = dialog.getByLabel('เสียงของคุณ');
  await expect(recorded).toBeVisible({timeout:30000});
  const url = await recorded.getAttribute('src');
  await dialog.getByText('ประโยคถัดไป').click();
  await expect(recorded).toHaveCount(0);
  await expect.poll(() => page.evaluate(async src => {
    try { await fetch(src!); return false; } catch { return true; }
  },url)).toBe(true);
});

test('permission denied still allows listening and advancing', async ({page}) => {
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('denied','NotAllowedError'); };
  });
  const dialog = page.getByRole('dialog');
  await dialog.getByText('เริ่มอัดเสียง').click();
  await expect(dialog.getByRole('alert')).toContainText('ยังไม่ได้สิทธิ์');
  for (let i = 1; i <= 5; i++) {
    await expect(dialog).toContainText('ประโยค ' + i + ' / 5');
    await expect.poll(() => dialog.locator('audio').evaluate(a => a.duration)).toBeGreaterThan(0);
    await dialog.getByText(i === 5 ? 'จบการฝึก' : 'ประโยคถัดไป').click();
  }
  await expect(dialog).toBeHidden();
});
