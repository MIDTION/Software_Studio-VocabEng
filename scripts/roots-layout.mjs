import assert from 'node:assert/strict';

// Layout stress data only. Never bundled into the learner's demo.
const parts=['inter + nation + al + ization','inter + nation + al + ization + s',
  'de + nation + al + ization','re + nation + al + ization',
  'multi + nation + al + ism','trans + nation + al + ism'];
export const fixture={root:'nation',meaning:'ชาติ',words:parts.map(form=>[
  form.split(' + ').join(''),'คำทดสอบการจัดวาง','Layout test',form,
])};

export async function checkLayout(browser,width){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(7000);
  const globe=page.locator('[data-globe=true]');
  const tree=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
  const canvas=tree.locator('[data-tree="3d"]');
  const input=page.getByRole('searchbox');
  const session=await page.context().newCDPSession(page);
  async function pinch(){
    await globe.scrollIntoViewIfNeeded();
    const box=await globe.boundingBox();
    const radius=()=>globe.locator('circle[r][fill^="url"]').evaluate(el=>el.r.baseVal.value);
    const r=await radius();
    const send=(type,d)=>session.send('Input.dispatchTouchEvent',{type,
      touchPoints:d?[-1,1].map((side,id)=>({id,x:box.x+box.width/2+side*d,y:box.y+box.height/2})):[]});
    await send('touchStart',40);
    for(const d of [48,56,64,72])await send('touchMove',d);
    const large=await radius();
    for(const d of [60,48,36,24])await send('touchMove',d);
    await send('touchEnd',0);
    const small=await radius();
    assert(large>r*1.2 && small<r*.9,JSON.stringify({large,r,small}));
  }
  async function labels(count){
    assert.equal(await tree.locator('[data-part]').count(),count);
    const issues=await canvas.evaluate(el=>{
      const box=el.getBoundingClientRect();
      const labels=[...el.parentElement.querySelectorAll('button,strong,[data-part]')];
      const errors=[];
      for(const [i,label] of labels.entries()){
        const a=label.getBoundingClientRect();
        if(a.left<box.left-1||a.right>box.right+1||a.bottom>box.bottom+1||a.top<box.top-1)
          errors.push('clipped '+label.textContent);
        for(const other of labels.slice(i+1)){
          const b=other.getBoundingClientRect();
          if(a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top)
            errors.push(label.textContent+' overlaps '+other.textContent);
        }
      }
      if(document.body.scrollWidth>innerWidth)errors.push('page overflow');
      return errors;
    });
    assert.deepEqual(issues,[]);
  }
  try{
    await page.goto(process.env.LOGIN_URL+'playground/roots');
    await canvas.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const [first,second]=fixture.words.map(row=>row[0]);
    await input.fill(first);
    await input.press('Enter');
    const pin=globe.getByRole('button',{name:first,exact:true});
    await pin.waitFor();
    assert(await pin.evaluate(el=>el.scrollWidth<=el.clientWidth));
    await pinch();
    await page.getByText('จัดคำไว้กลางโลก').click();
    await pin.tap();
    await tree.getByText('ยังไม่มีคำอธิบาย',{exact:true}).first().waitFor();
    await labels(4);
    await canvas.scrollIntoViewIfNeeded();
    const box=await canvas.boundingBox();
    await page.mouse.move(box.x+box.width*.32,box.y+box.height*.58);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*.75,box.y+box.height*.58,{steps:8});
    await labels(4);
    await page.mouse.up();
    await tree.getByRole('button',{name:second,exact:true}).tap();
    await labels(5);
    await tree.getByText('← '+first).tap();
    await labels(4);
    console.log(width,'OK: pinch, rotation, 4/5 parts, branch and back');
  }finally{await page.close()}
}
