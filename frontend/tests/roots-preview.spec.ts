import {test,expect} from '@playwright/test';
test.use({channel:'chrome',reducedMotion:'reduce'});
test('word-only completions and idle rotation',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(process.env.LOGIN_URL+'playground/roots');
  const input=page.getByRole('searchbox');
  await input.fill('pla');
  const labels=page.locator('#suggestions button[aria-pressed]');
  await expect(labels.first()).toHaveText(/^pla/i);
  expect((await labels.allTextContents()).every(text=>/^pla[a-z]*$/i.test(text))).toBe(true);
  const pin=page.locator('[data-globe=true] button[aria-pressed=true]');
  const x=()=>pin.evaluate(el=>el.getBoundingClientRect().x);
  const start=await x();
  await expect.poll(async()=>Math.abs(await x()-start)).toBeGreaterThan(3);
  await page.mouse.move(0,0);
  await page.locator('[data-globe=true]').hover({position:{x:12,y:12}});
  await page.mouse.down();
  await page.waitForTimeout(100);
  const held=await x();
  await page.waitForTimeout(450);
  expect(await x()).toBe(held);
  await page.mouse.up();
  await expect.poll(async()=>Math.abs(await x()-held),{timeout:7500}).toBeGreaterThan(3);
  await page.getByRole('button',{name:'หยุดหมุน',exact:true}).click();
  await expect(page.getByRole('button',{name:'หมุนต่อ',exact:true})).toBeVisible();
});
for(const width of [320,768,1280]){
  test('root tree journey '+width,async({page})=>{
    await page.setViewportSize({width,height:850});
    await page.goto((process.env.LOGIN_URL??'http://localhost:3000/')+'playground/roots');
    const lookup=page.getByRole('searchbox');
    await lookup.fill('zzzz');
    await expect(page.getByRole('status')).toBeVisible();
    await lookup.fill('ขนส่ง');
    await lookup.press('Enter');
    const globe=page.getByRole('region',{name:'ลูกโลกคำศัพท์'});
    const word=globe.getByRole('button',{name:'transport',exact:true});
    await expect(word).toHaveAttribute('aria-pressed','true');
    await globe.getByRole('button',{name:'Mind Map'}).click();
    const map=page.locator('[data-globe=false]');
    await expect(map.getByRole('button',{name:'transport',exact:true})).toHaveAttribute('aria-pressed','true');
    await expect(map.getByRole('button',{name:'import',exact:true})).toBeVisible();
    await expect(map.locator('line')).toHaveCount(5);
    await expect.poll(()=>map.evaluate(el=>{
      const box=el.getBoundingClientRect();
      const nodes=Array.from(el.querySelectorAll('button'),b=>b.getBoundingClientRect());
      const center=nodes[0];
      return Math.abs(center.x+center.width/2-box.x-box.width/2)<2 &&
        Math.abs(center.y+center.height/2-box.y-box.height/2)<2 &&
        nodes.every((a,i)=>a.left>=box.left && a.right<=box.right &&
          nodes.slice(i+1).every(b=>a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));
    })).toBe(true);
    await map.screenshot({path:'test-results/map-'+width+'.png'});
    await expect(page.locator('body')).toHaveJSProperty('scrollWidth',width);
    await page.getByRole('button',{name:'3D Globe'}).click();
    await expect(lookup).toHaveValue('ขนส่ง');
    await word.click();
    const tree=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
    await expect(tree).toBeFocused();
    await expect(tree.getByRole('heading',{name:'transport'})).toBeVisible();
    await expect(page.locator('body')).toHaveJSProperty('scrollWidth',width);
    await page.screenshot({path:'test-results/tree-'+width+'.png',fullPage:true});
    await tree.getByRole('button',{name:'import',exact:true}).click();
    await tree.getByRole('button',{name:/บันทึกไว้/}).click();
    await expect(tree.getByText(/บันทึกแล้ว/)).toBeVisible();
    await tree.getByText(/กลับไปที่ลูกโลก/).click();
    await expect(globe).toBeFocused();
    await expect(globe.getByRole('button',{name:'import'})).toHaveAttribute('aria-pressed','true');
    await page.reload();
    await page.screenshot({path:'test-results/intro-'+width+'.png'});
  });
}

test('globe interpolates and retargets, tree and companion react', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1280,height:900});
  await page.goto((process.env.LOGIN_URL??'http://localhost:3000/')+'playground/roots');
  const tree=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
  const globe=page.getByRole('region',{name:'ลูกโลกคำศัพท์'});
  const pin=globe.getByRole('button',{name:'transport'});
  const search=page.getByRole('searchbox');
  await expect(tree.locator('[data-tree="3d"]')).toHaveCount(1);
  await expect(tree.locator('[data-renderer="3d"]')).toHaveCount(1);
  const x=()=>pin.evaluate(el=>el.getBoundingClientRect().x);
  const before=await x();
  await search.fill('transport');
  await search.press('Enter');
  await page.waitForTimeout(550);
  const middle=await x();
  await page.waitForTimeout(1750);
  const after=await x();
  expect(Math.abs(before-middle)).toBeGreaterThan(2);
  expect(Math.abs(after-middle)).toBeGreaterThan(2);
  await search.fill('portable');
  await search.press('Enter');
  await page.waitForTimeout(290);
  await search.fill('inspect');
  await search.press('Enter');
  await page.waitForTimeout(2250);
  const inspect=globe.getByRole('button',{name:'inspect'});
  const pos=await inspect.boundingBox(),frame=await globe.boundingBox();
  expect(Math.abs(pos!.x+pos!.width/2-frame!.x-frame!.width/2)).toBeLessThan(2);
  await inspect.click();
  await expect(tree.locator('canvas[data-clip="HappyJump"]')).toHaveCount(1);
  await page.waitForTimeout(850);
  await tree.screenshot({path:'test-results/garden.png'});
  await tree.getByRole('button',{name:'respect',exact:true}).click();
  await expect(tree.locator('canvas[data-clip="Encourage"]')).toHaveCount(1);
  await tree.getByRole('button',{name:/บันทึกไว้/}).click();
  await expect(tree.locator('canvas[data-clip="LevelUp"]')).toHaveCount(1);
});

test('search beyond pins, spelling, affixes, history and filters',async({page})=>{
  await page.goto((process.env.LOGIN_URL??'http://localhost:3000/')+'playground/roots');
  const globe=page.locator('[data-globe=true]');
  const input=page.getByRole('searchbox');
  const results=page.locator('#suggestions');
  const pins=globe.getByRole('button');
  await expect(pins).toHaveCount(12);
  await expect(globe.getByRole('button',{name:'playful'})).toHaveCount(0);
  await input.fill('playfl');
  await expect(results.getByText('playful')).toBeVisible();
  await input.press('Enter');
  await expect(globe.getByRole('button',{name:'playful'})).toHaveAttribute('aria-pressed','true');
  await expect(pins).toHaveCount(12);
  await input.fill('trans-');
  await expect(results.getByText('transport')).toBeVisible();
  await input.fill('-able');
  await expect(results.getByRole('button')).toHaveCount(2);
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(globe.getByRole('button',{name:'playable'})).toHaveAttribute('aria-pressed','true');
  await page.reload();
  await expect(page.getByRole('complementary').getByRole('button',{name:'playable',exact:true})).toBeVisible();
  await page.getByText('ล้างประวัติ').click();
  await page.getByLabel('กรองระดับ CEFR').selectOption('B1');
  await expect(results.getByRole('button')).toHaveCount(3);
  await page.getByLabel('กรองรากศัพท์').selectOption('spect');
  await expect(results.getByRole('button')).toHaveCount(2);
  await page.getByRole('button',{name:/สุ่มคำ/}).click();
  await expect(globe.locator('[aria-pressed=true]')).toHaveText(/inspect|respect/);
});

for(const width of [320,1280]){
  test('tree growth, branches and history '+width,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto((process.env.LOGIN_URL??'http://localhost:3000/')+'playground/roots');
    const garden=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
    const canvas=garden.locator('canvas[data-tree="3d"]');
    await expect(canvas).toHaveCount(1);
    await page.getByRole('searchbox').fill('replayed');
    await page.getByRole('searchbox').press('Enter');
    await page.getByRole('button',{name:/สำรวจต้นไม้/}).click();
    await expect(canvas).toHaveAttribute('data-growing','true');
    await expect(canvas).toHaveAttribute('data-growing','false');
    await expect(garden.locator('[data-part]')).toHaveText(['Prefixre','Rootplay','Suffixed']);
    await garden.screenshot({path:'test-results/branches-'+width+'.png'});
    await garden.getByText(/คำร่วมรากเพิ่มเติม/).click();
    await garden.getByRole('button',{name:'play',exact:true}).click();
    await expect(garden.locator('[data-part]')).toHaveText(['Rootplay']);
    await garden.getByText('← replayed').click();
    await expect(garden.locator('[data-part]')).toHaveCount(3);
    await garden.getByText('ดูต้นไม้งอกอีกครั้ง').click();
    await expect(canvas).toHaveAttribute('data-growing','true');
  });
}
