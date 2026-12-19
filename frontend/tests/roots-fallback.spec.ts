import {test,expect} from '@playwright/test';

test.use({channel:'chrome',launchOptions:{args:['--disable-webgl']},reducedMotion:'reduce'});
test('root tree stays interactive without WebGL',async({page})=>{
  await page.setViewportSize({width:320,height:850});
  const errors:Error[]=[];
  page.on('pageerror',error=>errors.push(error));
  await page.goto(process.env.LOGIN_URL+'playground/roots');
  expect(await page.evaluate(()=>document.createElement('canvas').getContext('webgl2'))).toBeNull();
  await page.getByRole('searchbox').fill('playfulness');
  await page.getByRole('searchbox').press('Enter');
  await page.getByRole('button',{name:/สำรวจต้นไม้/}).click();
  const tree=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
  const paths=tree.locator('canvas[data-tree=image] + svg path');
  await expect(paths).toHaveCount(8);
  await tree.getByRole('button',{name:'player',exact:true}).click();
  await expect(paths).toHaveCount(7);
  await expect(tree.getByRole('heading',{name:'player'})).toBeVisible();
  expect(errors).toEqual([]);
});
