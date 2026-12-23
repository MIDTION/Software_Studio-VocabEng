import { expect, test } from '@playwright/test';

test.use({ channel: 'chrome' });
for (const width of [320,1280]) {
  test('translation and dictation at ' + width, async ({page}) => {
    await page.setViewportSize({width,height:740});
    await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/') + '#unit01');
    await page.getByRole('button',{name:'ฝึกฝน',exact:true}).click();
    const dialog = page.getByRole('dialog');
    const click = (name:string) => dialog.getByRole('button',{name,exact:true}).click();
    const answers = ['PLEASE  SIGN the form!', 'The library closes at noon.', 'Our meeting has been postponed.',
      'Could you send me the report', 'All visitors must wear a badge.'];
    for (const mode of ['แปลประโยค','ฟังแล้วพิมพ์']) {
      await page.getByRole('button',{name:mode,exact:true}).click();
      for (let i=0; i<5; i++) {
        await expect(dialog.getByRole('button',{name:'ตรวจคำตอบ'})).toBeDisabled();
        if (mode === 'แปลประโยค') {
          await dialog.getByRole('radio').nth([0,0,2,1,0][i]).check();
        } else {
          const audio = dialog.locator('audio');
          await click('ฟังช้า 0.75×');
          await expect.poll(() => audio.evaluate(a => a.currentTime)).toBeGreaterThan(0);
          await expect(audio).toHaveJSProperty('playbackRate',0.75);
          await click('ฟังซ้ำ 1×');
          await expect(audio).toHaveJSProperty('playbackRate',1);
          await dialog.getByRole('textbox').fill(answers[i]);
        }
        await click('ตรวจคำตอบ');
        await expect(dialog.getByRole('status')).toContainText(i === 0 && mode === 'แปลประโยค' ? 'ยังไม่ถูก' : 'ถูกต้อง!');
        expect(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true);
        if (!i) await page.screenshot({path:'test-results/'+mode+width+'.png'});
        if (i < 4) await click('ข้อต่อไป');
      }
      await expect(dialog.getByRole('status')).toContainText(mode === 'แปลประโยค' ? '4 จาก 5' : '5 จาก 5');
      await click('จบการฝึก');
      await expect(dialog).toBeHidden();
    }
  });
}
