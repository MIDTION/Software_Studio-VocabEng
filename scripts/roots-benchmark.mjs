import {chromium} from '@playwright/test';
import {cpSync,mkdtempSync,appendFileSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {cpus} from 'node:os';
import assert from 'node:assert/strict';
import {startPreview} from '../frontend/tests/start-preview.mjs';

const wordAt=i=>'sample'+String(i).padStart(5,'0');
const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
const browser=await chromium.launch({channel:'chrome'});
const layout=process.argv.includes('--layout');
console.log(cpus()[0].model,browser.version());
try {
  for(const size of layout?[21]:[21,3000,10000]){
    // Copy only app inputs. No credentials, dev server or existing build output.
    const dir=mkdtempSync('roots-bench-');
    try {
      for(const name of ['src','public','tsconfig.json','next.config.mjs','postcss.config.mjs'])
        cpSync('frontend/'+name,dir+'/'+name,{recursive:true});
      if(layout){
        const {fixture}=await import('./roots-layout.mjs');
        appendFileSync(dir+'/src/features/learning/demo-families.ts',
          '\nfamilies.push('+JSON.stringify(fixture)+');\n');
      }else if(size>21){
        const words=Array.from({length:size-21},(_,n)=>{
          const word=wordAt(n+21);
          return [word,'คำทดลอง '+word,'Try '+word+'.','play + ful'];
        });
        appendFileSync(dir+'/src/features/learning/demo-families.ts',
          '\nfamilies[2].words.push(...'+JSON.stringify(words)+');\n');
      }
      execFileSync(process.execPath,['node_modules/next/dist/bin/next','build',dir],{stdio:'inherit'});
      const stop=await startPreview(dir);
      try{
        if(layout){
          const {checkLayout}=await import('./roots-layout.mjs');
          for(const width of [320,375,768,851,1280])await checkLayout(browser,width);
        }else for(const width of [1280,320])console.log(JSON.stringify(await measure(size,width)));
      }finally{await stop()}
    }finally{
      if(/^roots-bench-[a-z0-9]{6}$/i.test(dir))rmSync(dir,{recursive:true,force:true,maxRetries:3});
    }
  }
}finally{await browser.close()}

async function measure(size,width){
  const page=await browser.newPage({viewport:{width,height:850}});
  page.setDefaultTimeout(10000);
  const url=process.env.LOGIN_URL+'playground/roots';
  const heap=async()=>Math.round((await session.send('Runtime.getHeapUsage')).usedSize/1048576);
  const session=await page.context().newCDPSession(page);
  const collect=()=>session.send('HeapProfiler.collectGarbage');
  const pins=page.locator('[data-globe=true] button[aria-pressed]');
  async function visit(){
    await page.goto(url);
    await page.getByText(new RegExp('· '+size+' คำ')).waitFor();
    await page.locator('[data-tree="3d"]').waitFor({state:'attached'});
    assert.equal(await pins.count(),12);
  }
  try {
    await visit();
    const load=await page.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0];
      const js=performance.getEntriesByType('resource').filter(r=>r.name.includes('.js'));
      return {loadMs:Math.round(nav.loadEventEnd),jsKiB:Math.round(js.reduce((n,r)=>n+r.encodedBodySize,0)/1024)};
    });
    await collect();
    const initial=await heap();
    const terms=['portable',size===21?'retrospect':wordAt(size/2),size===21?'overplay':wordAt(size-1),'replayed','zzzzzz'];
    const times=await page.evaluate(async terms=>{
      const input=document.querySelector('#lookup');
      const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
      const results=document.querySelector('#suggestions');
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      const samples=terms.map(()=>[]);
      for(let round=0;round<5;round++)for(const [i,term] of terms.entries()){
        await frame();
        const start=performance.now();
        set.call(input,term);
        input.dispatchEvent(new Event('input',{bubbles:true}));
        while(term==='zzzzzz'?!results.querySelector('[role=status]'):results.querySelector('strong')?.textContent!==term){
          if(performance.now()-start>3000)throw Error('Missing result '+term);
          await frame();
        }
        samples[i].push(Math.round(performance.now()-start));
      }
      return samples;
    },terms);
    for(const term of [terms[2],'replayed']){
      await page.locator('#lookup').fill(term);
      await page.locator('#lookup').press('Enter');
      await page.locator('h3').getByText(term,{exact:true}).waitFor();
      assert.equal(await pins.count(),12);
      assert.equal(await pins.filter({hasText:term}).count(),1);
    }
    await page.waitForTimeout(2200);
    const box=await page.locator('[data-globe=true]').boundingBox();
    const x=box.x+box.width*.25,y=box.y+box.height*.45;
    await page.mouse.move(x,y);
    await page.mouse.down();
    const fps=page.evaluate(()=>new Promise(resolve=>{
      let n=0;
      requestAnimationFrame(start=>{
        function tick(now){
          n++;
          if(now-start>=1500)resolve(Math.round(1000*n/(now-start)));
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }));
    await page.mouse.move(x+box.width*.45,y+35,{steps:100});
    await page.mouse.up();
    const dragFPS=await fps;
    const tree=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
    for(const name of ['player','replay','playful']){
      await tree.getByRole('button',{name,exact:true}).click();
      assert.equal(await page.locator('h3').textContent(),name);
    }
    await collect();
    const after=await heap();
    await page.goto('about:blank');
    await collect();
    const away=await heap();
    await visit();
    await collect();
    return {size,width,...load,searchMs:times.map(median),dragFPS,heapMiB:[initial,after,away,await heap()]};
  }finally{await page.close()}
}
