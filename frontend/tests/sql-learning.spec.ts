import {test, expect} from '@playwright/test';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {lesson} from '../src/features/learning/trail';

test.use({channel:'chrome'});
test('Chrome submits Unit 01 to the team SQL and reloads both units',async ({page,browser})=>{
  test.skip(process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://phase-one.supabase.test','Use the isolated build');
  test.setTimeout(90000);
  const db = new PGlite();
  const user = {id:'10000000-0000-4000-8000-000000000001',email:'sql@example.test'};
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth to authenticated,anon;
      insert into auth.users values ('${user.id}');`);
    for(const name of ['202612170001_learning','202612170002_campus_content','202612170004_unit01_expansion','202612190013_unit02_grammar_guide']){
      await db.exec(await readFile(resolve('database/supabase/migrations',name+'.sql'),'utf8'));
    }
    const sync=process.env.NEXT_PUBLIC_TRAIL_SYNC==='true';
    if(sync){
      await db.exec(await readFile('database/supabase/proposals/trail-v2.sql','utf8'));
      await db.exec(execFileSync(process.execPath,['backend/trail-bank.mjs'],{encoding:'utf8'}));
    }
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user.id]);
    await db.exec('set role authenticated');
    let unavailable=true;
    const connect=(device:typeof page)=>device.route('https://phase-one.supabase.test/**',async route=>{
      const req=route.request();
      const path=new URL(req.url()).pathname;
      if(path==='/auth/v1/token') return route.fulfill({json:{user,access_token:'local',refresh_token:'test',expires_in:3600,token_type:'bearer'}});
      if(path==='/auth/v1/user') return route.fulfill({json:user});
      expect(req.headers().authorization).toBe('Bearer local');
      if (unavailable && path.endsWith('/learning_overview')) return route.fulfill({status:503,json:{message:'offline'}});
      const body=req.postDataJSON() ?? {};
      const query = path==='/rest/v1/rpc/learning_overview' ? db.query('select public.learning_overview() as result')
        : path==='/rest/v1/rpc/trail_v2' ? db.query('select public.trail_v2($1,$2,$3) as result',[body.p_revision,body.p_action,body.p_value])
        : path==='/rest/v1/rpc/get_lesson' ? db.query('select public.get_lesson($1) as result',[body.p_lesson])
        : path==='/rest/v1/rpc/submit_lesson' ? db.query('select public.submit_lesson($1,$2,$3) as result',[body.p_lesson,body.p_request_key,JSON.stringify(body.p_answers)]) : null;
      if (!query) throw Error('Unexpected endpoint '+path);
      const row=(await query).rows[0] as {result:unknown};
      await route.fulfill({json:row.result});
    });
    await connect(page);
    await page.goto(process.env.LOGIN_URL!);
    await page.getByLabel('อีเมล').fill(user.email);
    await page.getByLabel('รหัสผ่าน').fill('local-test-only');
    const click=(name:string)=>page.getByRole('button',{name,exact:true}).click();
    await click('เข้าสู่ระบบ');
    await expect(page.getByRole('alert').filter({hasText:'โหลดข้อมูลไม่ได้'})).toBeVisible({timeout:20000});
    await expect(page.getByRole('region',{name:'เส้นทางฝึกภาษา'})).toBeVisible();
    unavailable=false;
    await click('ลองใหม่');
    await expect(page.getByRole('tab',{name:/UNIT 02.*0\/5/})).toBeVisible();
    await expect(page.getByText(/โหลดผลจากบัญชีแล้ว|ด่านฝึกและหัวใจเก็บแยก|^บทเรียน \d+\/\d+$/)).toHaveCount(0);
    if(sync){
      const first=page.getByRole('region',{name:'เส้นทางฝึกภาษา'});
      await expect(first).toContainText('ด่านในบัญชี');
      await first.getByLabel('ด่าน 1 เริ่ม',{exact:true}).click();
      const q=lesson('Exit Exam',0,true)[0];
      const dialog=page.getByRole('dialog');
      await dialog.getByText(q.options.find(a=>a!==q.answer)!,{exact:true}).click();
      await dialog.getByText('ตรวจคำตอบ').click();
      await expect(dialog).toContainText('4/5');
      await dialog.getByText('ข้อต่อไป').click();
      await expect(dialog).toContainText('ข้อ 2/10');
      await page.keyboard.press('Escape');
      const mobile=await browser.newPage({viewport:{width:360,height:780}});
      try {
        await connect(mobile);
        await mobile.goto(process.env.LOGIN_URL!);
        await mobile.getByLabel('อีเมล').fill(user.email);
        await mobile.getByLabel('รหัสผ่าน').fill('local-test-only');
        await mobile.getByRole('button',{name:'เข้าสู่ระบบ',exact:true}).click();
        await mobile.getByText('เล่นต่อ ด่าน 1').click();
        const popup=mobile.getByRole('dialog');
        await expect(popup).toContainText('ข้อ 2/10');
        await expect(popup).toContainText('4/5');
        const qs=lesson('Exit Exam',0,true);
        for(const i of [1,2,3,4,5,6,7,8,9,0]){
          await popup.getByRole('button',{name:qs[i].answer,exact:true}).click();
          await popup.getByText('ตรวจคำตอบ').click();
          await popup.getByText(i===9 || i===0?'สรุปผล':'ข้อต่อไป').click();
        }
        await expect(popup).toContainText('9/10 · +20 EXP');
      } finally {await mobile.close();}
      await page.reload();
      await expect(first).toContainText('แต้มเส้นทาง 20 EXP');
      await expect(first.getByLabel('ด่าน 2 เริ่ม')).toBeEnabled();
    }
    await click('เริ่มเรียน');
    for(const [i,n] of [1,2,0,1,2].entries()) await page.locator('input[name=q'+i+']').nth(n).check();
    await click('ส่งคำตอบ');
    await expect(page.getByText(/คะแนน 5\/5/)).toBeVisible();
    await click('กลับแผนที่บทเรียน');
    await page.reload();
    await expect(page.getByRole('tab',{name:/UNIT 01.*0\/4/})).toBeVisible();
    await page.getByRole('tab',{name:/UNIT 02/}).click();
    const daily=page.getByRole('region',{name:'ชุดฝึกประจำวัน'});
    await expect(daily.getByRole('region',{name:/แผนที่บทเรียน/}).getByRole('button')).toHaveCount(5);
    await daily.getByRole('button',{name:/Tenses in action/}).click();
    await expect(page.getByRole('dialog')).toContainText('Tenses in action');
    await page.keyboard.press('Escape');
    await expect(daily.getByRole('button',{name:/Tenses in action/})).toBeVisible();
  } finally {await db.close();}
});
