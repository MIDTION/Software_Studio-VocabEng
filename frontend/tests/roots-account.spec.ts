import {expect,test} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

test.use({channel:'chrome',reducedMotion:'reduce'});
test('authenticated learning: uploaded words reach V2 through local PostgreSQL RPCs',async({page})=>{
  test.skip(process.env.NEXT_PUBLIC_SUPABASE_URL!=='https://phase-one.supabase.test');
  test.setTimeout(90000);
  const db=new PGlite();
  const ids=['10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002'];
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
    for(const id of ids)await db.query('insert into auth.users(id) values ($1)',[id]);
    for(const migration of ['001_learning','002_campus_content','004_unit01_expansion','006_vocab_root_universe']){
      await db.exec(await readFile('database/supabase/migrations/202612170'+migration+'.sql','utf8'));
    }
    let user={id:ids[0],email:'one@example.test'};
    let failLoad=false,failSave=false;
    await page.route('https://phase-one.supabase.test/**',async route=>{
      const req=route.request();
      const name=new URL(req.url()).pathname.split('/').pop();
      const send=(json:unknown)=>route.fulfill({json});
      if(name==='token'){
        const email=req.postDataJSON().email;
        user={email,id:ids[email==='one@example.test'?0:1]};
        return send({user,access_token:user.id,refresh_token:'test',expires_in:3600,token_type:'bearer'});
      }
      if(name==='user')return send(user);
      if(name==='logout')return route.fulfill({status:204});
      if(name==='get_learner_hub')return send({displayName:'Learner',equippedItem:'starter-red',coins:0,items:[],quests:[]});
      if(!['learning_overview','get_root_universe','save_vocab_card'].includes(name??''))return route.abort();
      if((name==='get_root_universe'&&failLoad)||(name==='save_vocab_card'&&failSave))
        return route.fulfill({status:500,json:{message:'test error'}});
      const id=req.headers().authorization?.replace(/^Bearer /,'');
      if(!id||!ids.includes(id))return route.fulfill({status:401});
      const result=await db.transaction(async tx=>{
        await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[id]);
        await tx.exec('set local role authenticated');
        const args=req.postDataJSON()??{};
        const sql=name==='learning_overview'?'select public.learning_overview() as data':
          name==='get_root_universe'?'select public.get_root_universe($1,$2) as data':
          'select public.save_vocab_card($1,$2,$3) as data';
        const values=name==='learning_overview'?[]:name==='get_root_universe'?[args.p_cefr,args.p_query]:
          [args.p_word_slug,args.p_saved,args.p_mastered];
        return (await tx.query<{data:unknown}>(sql,values)).rows[0].data;
      });
      return send(result);
    });
    const click=(name:string)=>page.getByRole('button',{name,exact:true}).click();
    async function login(email:string){
      await page.getByLabel('อีเมล').fill(email);
      await page.getByLabel('รหัสผ่าน').fill('test-local-only');
      await click('เข้าสู่ระบบ');
      await click('รากศัพท์');
      await expect(page.getByRole('button',{name:'Root Word Universe V2'})).toHaveAttribute('aria-pressed','true');
    }
    const input=page.getByRole('searchbox');
    const tree=page.getByRole('region',{name:'ต้นไม้คำศัพท์'});
    async function choose(word:string){
      await input.fill(word);
      await input.press('Enter');
      await expect(tree.locator('h3')).toHaveText(word);
    }
    await page.goto(process.env.LOGIN_URL!);
    await login('one@example.test');
    await expect(page.getByText(/คลังของบัญชี · 10 คำ/)).toBeVisible();
    await input.fill('biography');
    await expect(page.getByText(/ไม่พบคำ ลอง/)).toBeVisible();
    // Simulate a content editor importing rows after the app is already open.
    await db.exec(`insert into learning_private.vocab_words values
      ('life-story','biography','C2','noun','ชีวประวัติ','She wrote a biography.'),
      ('life-science','biology','B2','noun','ชีววิทยา','I study biology.'),
      ('no-root','orchard','B2','noun','สวนผลไม้','We visited an orchard.');
      insert into learning_private.morphemes(slug,kind,form,meaning) values
      ('life','root','bio','ชีวิต'),('writing','root','graph','เขียน'),('ending','suffix','-y','คำนาม');
      insert into learning_private.vocab_morphemes values
      ('life-story','ending',3),('life-story','life',1),('life-story','writing',2),('life-science','life',1);`);
    failLoad=true;
    await click('โหลดคลังใหม่');
    await expect(page.getByText(/โหลดข้อมูลไม่ได้/)).toBeVisible();
    failLoad=false;
    await click('ลองใหม่');
    await expect(page.getByText(/คลังของบัญชี · 13 คำ/)).toBeVisible();
    await choose('orchard');
    await expect(tree.getByText('ยังไม่มีข้อมูลรากศัพท์')).toBeVisible();
    await page.getByLabel('กรองระดับ CEFR').selectOption('C2');
    await input.fill('ชีวประวัติ');
    await input.press('Enter');
    await click('สำรวจต้นไม้คำศัพท์ ↓');
    await expect(tree.locator('h3')).toHaveText('biography');
    await expect(tree.locator('[data-part]')).toHaveText(['Rootbio','Rootgraph','Suffix-y']);
    await tree.getByRole('button',{name:'biology',exact:true}).click();
    await click('← biography');
    failSave=true;
    await click('☆ บันทึกไว้ทบทวน');
    await expect(tree.getByRole('alert')).toBeVisible();
    failSave=false;
    await click('☆ บันทึกไว้ทบทวน');
    await expect(tree.getByText(/บันทึกแล้ว/)).toBeVisible();
    await click('ฝึกบัตรคำ · Flashcards');
    await click('พลิกบัตร');
    await expect(page.getByRole('dialog').getByText('ชีวประวัติ')).toBeVisible();
    await click('จำได้แล้ว');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect((await db.query('select word_slug,mastered,learner from learning_private.saved_vocab')).rows)
      .toEqual([{word_slug:'life-story',mastered:true,learner:ids[0]}]);
    await click('ออกจากระบบ');
    await login('two@example.test');
    await choose('biography');
    await expect(tree.getByText(/บันทึกไว้ทบทวน/)).toBeVisible();
    await click('ออกจากระบบ');
    await login('one@example.test');
    await choose('biography');
    await expect(tree.getByText(/บันทึกแล้ว/)).toBeVisible();
    await click('★ บันทึกแล้ว · นำออก');
    await expect(tree.getByText(/บันทึกไว้ทบทวน/)).toBeVisible();
    expect((await db.query('select * from learning_private.saved_vocab')).rows).toHaveLength(0);
    // Exercise a bulk upload through the same production RPC and browser view.
    await db.exec(`insert into learning_private.vocab_words
      select 'bulk-'||i,'zsample'||i,'C2','noun','คำทดสอบ '||i,'Sample sentence.'
      from generate_series(1,2987) i;
      insert into learning_private.vocab_morphemes
      select 'bulk-'||i,'life',1 from generate_series(1,2987) i;`);
    await click('โหลดคลังใหม่');
    await expect(page.getByText(/คลังของบัญชี · 3000 คำ/)).toBeVisible({timeout:20000});
    await choose('zsample2987');
    await expect(page.locator('[data-globe=true] button[aria-pressed]')).toHaveCount(12);
    await expect(tree.locator('[data-part]')).toHaveText(['Rootbio']);
    await expect(tree.getByText(/คำร่วมรากเพิ่มเติม/)).toBeVisible();
    await click('3D Globe');
    await page.emulateMedia({reducedMotion:'no-preference'});
    const globe=page.locator('[data-globe=true]');
    const pin=globe.locator('button[aria-pressed=true]');
    const centered=async(word:string)=>{
      await expect(pin).toHaveText(word);
      await expect.poll(()=>pin.evaluate(el=>{
        const box=el.parentElement!.getBoundingClientRect(), p=el.getBoundingClientRect();
        return Math.hypot(p.x+p.width/2-box.x-box.width/2,p.y+p.height/2-box.y-box.height/2);
      })).toBeLessThan(2);
    };
    await input.fill('zsample2987');
    await page.locator('#suggestions').getByText('zsample2987',{exact:true}).click();
    await centered('zsample2987');
    await expect(globe.locator('button[aria-pressed]')).toHaveCount(12);
    await input.fill('zsample2986');
    await input.press('Enter');
    await centered('zsample2986');
    await globe.scrollIntoViewIfNeeded();
    const box=(await globe.boundingBox())!;
    const x=box.x+box.width/2, y=box.y+box.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+100,y+55,{steps:8});
    await page.mouse.up();
    await expect.poll(async()=>Math.abs((await pin.boundingBox())!.y+((await pin.boundingBox())!.height/2)-y)).toBeGreaterThan(5);
    await click('Mind Map');
    const map=page.locator('[data-globe=false]');
    await expect(map.getByRole('button',{name:'zsample2986',exact:true})).toHaveAttribute('aria-pressed','true');
    await expect(input).toHaveValue('zsample2986');
    const neighbor=map.locator('button[aria-pressed=false]').first();
    const nextWord=await neighbor.getAttribute('aria-label');
    await neighbor.click();
    await expect(tree.locator('h3')).toHaveText(nextWord!);
    await click('3D Globe');
    await centered(nextWord!);
    // Restore the original seed in this in-memory DB. The mock biology slug differs from the team's.
    await db.exec(`delete from learning_private.vocab_morphemes where word_slug in ('life-story','life-science') or word_slug like 'bulk-%';
      delete from learning_private.vocab_words where slug in ('life-story','life-science','no-root') or slug like 'bulk-%';
      delete from learning_private.morphemes where slug in ('life','writing','ending');`);
    await db.exec(await readFile('database/supabase/migrations/202612190010_vocab_3000.sql','utf8'));
    await click('โหลดคลังใหม่');
    await expect(page.getByText(/คลังของบัญชี · 3010 คำ/)).toBeVisible({timeout:20000});
    await expect(tree.locator('h3')).toHaveText('perspective',{timeout:20000});
    await expect(tree.locator('[data-part]')).toHaveCount(3);
    await expect(tree.getByRole('button',{name:'inspect',exact:true})).toBeVisible();
    await page.emulateMedia({reducedMotion:'reduce'});
    await click('สำรวจต้นไม้คำศัพท์ ↓');
    await expect(tree).toBeFocused();
    await expect.poll(()=>tree.evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThan(68);
    await expect(tree.locator('canvas[data-tree="3d"]')).toHaveAttribute('data-growing','false');
    await tree.screenshot({path:'test-results/account-tree.png'});
    await choose('about');
    await expect(tree.getByText('ยังไม่มีข้อมูลรากศัพท์')).toBeVisible();
    await page.getByLabel(/เฉพาะคำที่มีคำร่วมราก/).check();
    await expect(page.locator('#suggestions strong').getByText('about',{exact:true})).toHaveCount(0);
    expect(errors).toEqual([]);
  }finally{await db.close()}
});
