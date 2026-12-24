import {test,expect} from '@playwright/test';
import {blank,createRound,storageKey,thaiDay} from '../src/features/learning/unit-daily';
import {slugs,dailyItem,topics} from '../src/features/learning/unit-daily-bank';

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
  await daily.getByRole('button',{name:/Present simple.*เริ่มเล่น/}).click();
  const initial=await ids();
  const q=dailyItem('present-simple',initial[0]);
  await click(q.answer);
  await page.reload();
  await daily.getByRole('button',{name:/Present simple.*เล่นต่อ 1/}).click();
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
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!)['present-simple'].rounds[0].first,key)).toBe(10);
  await click('จบชุดฝึก');
  await daily.getByRole('button',{name:/Present simple.*เริ่มเล่น/}).click();
  expect((await ids()).some(n=>initial.includes(n))).toBe(false);
  await click('ปิด');
  await daily.getByText('ประวัติคะแนนรายวัน').click();
  await expect(daily.getByRole('listitem')).toContainText('10/10');
  expect(await page.evaluate(()=>localStorage.getItem('vocabeng:unit01:demo:v1'))).toBe(oldUnit);
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!)['present-simple'].rounds[0].day,key)).toBe(thaiDay(before)+1);
  for(const slug of ['campus-calls','short-talks','clauses-voice'] as const){
    if(slug==='clauses-voice') await daily.getByRole('tab',{name:/UNIT 02/}).click();
    await daily.getByRole('button',{name:new RegExp(topics[slug])}).click();
    if(slug!=='clauses-voice') await click('อ่านแทนเสียง');
    expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await click('ปิด');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('one island resets checkmarks at Bangkok midnight without losing the score',async({page})=>{
  const before=Date.parse('2026-12-24T16:59:59Z');
  await page.clock.install({time:new Date(before-60000)});
  await page.clock.pauseAt(new Date(before));
  await page.goto(process.env.LOGIN_URL+'#unit01');
  const round={...createRound(blank(),thaiDay(before)),answers:Array(10).fill('old'),best:9,first:9};
  await page.evaluate(([k,v])=>localStorage.setItem(k,v),[storageKey('demo'),JSON.stringify({'present-simple':{rounds:[round],errors:{}}})]);
  await page.reload();
  const map=page.getByRole('region',{name:/แผนที่บทเรียน Unit/});
  await expect(map).toHaveCount(1);
  await expect(map.getByRole('button')).toHaveCount(4);
  await expect(page.getByLabel('เลือกบทฝึกรายวัน')).toHaveCount(0);
  await expect(map).toContainText('✓Present simpleวันนี้ 9/10');
  await page.clock.fastForward(1500);
  await expect(map).not.toContainText('✓');
  await expect(map).toContainText('Present simpleเริ่มเล่น');
  await page.getByText('ประวัติคะแนนรายวัน').click();
  await expect(page.getByRole('listitem').filter({hasText:'Present simple'})).toContainText('9/10');
  await page.getByRole('tab',{name:/UNIT 02/}).click();
  await expect(map.getByRole('button')).toHaveCount(5);
  await map.getByRole('button',{name:/Common errors/}).click();
  await expect(page.getByRole('dialog')).toContainText('ข้อ 1/10');
});

test('daily report counts first attempts, excludes legacy bests and opens the weakest topic',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(process.env.LOGIN_URL+'#unit01');
  const today=thaiDay();
  const rounds=[1,8,12,30].map((age,i)=>({
    ...createRound(blank(),today-age),first:[3,7,undefined,10][i],best:10,
    answers:Array(10).fill('old'),
  }));
  await page.evaluate(([k,v])=>localStorage.setItem(k,v),[storageKey('demo'),JSON.stringify({'past-simple':{rounds,errors:{}}})]);
  await page.getByRole('button',{name:'ผลเรียน',exact:true}).click();
  const report=page.getByRole('region',{name:'ชุดฝึกประจำวัน'});
  await expect(report).toContainText('เป้าหมายวันนี้ · 0/1');
  await expect(report).toContainText('Grammar · 50%');
  await expect(report).toContainText('ถูก 3 จาก 10 ข้อ');
  await report.getByRole('button',{name:'30 วัน'}).click();
  await expect(report).toContainText('ถูก 10 จาก 20 ข้อ');
  await expect(report.getByRole('img')).toHaveCount(30);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await report.getByRole('button',{name:/ฝึก Past simple/}).click();
  await expect(page.getByRole('dialog')).toContainText('Past simple');
});
