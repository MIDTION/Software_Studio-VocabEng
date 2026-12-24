import {expect,test} from '@playwright/test';
test.use({channel:'chrome'});
test('presentation rehearsal: one mistake, resume, correct and rest',async ({page})=>{
  test.setTimeout(60000);
  await page.goto(process.env.LOGIN_URL!);
  await page.getByRole('button',{name:/Demo Login/}).click();
  const map=page.getByRole('region',{name:'เส้นทางฝึกภาษา'});
  const dialog=page.getByRole('dialog');
  const click=(name:string)=>dialog.getByRole('button',{name,exact:true}).click();
  await map.getByLabel('ด่าน 1 เริ่ม',{exact:true}).click();
  await dialog.locator('button[aria-pressed]').filter({hasNotText:'หลักฐาน'}).first().click();
  await click('ตรวจคำตอบ');
  await expect(dialog).toContainText('4/5');
  await click('ข้อต่อไป');
  await click('ปิด');
  await page.reload();
  await map.getByText('เล่นต่อ ด่าน 1').click();
  const answers=['compare','ข้อกำหนด','conclude','significant','หลักฐาน','The library','Thursday','อีกครั้ง','needs','หลักฐาน'];
  for (const [i,answer] of answers.entries()){
    if(i===5) {
      await click('อ่านแทนเสียง');
      await expect(dialog).toContainText('The library opens at nine');
    }
    await click(answer);
    await click('ตรวจคำตอบ');
    if(i<8){
      await expect(dialog.getByRole('status')).toContainText('ถูกต้อง');
      await click('ข้อต่อไป');
    } else if(i===8) await expect(dialog).toContainText('แก้ข้อผิดฟรีอีก 1 ข้อ');
  }
  await expect(dialog).toContainText('9/10 · +20 EXP');
  await click('พักไว้ก่อน');
  await expect(map.getByLabel('ด่าน 2 เริ่ม')).toBeEnabled();
});
