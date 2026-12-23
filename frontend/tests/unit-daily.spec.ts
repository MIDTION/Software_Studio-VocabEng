import {test,expect} from '@playwright/test';
import {blank,createRound,storageKey,thaiDay} from '../src/features/learning/unit-daily';
import {slugs,dailyItem} from '../src/features/learning/unit-daily-bank';

test.use({channel:'chrome',timezoneId:'UTC'});
test('900 items: unique in each bank, no repeats for seven full days, overdue corrections return',()=>{
  expect(slugs).toHaveLength(9);
  for(const slug of slugs){
    const items=Array.from({length:100},(_,i)=>dailyItem(slug,i));
    expect(new Set(items.map(q=>q.prompt+' '+q.audio)).size,slug).toBe(100);
    for(const q of items){
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(3);
      expect(q.prompt).not.toContain('undefined');
    }
    const book=blank();
    const first=createRound(book,100);
    book.rounds.unshift(first);
    book.errors[first.ids[0]]=100;
    for(let day=101;day<=135;day++){
      const r=createRound(book,day);
      expect(new Set(r.ids).size).toBe(10);
      expect(r.ids.every(id=>id>=0 && id<100)).toBe(true);
      const prior=book.rounds.slice(0,7).flatMap(old=>old.ids);
      expect(r.ids.some(id=>prior.includes(id))).toBe(false);
      if(day===108) expect(r.review).toContain(first.ids[0]);
      book.rounds.unshift(r);
    }
  }
});
test('Bangkok midnight changes the next round while retaining a running set, daily best and Unit results',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:320,height:800});
  const before=Date.parse('2026-12-24T16:59:59Z');
  await page.clock.install({time:new Date(before-60000)});
  await page.clock.pauseAt(new Date(before));
  await page.goto(process.env.LOGIN_URL+'#unit01');
  const daily=page.getByRole('region',{name:'ชุดฝึกประจำวัน'});
  const dialog=page.getByRole('dialog');
  const click=(name:string)=>dialog.getByRole('button',{name,exact:true}).click();
  const key=storageKey('demo');
  const ids=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!)['present-simple'].rounds[0].ids as number[],key);
  const oldUnit=JSON.stringify([{answers:[1,2,0,1,2],award:75},null]);
  await page.evaluate(s=>localStorage.setItem('vocabeng:unit01:demo:v1',s),oldUnit);
  await daily.getByText('เริ่มชุดวันนี้').click();
  const initial=await ids();
  const q=dailyItem('present-simple',initial[0]);
  await click(q.answer);
  await page.reload();
  await daily.getByText('ฝึกต่อวันนี้').click();
  await expect(dialog).toContainText(q.prompt);
  expect(await ids()).toEqual(initial);
  await page.clock.fastForward(1500);
  await expect(dialog).toContainText('ชุดใหม่พร้อมแล้ว');
  await expect(dialog).toContainText(q.prompt);
  await click('ข้อต่อไป');
  for(const [i,id] of initial.slice(1).entries()){
    await click(dailyItem('present-simple',id).answer);
    await click(i===8?'ดูคะแนน':'ข้อต่อไป');
  }
  await expect(dialog).toContainText('10/10');
  await click('ลองชุดเดิมอีกครั้ง');
  for(const [i,id] of initial.entries()){
    const item=dailyItem('present-simple',id);
    await click(item.options.find(v=>v!==item.answer)!);
    await click(i===9?'ดูคะแนน':'ข้อต่อไป');
  }
  await expect(dialog).toContainText('รอบนี้ 0/10 · ดีที่สุดของวัน 10/10');
  await click('จบชุดฝึก');
  await daily.getByText('เริ่มชุดวันนี้').click();
  expect((await ids()).some(n=>initial.includes(n))).toBe(false);
  await click('ปิด');
  await daily.getByText('ประวัติคะแนนรายวัน').click();
  await expect(daily.getByRole('listitem')).toContainText('10/10');
  expect(await page.evaluate(()=>localStorage.getItem('vocabeng:unit01:demo:v1'))).toBe(oldUnit);
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!)['present-simple'].rounds[0].day,key)).toBe(thaiDay(before)+1);
  for(const slug of ['campus-calls','short-talks','clauses-voice']){
    await daily.getByLabel('เลือกบทฝึกรายวัน').selectOption(slug);
    await daily.getByText('เริ่มชุดวันนี้').click();
    if(slug!=='clauses-voice') await click('อ่านแทนเสียง');
    expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await click('ปิด');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
