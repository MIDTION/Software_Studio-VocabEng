import { expect, test, type Page } from '@playwright/test';

test.use({ channel: 'chrome' });
const url = process.env.LOGIN_URL ?? 'http://localhost:3000/';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
async function check(page: Page, frame: string) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
  await page.screenshot({
    path: 'test-results/' + frame + '-' + page.viewportSize()!.width + '.png',
    fullPage: true,
  });
}

for (const width of [320, 1280]) {
  test('learner tools ' + width, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 880 });
    await page.goto(url);
    const click = (name: string) => button(page, name).click();
    await page.getByRole('button', { name: /ผู้เรียนใหม่ · วัดระดับก่อนเรียน$/ }).click();
    for (const [mode, answers] of [
      ['placement', [1, 2, 1, 3]],
      ['mock', [1, 1, 0, 0]],
    ] as const) {
      if (mode === 'mock') {
        await click('ห้องสอบ');
        await click('จำลองการสอบ');
      }
      for (const [i, choice] of answers.entries()) {
        const group = page.getByRole('group', { name: 'ตัวเลือกข้อสอบ' });
        await expect(group).toBeVisible();
        if (i === 0 || i === 2) await check(page, mode + i);
        const option = group.getByRole('button').nth(choice);
        await option.click();
        if (i === 1) {
          await page.reload();
          await expect(option).toHaveAttribute('aria-pressed', 'true');
        }
        await click(i === 3 ? 'ส่งข้อสอบ' : 'ยืนยันคำตอบ');
      }
      await expect(page.getByText('4 / 4', { exact: true })).toBeVisible();
      const berry = page.locator('[data-action]');
      await expect(berry).toHaveAttribute('data-action', mode === 'mock' ? 'Graduation' : 'Idle');
      await expect(berry).toHaveAttribute('data-renderer', '3d');
      await expect(berry.locator('canvas')).toHaveAttribute('data-clip', mode === 'mock' ? 'Graduation' : 'Idle');
      await berry.screenshot({path: 'test-results/berry-' + mode + '-' + width + '.png'});
      await check(page, mode + '-result');
      await click('ดูเฉลยข้อสอบ');
      await expect(page.getByText(/เลือก .*เฉลย/)).toHaveCount(4);
    }
    await click('ดูรางวัล');
    await expect(page.locator('[data-action="LevelUp"]')).toBeVisible();
    await expect(page.locator('canvas[data-clip=LevelUp]')).toBeVisible();
    await check(page, 'level');
    await click('เปิดตู้เสื้อผ้า');
    await expect(page.locator('img[src^="/images/closet/"]')).toHaveCount(11);
    await check(page, 'closet');
    await click('ไปที่ร้านค้า');
    await check(page, 'shop');
    await button(page, 'ดูตัวอย่าง').first().click();
    await expect(page.getByRole('dialog').locator('canvas[data-clip=Idle]')).toBeVisible();
    await click('ยืนยันแลกและสวม');
    await expect(page.getByText('200 Coins', { exact: true }).first()).toBeVisible();
    await click('โปรไฟล์');
    await click('แก้ไขชื่อ');
    await page.getByLabel('ชื่อที่แสดง').fill('Learner');
    await click('บันทึกชื่อ');
    await expect(page.getByRole('heading', { name: 'Learner' })).toBeVisible();
    await check(page, 'profile');
    await click('ดูอันดับ');
    await expect(page.getByText('Learner · คุณ')).toBeVisible();
    await check(page, 'board');
    await click('ภารกิจวันนี้');
    await check(page, 'quests');
    await click('ดู Streak');
    await expect(page.locator('canvas[data-clip=Lonely]')).toBeVisible();
    await check(page, 'freeze');
    await click('ใช้ Streak Freeze · เหลือ 1 สิทธิ์');
    await expect(button(page, 'ใช้สิทธิ์แล้ว · เหลือ 0 สิทธิ์')).toBeDisabled();
    await click('ห้องเรียน');
    await click('รากศัพท์ 3D');
    await check(page, 'roots');
    const globe = page.locator('.touch-none').filter({has:button(page,'import')});
    const box = (await globe.boundingBox())!;
    await page.mouse.move(box.x+8,box.y+8);
    await page.mouse.down();
    await page.mouse.move(box.x+42,box.y+32,{steps:4});
    await page.mouse.up();
    await expect(page.getByRole('slider')).not.toHaveValue('0');
    await click('Reset');
    await expect(page.getByRole('slider')).toHaveValue('0');
    await click('เต็มจอ');
    await page.keyboard.press('Escape');
    await click('import');
    await expect(button(page,'Mind Map')).toHaveAttribute('aria-pressed','true');
    await expect(page.getByRole('heading',{name:'import'})).toBeVisible();
    await click('3D Globe');
    await click('Mind Map');
    await click('import');
    await expect(page.getByRole('heading', { name: 'import' })).toBeVisible();
    await page.getByLabel('ค้นหารากศัพท์').fill('inspect');
    await click('inspect');
    await click('บันทึกไว้ทบทวน');
    await click('Flashcards');
    await click('ที่บันทึก');
    await expect(page.getByRole('heading', { name: 'inspect' })).toBeVisible();
    await check(page, 'cards');
    await click('พลิกบัตร');
    await check(page, 'answer');
    await click('จำได้แล้ว');
    await click('ทั้งหมด');
    for (let i = 0; i < 5; i++) {
      await click('พลิกบัตร');
      await click('จำได้แล้ว');
    }
    await click('ภารกิจวันนี้');
    await click('รับ Coins');
    await expect(button(page, 'รับแล้ว')).toBeDisabled();
    await click('ผลเรียน');
    await check(page, 'dashboard');
    await page.reload();
    await click('โปรไฟล์');
    await expect(page.getByText(/210 Coins/)).toBeVisible();
    await expect(page.getByRole('img', { name: /Berry Beats/ })).toBeVisible();
  });
}

test('seven costumes preview, purchase and persist', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({width:375,height:812});
  await page.goto(url);
  await page.getByRole('button', { name: /ผู้เรียนใหม่ · วัดระดับก่อนเรียน$/ }).click();
  await button(page,'ร้านค้า Berry').click();
  const dialog=page.getByRole('dialog');
  for(const name of ['Peach Bunny','Star Wizard','Puddle Frog','Sugar Chef','Ocean Sailor','Honey Bee','Rose Princess']){
    const card=page.getByText(name,{exact:true}).locator('..');
    await card.getByRole('button',{name:'ดูตัวอย่าง'}).click();
    await expect(dialog.getByRole('img',{name:'Berry · '+name})).toHaveAttribute('data-renderer','3d');
    if(name==='Rose Princess')await button(page,'ยืนยันแลกและสวม').click();
    else await button(page,'ยกเลิก').click();
    await expect(dialog).not.toBeVisible();
  }
  await expect(page.getByText('140 Coins',{exact:true}).first()).toBeVisible();
  await button(page,'เปิดตู้เสื้อผ้า').click();
  await expect(page.getByText('Rose Princess',{exact:true}).locator('..').getByRole('button')).toBeDisabled();
  await page.reload();
  await button(page,'โปรไฟล์').click();
  await expect(page.getByRole('img',{name:'Berry · Rose Princess'})).toHaveAttribute('data-renderer','3d');
  await expect(page.getByText(/140 Coins/)).toBeVisible();
});
