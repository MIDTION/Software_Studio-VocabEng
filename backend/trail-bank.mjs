// Generate a reviewable data script from the exact options used in the browser.
// Node 22.15+ with TypeScript stripping and synchronous module hooks.
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.endsWith('/learning/trail.ts') && ['./exam-vocabulary','./trail-stories','./trail-reading'].includes(specifier))
      return next(specifier+'.ts',context);
    return next(specifier,context);
  }
});
const {lesson} = await import('../frontend/src/features/learning/trail.ts');
hook.deregister();
const rows=[];
const quote = value => "'" + value.replaceAll("'","''") + "'";
for(const goal of ['Exit Exam','TOEIC']) for(let stage=0; stage<20; stage++){
  const items=lesson(goal,stage,true);
  const hard=lesson(goal,stage,false);
  if(items.length!==10) throw Error('Missing items');
  items.forEach(({options,answer},i)=>{
    if(!options.includes(answer) || new Set(options).size!==options.length ||
        JSON.stringify(options)!==JSON.stringify(hard[i].options) || answer!==hard[i].answer)
      throw Error('Inconsistent question '+goal+' '+stage+' '+i);
    rows.push('('+[quote(goal),stage,i,quote(JSON.stringify(options)),quote(answer)].join(',')+')');
  });
}
const seed='insert into learning_private.trail_bank_v2(goal,stage,position,options,answer) values\n'+rows.join(',\n')+';\n';
if(process.argv[2]==='--bundle'){
  const sql=readFileSync(new URL('../database/supabase/proposals/trail-v2.sql',import.meta.url),'utf8');
  if(!/commit;\s*$/.test(sql) || rows.length!==400) throw Error('Incomplete trail package');
  writeFileSync(process.argv[3],sql.replace(/commit;\s*$/,()=>seed+'commit;\n'),{flag:'wx'});
} else process.stdout.write(seed);
