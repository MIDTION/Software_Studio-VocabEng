import {expect,test} from '@playwright/test';
test.use({channel:'chrome'});
test('retry after failing a later stage keeps prior progress and EXP',async ({page})=>{
  await page.goto(process.env.LOGIN_URL+'#unit01');
  const map=page.getByRole('region',{name:'เส้นทางฝึกภาษา'});
  await map.getByText('TOEIC',{exact:true}).click();
  await page.evaluate(()=>{
    const key='berry:trail:v1:demo';
    const data=JSON.parse(localStorage.getItem(key)!);
    data.TOEIC={...data.TOEIC,passed:10,answers:Array(10).fill('wrong'),errors:[0,1,2,3,4,5,6,7,8,9]};
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await map.getByLabel('ด่าน 11 เริ่ม').click();
  await page.getByRole('dialog').getByText('ลองอีกครั้ง').click();
  await expect(page.getByRole('dialog')).toContainText('ข้อ 1/10');
  await page.reload();
  await expect(map).toContainText('200 EXP');
  await expect(map.getByLabel('ด่าน 11 เริ่ม')).toBeEnabled();
  await expect(map.getByLabel('ด่าน 12 ล็อก')).toBeDisabled();
});
