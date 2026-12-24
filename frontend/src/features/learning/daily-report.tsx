import {useState} from 'react';
import type {LessonSlug} from '@api/learning';
import {Button} from '@/components/ui';
import {dayLabel,type Library} from './unit-daily';
import {slugs,topics} from './unit-daily-bank';
import {useStudyPlan} from './study-plan';
import {TrailStats} from './trail-map';

export function DailyReport({day,library,start}:{
  day:number; library:Library; start:(slug:LessonSlug)=>void;
}){
  const [days,range]=useState(7);
  const plan=useStudyPlan();
  const goal=(plan?.plan?.minutes??5)/5;
  const rows=slugs.flatMap(slug=>(library[slug]?.rounds??[])
    .filter(r=>r.day<=day && r.best!==undefined)
    .map(r=>({...r,slug,skill:slug==='campus-calls'||slug==='short-talks'?'Listening':'Grammar'})));
  const today=rows.filter(r=>r.day===day);
  const recent=rows.filter(r=>day-r.day<30 && r.first!==undefined);
  const correct=(set:typeof rows)=>set.reduce((n,r)=>n+(r.first??0),0);
  const score=(set:typeof rows)=>Math.round(correct(set)*10/set.length);
  const skills=['Grammar','Listening'].map(skill=>({skill,set:recent.filter(r=>r.skill===skill)}));
  const weak=skills.filter(s=>s.set.length>=2 && correct(s.set)<10*s.set.length)
    .sort((a,b)=>score(a.set)-score(b.set))[0];
  const available=slugs.filter(s=>!today.some(r=>r.slug===s));
  const recommended=available.map(slug=>({slug,set:weak?.set.filter(r=>r.slug===slug)??[]}))
    .filter(t=>t.set.length&&score(t.set)<100).sort((a,b)=>score(a.set)-score(b.set))[0];
  const target=recommended?.slug??available.find(s=>library[s]?.rounds.some(r=>r.day===day))??available[0];
  const period=recent.filter(r=>day-r.day<days);
  return <>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">เป้าหมายวันนี้ · {Math.min(today.length,goal)}/{goal} ชุด {today.length>goal&&'· เพิ่มอีก '+(today.length-goal)+' ชุด'}</h2>
      <span>{dayLabel(day)} · เริ่มวันใหม่ 00:00 น. ไทย</span>
    </div>
    <progress aria-label="ชุดฝึกที่ทำครบวันนี้" className="h-3 w-full accent-rose-600" max={goal} value={Math.min(today.length,goal)}/>
    <p className="text-sm">{today.length>=goal?'ถึงเป้าแล้ว · ':''}ชุดละ 10 ข้อ · เป้า 1 ชุดต่อเวลาในแผน 5 นาที · ทำซ้ำไม่นับเพิ่ม</p>
    {target ? <div className="flex flex-wrap items-center justify-between gap-2">
      <b>{recommended?'Berry แนะนำให้ทวน '+weak.skill:'ฝึกวันนี้กับ Berry'}</b>
      <Button onClick={()=>start(target)}>ฝึก {topics[target]} →</Button>
    </div>:<b>ครบทุกชุดวันนี้แล้ว พรุ่งนี้มีโจทย์ชุดใหม่</b>}
    <h3 className="mt-2 font-bold">ความแม่นยำครั้งแรก · 30 วัน</h3>
    <div className="grid gap-2 sm:grid-cols-2">
      {skills.map(({skill,set})=><div key={skill} className="grid gap-1 rounded-2xl bg-white p-4">
        <b>{skill} · {set.length>=2?score(set)+'%':'ข้อมูลยังน้อย'}</b>
        <span className="text-sm">ถูก {correct(set)}/{set.length*10} ข้อ {set.length<2&&'· ต้องมี 20 ข้อ'}</span>
      </div>)}
    </div>
    <div className="rounded-2xl bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <b>แนวโน้มรายวัน</b>
        <div>{[7,30].map(n=><button key={n} aria-pressed={days===n} onClick={()=>range(n)}
          className="min-h-11 rounded-xl px-3 aria-pressed:bg-blush aria-pressed:text-berry-dark">{n} วัน</button>)}</div>
      </div>
      <p className="text-sm">{period.length?'ถูก '+correct(period)+' จาก '+period.length*10+' ข้อ':'ยังไม่มีผลครั้งแรกในช่วงนี้'}</p>
      <div className="mt-3 flex h-24 items-end gap-0.5 border-b border-line">
        {Array.from({length:days},(_,i)=>{
          const date=day-days+1+i;
          const set=period.filter(r=>r.day===date);
          const label=dayLabel(date)+' · '+(set.length?correct(set)+'/'+set.length*10+' ข้อ':'ไม่มีผล');
          return <span key={date} role="img" aria-label={label} title={label}
            className={'flex-1 rounded-t '+(set.length?'bg-berry':'bg-stone-200')}
            style={{height:set.length?Math.max(5,score(set))+'%':'3px'}}/>;
        })}
      </div>
      <div className="flex justify-between text-xs"><span>{dayLabel(day-days+1)}</span><span>วันนี้</span></div>
      <p className="mt-2 text-xs">สีเทา = ไม่มีผล · กราฟนับเฉพาะคะแนนครั้งแรกที่ทำแต่ละชุดจบ</p>
    </div>
    <b>สะสม {rows.length} ชุด · ฝึก {new Set(rows.map(r=>r.day)).size} วัน · ต่อเนื่อง {plan?.streak??0} วัน</b>
    <TrailStats/>
  </>;
}
