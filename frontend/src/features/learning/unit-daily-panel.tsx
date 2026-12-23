import {useContext, useEffect, useState} from 'react';
import type {LessonSlug} from '@api/learning';
import {Button, Modal} from '@/components/ui';
import {RoundScope} from './round';
import {Listen} from './listen';
import {useStudyPlan} from './study-plan';
import {blank, createRound, dayLabel, dayMs, storageKey, thaiDay, type Library, type Round} from './unit-daily';
import {dailyItem, slugs, topics, unitOf} from './unit-daily-bank';

export function UnitDaily({unit}: {unit?:number}) {
  const key=storageKey(useContext(RoundScope));
  const plan=useStudyPlan();
  const [day,setDay]=useState(0);
  const [library,setLibrary]=useState<Library>({});
  const [slug,choose]=useState<LessonSlug>(unit===2?'tenses-in-action':'present-simple');
  const [active,open]=useState<number>();
  const [warning,warn]=useState('');
  useEffect(()=>{
    let timer:number;
    function refresh(){
      const today=thaiDay();
      setDay(today);
      window.clearTimeout(timer);
      timer=window.setTimeout(refresh,(today+1)*dayMs-7*3600000-Date.now()+20);
    }
    function load(){
      try {
        const data=JSON.parse(localStorage.getItem(key)??'{}');
        if(!data || typeof data!=='object'||Array.isArray(data)) throw Error();
        for(const topic of slugs){
          const book=data[topic];
          if(!book) continue;
          if(!book.errors || !Array.isArray(book.rounds) || book.rounds.some((r:Round)=>
            !Number.isInteger(r.day)||!Array.isArray(r.ids)||r.ids.length!==10||
            r.ids.some(id=>!Number.isInteger(id)||id<0||id>99)||!Array.isArray(r.answers)||
            r.answers.length>10||!Array.isArray(r.review))) throw Error();
        }
        setLibrary(data);
      } catch {warn('อ่านประวัติไม่ได้ รอบนี้ฝึกได้แต่จะไม่บันทึกทับข้อมูลเดิม');}
    }
    function sync(e:StorageEvent){
      if(e.key===key){open(undefined); load();}
    }
    refresh(); load();
    window.addEventListener('focus',refresh);
    window.addEventListener('storage',sync);
    return ()=>{window.clearTimeout(timer);window.removeEventListener('focus',refresh);window.removeEventListener('storage',sync);};
  },[key]);
  if(!day) return null;
  const book=library[slug]??blank();
  const today=book.rounds.find(r=>r.day===day);
  const round=book.rounds.find(r=>r.day===active);
  const history=book.rounds.filter(r=>r.best!==undefined);
  const save=(r:Round, errors=book.errors)=>{
    const rounds=[r,...book.rounds.filter(item=>item.day!==r.day)].sort((a,b)=>b.day-a.day);
    const best=r.best===undefined?book.best:Math.max(book.best??0,r.best);
    const data={...library,[slug]:{rounds,errors,best}};
    setLibrary(data);
    if(!warning){
      try {localStorage.setItem(key,JSON.stringify(data));}
      catch {warn('บันทึกไม่ได้ คะแนนรอบนี้จะอยู่จนกว่าจะปิดหน้านี้');}
    }
  };
  function start(){
    const date=thaiDay();
    setDay(date);
    if(!book.rounds.some(r=>r.day===date)) save(createRound(book,date));
    open(date);
  }
  const index=round ? round.answers.length-Number(round.checked) : 0;
  const item=round && index<10 ? dailyItem(slug,round.ids[index]) : null;
  const choice=round?.answers[index];
  const count=round?.answers.reduce((n,a,i)=>n+Number(a===dailyItem(slug,round.ids[i]).answer),0)??0;
  const close=()=>open(undefined);
  return <section id="unit-daily" tabIndex={-1} aria-label="ชุดฝึกประจำวัน" className="col-span-full my-4 grid min-w-0 scroll-mt-32 gap-3 rounded-3xl bg-[#fff1dc] p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">ชุดฝึกประจำวัน</h2>
      <span className="text-sm">{dayLabel(day)} · เปลี่ยนชุด 00:00 น. เวลาไทย</span>
    </div>
    <p className="text-sm">10 ข้อต่อบท · ทวนข้อที่พลาดหลังเว้นอย่างน้อย 7 วัน · เก็บคะแนนในเครื่องแยกจากผล Unit</p>
    <div className="flex flex-wrap items-center gap-3">
      <select aria-label="เลือกบทฝึกรายวัน" value={slug} onChange={e=>choose(e.target.value as LessonSlug)}
        className="min-h-12 w-full min-w-0 rounded-xl bg-white px-3 font-bold sm:w-auto">
        {slugs.filter(s=>!unit||unitOf(s)===unit).map(s=><option key={s} value={s}>Unit 0{unitOf(s)} · {topics[s]}</option>)}
      </select>
      <Button onClick={start}>{today?.answers.length===10&&!today.checked?'ดูผลวันนี้':today?'ฝึกต่อวันนี้':'เริ่มชุดวันนี้'}</Button>
    </div>
    <p className="text-sm">วันนี้ {today?.best!==undefined?today.best+'/10 คะแนน':(today?.answers.length??0)+'/10 ข้อ'} · สูงสุด {book.best===undefined?'ยังไม่มีผล':book.best+'/10 คะแนน'}</p>
    {history.length>0 && <details><summary className="min-h-11 cursor-pointer py-2 font-bold">ประวัติคะแนนรายวัน</summary>
      <ul className="max-h-48 overflow-auto">{history.map(r=><li className="py-1" key={r.day}>{dayLabel(r.day)} · {r.best}/10</li>)}</ul>
    </details>}
    {warning && <p role="alert">{warning}</p>}
    {round && <Modal open title={topics[slug]} onClose={close}>
      <div className="grid gap-3">
        <small>ชุด {dayLabel(round.day)} {round.day!==day && '· ชุดใหม่พร้อมแล้วหลังปิดรอบนี้'}</small>
        {warning && <p role="alert">{warning}</p>}
        {item ? <>
          <p className="font-bold text-berry-dark">ข้อ {index+1}/10 {round.review.includes(item.id)&&'· ทวนข้อที่เคยผิด'}</p>
          <progress aria-label="ข้อที่ตรวจแล้ว" className="h-2 w-full accent-rose-600" max={10} value={round.answers.length}/>
          <h3 lang="en" className="text-lg font-bold">{item.prompt}</h3>
          {item.audio && <Listen key={item.id} word={item.audio}/>}
          {item.options.map(value=><button key={value} disabled={round.checked} lang="en"
            className={'min-h-12 rounded-xl border-2 p-3 text-left '+(round.checked&&item.answer===value?'border-emerald-600 bg-emerald-50':choice===value?'border-berry bg-blush':'border-line enabled:hover:bg-blush')}
            onClick={()=>{
              const answers=[...round.answers,value];
              const correct=value===item.answer;
              const errors={...book.errors};
              if(correct) delete errors[item.id]; else errors[item.id]=round.day;
              const updated={...round,answers,checked:true};
              if(answers.length===10){
                updated.best=Math.max(round.best??0,count+Number(correct));
                plan?.finish('unitDaily');
              }
              save(updated,errors);
            }}>{value}</button>)}
          {round.checked && <>
            <div role="status"><b>{choice===item.answer?'ถูกต้อง':'เฉลย · '+item.answer}</b><p>{item.reason}</p>{item.audio&&<p lang="en">{item.audio}</p>}</div>
            <Button onClick={()=>save({...round,checked:false})}>{index===9?'ดูคะแนน':'ข้อต่อไป'}</Button>
          </>}
        </> : <>
          <p role="status" className="text-xl font-bold">รอบนี้ {count}/10 · ดีที่สุดของวัน {round.best}/10</p>
          {round.ids.map((id,i)=>{
            const q=dailyItem(slug,id);
            return q.answer===round.answers[i]?null:<div key={id} className="rounded-xl bg-paper p-3">
              <b>{i+1}. {q.prompt}</b><p>ตอบ {round.answers[i]} · เฉลย {q.answer}</p><p>{q.reason}</p>
            </div>;
          })}
          <Button onClick={close}>จบชุดฝึก</Button>
          <Button variant="secondary" onClick={()=>save({...round,answers:[],checked:false})}>ลองชุดเดิมอีกครั้ง</Button>
        </>}
      </div>
    </Modal>}
  </section>;
}
