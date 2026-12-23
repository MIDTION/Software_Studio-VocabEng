import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {decks} from '../src/features/learning/exam-vocabulary';

test.use({channel:'chrome'});
test('every flashcard ships audible mono PCM',()=>{
  const words=Object.values(decks).flat().map(([word])=>word);
  expect(new Set(words).size).toBe(100);
  for(const word of words){
    const bytes=readFileSync('frontend/public/pronunciation/'+word+'.wav');
    expect(bytes.toString('ascii',0,4)).toBe('RIFF');
    expect(bytes.readUInt32LE(40)).toBe(bytes.length-44);
    expect(bytes.readUInt32LE(24)).toBe(22050);
    expect(bytes.readUInt16LE(22)).toBe(1);
    let energy=0;
    for(let i=44;i<bytes.length;i+=2) energy+=bytes.readInt16LE(i)**2;
    expect(Math.sqrt(energy/((bytes.length-44)/2)),word).toBeGreaterThan(100);
  }
});
for(const [name,width] of [['TOEIC',320],['Exit Exam',1280]] as const){
  test('play and replay '+name+' without browser speech',async({page})=>{
    await page.setViewportSize({width,height:820});
    await page.addInitScript(()=>Object.defineProperty(window,'speechSynthesis',{value:undefined}));
    await page.goto(process.env.LOGIN_URL+'#unit01');
    await page.getByRole('button',{name:'ฝึกฝน',exact:true}).click();
    await page.getByRole('button',{name:'Flashcards คำศัพท์'}).click();
    const d=page.getByRole('dialog');
    await d.getByRole('button',{name:new RegExp(name)}).click();
    const audio=d.locator('audio');
    const listen=d.getByRole('button',{name:'ฟังเสียงอ่าน'});
    for(const i of [0,0,1]){
      await expect(audio).toHaveAttribute('src','/pronunciation/'+decks[name][i][0]+'.wav');
      await listen.click();
      await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThan(0.05);
      if(i===0 && await d.getByRole('button',{name:'พลิกบัตร'}).count()){
        await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.ended)).toBe(true);
        await d.getByRole('button',{name:'พลิกบัตร'}).click();
      }else if(i===0){
        await d.getByRole('button',{name:'จำได้แล้ว'}).click();
      }
    }
    await expect(d.getByText(/เล่นเสียงไม่ได้/)).toHaveCount(0);
  });
}
