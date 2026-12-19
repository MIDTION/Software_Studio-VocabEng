import {test,expect} from '@playwright/test';

test.use({channel:'chrome'});
for (const width of [320,1280]) {
  test('pronunciation and single card '+width,async({page})=>{
    await page.setViewportSize({width,height:850});
    await page.emulateMedia({reducedMotion:width===320?'reduce':'no-preference'});
    await page.addInitScript(()=>{
      const queue:SpeechSynthesisUtterance[]=[];
      Object.defineProperty(window,'speechSynthesis',{value:{
        speak(s:SpeechSynthesisUtterance){
          queue.push(s);
          document.body.dataset.spoken=s.text+' '+s.lang;
        },
        cancel(){document.body.dataset.cancelled=String(queue.length)},
      }});
      window.addEventListener('mockVoice',event=>{
        const [index,type]=(event as CustomEvent).detail;
        queue[index].dispatchEvent(new Event(type));
      });
    });
    const voice=(index:number,type:string)=>page.evaluate(detail=>{
      window.dispatchEvent(new CustomEvent('mockVoice',{detail}));
    },[index,type]);
    await page.goto(process.env.LOGIN_URL+'playground/roots');
    const tree=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
    const berry=tree.locator('[data-action]');
    const listen=tree.getByText('ฟังเสียง',{exact:false});
    await page.getByRole('searchbox').fill('replayed');
    await page.getByRole('searchbox').press('Enter');
    await page.getByRole('button',{name:/สำรวจต้นไม้/}).click();
    await expect(tree.getByText('บอกอดีตในประโยคนี้')).toBeVisible();
    await listen.press('Enter');
    await expect(page.locator('body')).toHaveAttribute('data-spoken','replayed en-US');
    await expect(berry).toHaveAttribute('data-action','Idle');
    await voice(0,'start');
    await expect(berry).toHaveAttribute('data-action','Listening');
    await tree.getByText(/หยุดเสียง/).click();
    await expect(berry).toHaveAttribute('data-action','Idle');
    await listen.click();
    await voice(1,'start');
    await voice(0,'end');
    await expect(berry).toHaveAttribute('data-action','Listening');
    await tree.getByRole('button',{name:'player',exact:true}).click();
    await expect(page.locator('body')).toHaveAttribute('data-cancelled','2');
    await listen.click();
    await voice(2,'start');
    await voice(2,'end');
    await expect(berry).toHaveAttribute('data-action','Idle');
    await listen.click();
    await voice(3,'error');
    await expect(tree.getByRole('alert')).toBeVisible();
    await tree.getByText(/บันทึกไว้/).click();
    const open=tree.getByText(/Flashcards/);
    await open.click();
    const card=page.getByRole('dialog');
    await expect(card.getByRole('heading')).toHaveText('player');
    await card.getByText(/นำออก/).click();
    await card.getByRole('button',{name:'พลิกบัตร'}).click();
    await expect(card.getByText('ผู้เล่น')).toBeVisible();
    expect(await card.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await card.getByText('จำได้แล้ว',{exact:true}).click();
    await expect(open).toBeFocused();
    await expect(tree.getByRole('heading',{name:'player'})).toBeVisible();
    await expect(tree.getByText(/บันทึกไว้/)).toBeVisible();
    await tree.getByText('← replayed').click();
    await listen.click();
    await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    await expect(page.locator('body')).toHaveAttribute('data-cancelled','5');
  });
}
