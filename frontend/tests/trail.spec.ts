import { expect, test } from '@playwright/test';
import { lesson, recover, interval } from '../src/features/learning/trail';
test.use({channel:'chrome'});
test('guided listening keeps hints and audio separate between questions',async({page})=>{
  const warnings:string[]=[];
  page.on('console',msg=>{
    if(msg.text().includes('same key')) warnings.push(msg.text());
  });
  await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/')+'#unit01');
  await page.getByLabel('ด่าน 1 เริ่ม',{exact:true}).click();
  const dialog=page.getByRole('dialog');
  const click=(name:string)=>dialog.getByRole('button',{name,exact:true}).click();
  for(const q of lesson('Exit Exam',0,true).slice(0,7)){
    await expect(dialog.locator('details')).not.toHaveAttribute('open','');
    if(q.audio){
      await dialog.getByText('ดูคำใบ้').click();
      await click('อ่านแทนเสียง');
      await click('ฟังเสียง');
      await expect(dialog).toContainText(q.audio);
    }
    await click(q.answer);
    await click('ตรวจคำตอบ');
    await click('ข้อต่อไป');
  }
  expect(warnings).toEqual([]);
});
test('trail bank and heart timer', () => {
  for (const goal of ['Exit Exam','TOEIC'] as const) for (const guided of [true,false]) for(let i=0;i<20;i++) {
    const qs = lesson(goal,i,guided);
    expect(qs.length).toBe(10);
    for(const q of qs) {
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
      if(q===qs[3]) expect(q.prompt).toContain('___');
    }
    expect(qs[6].audio.split(' ').length).toBeGreaterThan(6);
    expect(qs[7].prompt).toContain('?');
    if(i>=10) expect(qs[7].prompt).not.toBe(lesson(goal,i,guided,2)[7].prompt);
    expect(lesson(goal,i,guided,1)[7].prompt).toContain('___');
  }
  expect(recover(0,interval,interval-1).hearts).toBe(0);
  expect(recover(0,interval,interval)).toEqual({hearts:1,next:2*interval});
  expect(recover(0,interval,5*interval)).toEqual({hearts:5,next:0});
});
for(const width of [320,1280]) test('resume and unlock second level '+width, async ({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width,height:830});
  await page.clock.setFixedTime(new Date(2026,11,24,21));
  await page.goto((process.env.LOGIN_URL ?? 'http://localhost:3000/')+'#unit01');
  const map=page.getByRole('region',{name:'เส้นทางฝึกภาษา'});
  const dialog=page.getByRole('dialog');
  const click=(name:string)=>dialog.getByRole('button',{name,exact:true}).click();
  await expect(map.getByLabel('ด่าน 11 ล็อก')).toBeDisabled();
  await map.getByText('TOEIC',{exact:true}).click();
  await map.getByLabel('ระดับการฝึก').selectOption('hard');
  await map.getByLabel('ด่าน 1 เริ่ม',{exact:true}).click();
  const first=lesson('TOEIC',0,false)[0];
  await click(first.options.find(a=>a!==first.answer)!);
  await click('ตรวจคำตอบ');
  await expect(dialog).toContainText('4/5');
  await page.reload();
  await map.getByLabel('ด่าน 1 เริ่ม',{exact:true}).click();
  await expect(dialog).toContainText('4/5');
  await click('ข้อต่อไป');
  await page.clock.setFixedTime(new Date(2026,11,25,2));
  await page.reload();
  await map.getByText('เล่นต่อ ด่าน 1',{exact:false}).click();
  await expect(dialog).toContainText('ข้อ 2/10');
  await expect(dialog).toContainText('5/5');
  await page.keyboard.press('Escape');
  await map.getByText('KMITL Exit Exam').click();
  await page.evaluate(()=>{
    const key='berry:trail:v1:demo';
    const data=JSON.parse(localStorage.getItem(key)!);
    data['Exit Exam'].passed=9;
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await map.getByLabel('ด่าน 10 เริ่ม').click();
  for(const [i,q] of lesson('Exit Exam',9,false).entries()){
    await click(width===320 && i<2 ? q.options.find(a=>a!==q.answer)! : q.answer);
    await click('ตรวจคำตอบ');
    expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await click(i===9?'สรุปผล':'ข้อต่อไป');
  }
  if(width===320) {
    for(const q of lesson('Exit Exam',9,false).slice(0,2)){
      await expect(dialog).toContainText('แก้ข้อผิดฟรี');
      await expect(dialog).toContainText('3/5');
      await click(q.answer);
      await click('ตรวจคำตอบ');
      await click('สรุปผล');
    }
    await expect(dialog).toContainText('8/10');
  }
  await expect(dialog).toContainText('ปลดล็อกระดับ 2');
  await click('พักไว้ก่อน');
  await expect(map.getByLabel('ด่าน 11 เริ่ม')).toBeEnabled();
  await expect(map).toContainText('200 EXP');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  await map.screenshot({path:'test-results/trail-'+width+'.png'});
  await map.getByLabel('ด่าน 11 เริ่ม').click();
  for(const q of lesson('Exit Exam',10,false).slice(0,width===320?3:5)){
    await click(q.options.find(a=>a!==q.answer)!);
    await click('ตรวจคำตอบ');
    await click('ข้อต่อไป');
  }
  await expect(dialog).toContainText('หัวใจหมดแล้ว');
  await click('ทวนฟรี');
  await expect(dialog).toContainText('ไม่เสียหัวใจ');
  await page.keyboard.press('Escape');
  await page.getByRole('navigation',{name:'เมนูหลัก'}).getByText('ห้องสอบ').click();
  await expect(page.getByRole('heading',{name:'ห้องสอบ',exact:true})).toBeVisible();
  await page.getByText('แหล่งฝึกจากมหาวิทยาลัยและ ETS').click();
  await expect(page.locator('details a[target="_blank"]')).toHaveCount(6);
});
