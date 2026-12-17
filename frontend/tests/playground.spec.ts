import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome' });
const url = process.env.PLAYGROUND_URL ?? 'http://localhost:3000/playground/components';

test('responsive layout, local fonts and assets', async ({page}) => {
  await page.goto(url);
  for (const width of [320, 375, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({width, height: 880});
    await expect(page.getByRole('heading', {name: 'ลองใช้คอมโพเนนต์'})).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect.poll(() => page.evaluate(() => Array.from(document.images).filter(i => i.naturalWidth > 0).length)).toBe(2);
    if (width === 1280 || width === 320) await page.screenshot({path: 'test-results/ui-' + width + '.png', fullPage:true});
  }
  const fonts = await page.evaluate(() => Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family).join());
  expect(fonts).toContain('Inter Variable');
  expect(fonts).toContain('Noto Sans Thai Variable');
});

test('dialog, progress, toast, form validation and keyboard navigation', async ({page}) => {
  await page.goto(url);
  const button = (name: string) => page.getByRole('button', { name, exact:true });
  const advance = button('จำลองการจบบท');
  await advance.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(advance).toBeFocused();
  for (const step of [1,2]) {
    await advance.click();
    await button('ยืนยัน').click();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(step));
    await button('ปิดข้อความ').click();
  }
  await expect(button('เรียนครบแล้ว')).toBeDisabled();
  await button('เริ่มใหม่').click();
  await expect(advance).toBeEnabled();
  await button('ลองเปลี่ยนชื่อ').click();
  await expect(page.getByText('กรอกชื่อที่ต้องการแสดง')).toBeVisible();
  await page.getByLabel('ชื่อที่แสดง').fill('TEE');
  await button('ลองเปลี่ยนชื่อ').click();
  await expect(page.getByRole('img',{name:'TEE'})).toBeVisible();
  await page.getByRole('tab').first().press('ArrowRight');
  await expect(page.getByText('ยังไม่มีข้อผิดให้ทบทวน')).toBeVisible();
  await page.keyboard.press('End');
  await button('ลองอีกครั้ง').click();
  await expect(button('โหลดสำเร็จ · จำลองซ้ำ')).toBeVisible();
});
