import { expect, test } from '@playwright/test';

test.use({channel:'chrome'});
for (const width of [320,1280]) {
  test('writing, corrections and vocabulary at ' + width, async ({page}) => {
    await page.setViewportSize({width,height:760});
    await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
    const dialog = page.getByRole('dialog');
    const button = (name:string) => page.getByRole('button',{name,exact:true});
    const click = (name:string) => button(name).click();
    await click('ฝึกฝน');
    await click('ฝึกเขียน');
    const sets = [
      ['เขียนตามโครงสร้าง','she   checks her email every morning','We attended a workshop yesterday.', 'I haven’t received the invoice yet.'],
      ['แต่งประโยคจากคำศัพท์','The deadline is tomorrow.', 'Please confirm my order.', 'I appreciate this opportunity.'],
      ['แก้ประโยคผิด','The students are ready for the exam.', 'Please answer the email today.', 'She has worked here for three years.'],
    ];
    for (const [group, ...answers] of sets) {
      await click(group);
      const vocab = group === 'แต่งประโยคจากคำศัพท์';
      const check = vocab ? 'ตรวจคำที่ใช้' : 'ตรวจคำตอบ';
      for (const [i,answer] of answers.entries()) {
        const field = dialog.getByRole('textbox');
        await expect(button(check)).toBeDisabled();
        await click('ดูคำใบ้');
        await expect(button('ซ่อนคำใบ้')).toHaveAttribute('aria-expanded','true');
        if (!i) {
          await field.fill(vocab ? 'These deadlines are short.' : 'Try again');
          await click(check);
          await expect(dialog.getByRole('status')).toContainText(vocab ? 'ยังไม่พบคำว่า' : 'ยังไม่ตรงกับตัวอย่าง');
        }
        await field.fill(answer);
        await expect(dialog.getByRole('status')).toHaveCount(0);
        await click(check);
        await expect(dialog.getByRole('status')).toContainText(vocab ? 'พบคำว่า' : 'ถูกต้องตามแบบ');
        expect(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true);
        if (!i && vocab) await page.screenshot({path:'test-results/writing-' + width + '.png'});
        await click(i === 2 ? 'สรุปการฝึก' : 'ข้อต่อไป');
      }
      await expect(dialog.locator('summary')).toHaveCount(3);
      await click(group === 'แก้ประโยคผิด' ? 'จบการฝึก' : 'เลือกแบบฝึกใหม่');
    }
    await expect(dialog).toBeHidden();
  });
}
