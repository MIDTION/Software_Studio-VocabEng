'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import {TreeScene} from './tree-scene';
import {usePronunciation} from './use-pronunciation';
import {Berry} from '@/features/learning/berry';
import type {Pose} from '@/features/learning/berry-scene';
import {WordGlobe} from '@/features/learning/word-globe';
import {useGlobeMotion} from '@/features/learning/use-globe-motion';
import {position} from '@/features/learning/sphere';
import css from './roots.module.css';

import {type Entry, lookup} from './search';
import {treeLayout,perPage} from './tree-layout';

function reveal(el:HTMLElement|null) {
  el?.focus({preventScroll:true});
  el?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}

const historyKey='vocabeng:root-history:v1';

type Props={
  entries:Entry[];
  demo?:boolean;
  ready:boolean;
  failed:boolean;
  isSaved:(entry:Entry)=>boolean;
  save:(entry:Entry,keep:boolean)=>Promise<boolean>;
  card:(entry:Entry,close:()=>void)=>React.ReactNode;
};

export function RootExplorer({entries,demo=false,ready,failed,isSaved,save,card}:Props){
  const families=useMemo(()=>Array.from(new Map(entries.flatMap(e=>e.roots.map(m=>[m.slug,m] as const))).values()),[entries]);
  const availableLevels=useMemo(()=>[...new Set(entries.map(row=>row.level).filter(Boolean))],[entries]);
  const Wrapper=demo?'main':'div';
  const failure=demo?'บันทึกในเครื่องไม่ได้':'บันทึกคำไม่ได้ กรุณาลองอีกครั้ง';
  const familyIds=useMemo(()=>{
    const counts=new Map<string,number>();
    for(const entry of entries){
      for(const slug of new Set(entry.roots.map(root=>root.slug))){
        counts.set(slug,(counts.get(slug)??0)+1);
      }
    }
    return entries.flatMap((entry,id)=>entry.roots.some(root=>counts.get(root.slug)!>1)?[id]:[]);
  },[entries]);
  const [familyOnly,showFamilies]=useState(false);
  const [selected,select]=useState(()=>demo?0:
    familyIds.find(id=>entries[id].word==='perspective')??
    familyIds.find(id=>entries[id].parts.length>=3)??familyIds[0]??0);
  const [query,search]=useState('');
  const [filter,setFilter]=useState('');
  const familyOptions=useMemo(()=>families.map(f=><option key={f.slug} value={f.slug}>{f.form}</option>),[families]);
  const top=useRef<HTMLElement>(null), tree=useRef<HTMLElement>(null);

  const current=entries[selected];
  const audio=usePronunciation(current.word);
  const dialog=useRef<HTMLDialogElement>(null);
  const [practice,setPractice]=useState(false);
  const [page,setPage]=useState(0);
  const [trail,setTrail]=useState<number[]>([]);
  const [replay,growAgain]=useState(0);
  const related=useMemo(()=>entries.filter(e=>e!==current&&e.roots.some(r=>current.roots.some(m=>m.slug===r.slug))),[entries,current]);
  const pageCount=Math.ceil(related.length/perPage);
  const activePage=Math.min(page,Math.max(0,pageCount-1));
  const branches=related.slice(activePage*perPage,(activePage+1)*perPage);
  const limbs=useMemo(()=>treeLayout(branches.length,current.parts),[branches.length,current,activePage]);
  const saved=isSaved(current);
  const [pins,setPins]=useState(()=>Array.from(new Set([
    selected,...(demo?[]:familyIds.slice(0,12)),...entries.slice(0,12).map((_,i)=>i),
  ])).slice(0,12));
  const [flat,setFlat]=useState(false);
  const [paused,setPaused]=useState(false);
  const {angle,rotate,tilt,pitch,zoom,scale,stop,center}=useGlobeMotion(top,!flat&&!practice&&!paused);
  const mapEntries=[current,...branches];
  const [level,setLevel]=useState('');
  const [recent,setRecent]=useState<string[]>([]);
  const [cursor,highlight]=useState(0);
  const [limit,show]=useState(8);
  const list=useRef<HTMLDivElement>(null);
  const {ids,suggested}=useMemo(()=>{
    if(!familyOnly)return lookup(entries,query,filter,level);
    const result=lookup(familyIds.map(id=>entries[id]),query,filter,level);
    return {...result,ids:result.ids.map(i=>familyIds[i])};
  },[entries,query,filter,level,familyOnly,familyIds]);
  useEffect(()=>{
    if(!demo)return;
    try{
      const stored=JSON.parse(localStorage.getItem(historyKey)??'[]');
      if(Array.isArray(stored))setRecent(stored.filter(w=>entries.some(e=>e.word===w)).slice(0,4));
    }catch{/* History is optional. */}
  },[demo,entries]);
  function resetResults(){
    highlight(0);show(8);
    if(list.current)list.current.scrollTop=0;
  }
  function remember(words:string[]){
    setRecent(words);
    if(!demo)return;
    try{localStorage.setItem(historyKey,JSON.stringify(words));}catch{/* Keep this session usable. */}
  }
  const [reaction,react]=useState<{pose:Pose;id:number}>({pose:'Idle',id:0});
  const [searchCount,signalSearch]=useState(0);
  function respond(pose:Pose){react(old=>({pose,id:old.id+1}));}
  const activeSlug=useRef(current.slug);
  useEffect(()=>{activeSlug.current=current.slug},[current.slug]);
  async function toggleSaved(){
    audio.stop();
    if(await save(current,!saved) && activeSlug.current===current.slug)respond(saved?'Idle':'LevelUp');
  }
  function locate(index:number){
    stop();
    select(index);
    let slot=pins.indexOf(index);
    if(slot<0){
      // Replace the pin facing away from the viewer; all other positions stay fixed.
      let depth=Infinity;
      pins.forEach((_,i)=>{
        const [x,y,z]=position(i,pins.length);
        const d=(z*Math.cos(angle)-x*Math.sin(angle))*Math.cos(tilt)+y*Math.sin(tilt);
        if(d<depth){slot=i;depth=d;}
      });
      setPins(pins.map((id,i)=>i===slot?index:id));
    }
    if(!flat)center(slot,pins.length);
  }
  function choose(index:number){
    const word=entries[index].word;
    remember([word,...recent.filter(w=>w!==word)].slice(0,4));
    setPage(0);setTrail([]);signalSearch(n=>n+1);locate(index);
    if(matchMedia('(max-width: 850px)').matches)reveal(top.current);
  }
  function openTree(){stop();setPage(0);setTrail([]);growAgain(n=>n+1);respond('HappyJump');reveal(tree.current);}
  return <Wrapper className={css.page}>
    {demo && <header className={css.header}>
      <a href="/#unit01" className={css.brand}><img src="/images/berry-face.svg" width="40" height="40" alt=""/>VocabEng</a>
      <a href="/#unit01">← กลับแผนที่เรียน</a>
    </header>}
    <div className={css.title}>
      <h1>Root Word Universe</h1>
      <span>{demo?'ข้อมูลตัวอย่าง':'คลังของบัญชี'} · {entries.length} คำ · {families.length} รากศัพท์</span>
    </div>
    <div className={css.pair}>
      <section className={css.globe} ref={top} onPointerDownCapture={stop} onWheelCapture={stop} onKeyDownCapture={stop} tabIndex={-1} aria-label={flat?'แผนผังคำศัพท์':'ลูกโลกคำศัพท์'}>
        <div className={css.modes} role="group" aria-label="มุมมองคำศัพท์">
          <button aria-pressed={!flat} onClick={()=>{setFlat(false);center(pins.indexOf(selected),pins.length)}}>3D Globe</button>
          <button aria-pressed={flat} onClick={()=>setFlat(true)}>Mind Map</button>
        </div>
        <WordGlobe words={flat?mapEntries.map(e=>e.word):pins.map(id=>entries[id].word)}
          parts={flat?mapEntries.map(e=>e.parts):[]} flat={flat} selected={flat?0:pins.indexOf(selected)}
          select={i=>flat?choose(entries.indexOf(mapEntries[i])):select(pins[i])}
          openMap={openTree} destination="ต้นไม้คำศัพท์" angle={angle} rotate={rotate} zoom={zoom} scale={scale} tilt={tilt} pitch={pitch}/>
        <div className={css.controls}>
          {flat?<><button onClick={openTree}>ดูต้นไม้ของ {current.word}</button>
            {pageCount>1&&<button onClick={()=>setPage((activePage+1)%pageCount)}>ชุดถัดไป · {activePage+1}/{pageCount}</button>}
          </>:<>
          <button aria-label="ย่อ" onClick={()=>scale(Math.max(.68,zoom-.15))}>−</button>
          <button onClick={()=>locate(selected)}>จัดคำไว้กลางโลก</button>
          <button aria-label="ขยาย" onClick={()=>scale(Math.min(1.52,zoom+.15))}>+</button>
          <button className={css.spin} onClick={()=>setPaused(!paused)}>{paused?'หมุนต่อ':'หยุดหมุน'}</button>
          </>}
        </div>
      </section>
      <aside className={css.card}>
        <form onSubmit={e=>{e.preventDefault();if(ids.length)choose(ids[cursor]);}}>
          <div className={css.row}>
            <label htmlFor="lookup">ค้นหาคำศัพท์</label>
            <button type="button" disabled={!ids.length} onClick={()=>{
              const pool=ids.filter(i=>i!==selected);
              choose(pool.length?pool[Math.floor(Math.random()*pool.length)]:ids[0]);
            }}>⤨ สุ่มคำ</button>
          </div>
          <div className={css.input}>
            <input id="lookup" type="search" autoComplete="off" placeholder="ลอง trans- หรือ -able" value={query}
              aria-controls="suggestions" onChange={e=>{search(e.target.value);resetResults();}}
              onKeyDown={e=>{
                if(e.nativeEvent.isComposing)return;
                if(e.key==='Escape'){search('');resetResults();}
                if(!ids.length || !['ArrowUp','ArrowDown'].includes(e.key))return;
                e.preventDefault();
                const next=Math.max(0,Math.min(ids.length-1,cursor+(e.key==='ArrowDown'?1:-1)));
                highlight(next);show(Math.max(limit,next+1));
                requestAnimationFrame(()=>list.current?.children[next]?.scrollIntoView({block:'nearest'}));
              }}/>
            <button disabled={!ids.length}>ค้นหา</button>
          </div>
        </form>
        <div className={css.filters}>
          <select aria-label="กรองรากศัพท์" value={filter} onChange={e=>{setFilter(e.target.value);resetResults();}}>
            <option value="">ทุกรากศัพท์</option>
            {familyOptions}
          </select>
          <select aria-label="กรองระดับ CEFR" value={level} onChange={e=>{setLevel(e.target.value);resetResults();}}>
            <option value="">ทุกระดับ</option>
            {availableLevels.map(l=><option key={l}>{l}</option>)}
          </select>
        </div>
        {!demo && familyIds.length>0 && <label className={css.count}>
          <input type="checkbox" checked={familyOnly} onChange={e=>{showFamilies(e.target.checked);resetResults();}}/> เฉพาะคำที่มีคำร่วมราก ({familyIds.length})
        </label>}
        {!query && !filter && !level && !familyOnly && recent.length>0 && <div className={css.history}>
          <div className={css.row}>ล่าสุด<button onClick={()=>remember([])}>ล้างประวัติ</button></div>
          {recent.map(w=><button key={w} onClick={()=>choose(entries.findIndex(e=>e.word===w))}>{w}</button>)}
        </div>}
        <div className={css.count} aria-live="polite">{suggested?'หมายถึงคำนี้หรือเปล่า':(query.trim()?'คำแนะนำ · ':'')+ids.length+' คำ'}{level?' · เฉพาะคำที่มีข้อมูล CEFR':''}</div>
        <div ref={list} id="suggestions" className={css.list} aria-label="ผลการค้นหา">
          {!ids.length && <p role="status">ไม่พบคำ ลองเปลี่ยนรากศัพท์หรือค้นหา “ขนส่ง”</p>}
          {ids.slice(0,limit).map((index,i)=>{
            const row=entries[index];
            return <button key={row.slug} aria-pressed={current===row} data-cursor={!!query&&cursor===i} onClick={()=>choose(index)}>
              <strong>{row.word.trim()}</strong>
            </button>;
          })}
          {limit<ids.length && <button onClick={()=>show(limit+8)}>ดูเพิ่มเติม</button>}
        </div>
        <div className={css.hint}>
          <div className={css.guide}><Berry look={3} action={searchCount?"Encourage":"Idle"} replay={searchCount}/></div>
          <div aria-live="polite"><b>{current.word}</b><p>{current.definition}{current.roots.length>0 && ' · ราก '+current.roots.map(m=>m.form).join(', ')}</p></div>
        </div>
        <button className={css.primary} onClick={openTree}>สำรวจต้นไม้คำศัพท์ ↓</button>
      </aside>
    </div>

    <section ref={tree} tabIndex={-1} className={css.tree} aria-label="ต้นไม้คำศัพท์">
      <div className={css.title}><h2>ต้นไม้คำศัพท์</h2><button onClick={()=>reveal(top.current)}>↑ กลับไปที่{flat?' Mind Map':'ลูกโลก'}</button></div>
      <div className={css.pair}>
        <div className={css.treeColumn}>
        <div className={css.garden}>
          <TreeScene limbs={limbs} replay={replay}/>
          {branches.map((row,i)=>{
            const [left,top]=limbs[i].path[3];
            return <button key={row.slug} style={{left:left+'%',top:top+'%'}} onClick={()=>{
              setTrail(old=>[...old,selected]);setPage(0);
              locate(entries.indexOf(row));respond('Encourage');
            }}>{row.word}</button>;
          })}
          <strong className={css.trunk}>{current.word}</strong>
          {current.parts.map((part,i)=>{
            const {kind,path}=limbs[branches.length+i];
            return <span key={i} className={css.part} data-part={kind} style={{
              left:path[3][0]+'%',maxWidth:(96/current.parts.length)+'%',
            }}>
              <small>{kind}</small>{part.form}
            </span>;
          })}
          <div className={css.explorer}><Berry look={3} action={audio.state==='playing'?'Listening':reaction.pose} replay={reaction.id}/></div>
        </div>
        <div className={css.treeTools}>
          {!related.length && familyIds.length>0 && <button onClick={()=>{
            setTrail(old=>[...old,selected]);setPage(0);locate(familyIds[0]);
          }}>ดูต้นไม้ที่มีคำร่วมราก · {entries[familyIds[0]].word}</button>}
          {trail.length>0 && <button onClick={()=>{
            locate(trail[trail.length-1]);setTrail(trail.slice(0,-1));setPage(0);respond('Encourage');
          }}>← {entries[trail[trail.length-1]].word}</button>}
          <button onClick={()=>{growAgain(n=>n+1);respond('HappyJump');}}>ดูต้นไม้งอกอีกครั้ง</button>
          {pageCount>1 && <button onClick={()=>setPage((activePage+1)%pageCount)}>
            คำร่วมรากเพิ่มเติม · {activePage+1}/{pageCount}
          </button>}
        </div>
        </div>
        <div className={css.card} aria-live="polite">
          <span className={css.family}>{current.roots.length?'Word family · '+current.roots.map(m=>m.form).join(', '):'ยังไม่มีข้อมูลรากศัพท์'}</span>
          <div className={css.wordRow}>
            <h3 lang="en">{current.word}</h3>
            <button onClick={()=>{respond('Idle');audio.toggle();}}>
              {audio.state==='pending'||audio.state==='playing'?'■ หยุดเสียง':'▶ ฟังเสียง'}
            </button>
          </div>
          {audio.state==='error' && <p role="alert">เล่นเสียงไม่ได้ ลองอีกครั้งหรือตรวจว่าเครื่องมีเสียงอ่านภาษาอังกฤษ</p>}
          <small>{[current.category,current.level].filter(Boolean).join(' · ')}</small>
          <p>{current.definition}</p>
          <div className={css.parts}>{current.parts.map(m=>m.form).join(' + ')||'ยังไม่มีข้อมูลส่วนคำ'}</div>
          <dl className={css.glosses}>{current.parts.map((part,i)=>
            <div key={i}><dt>{part.form}</dt><dd>{part.meaning || 'ยังไม่มีคำอธิบาย'}</dd></div>
          )}</dl>
          <blockquote>{current.example}</blockquote>
          <p className={css.tip}>{related.length?'เลือกคำบนกิ่งไม้เพื่อดูคำอื่นในครอบครัวเดียวกัน':'ยังไม่มีคำร่วมรากในคลัง'}</p>
          <button disabled={!ready} className={css.primary} aria-pressed={saved}
            onClick={toggleSaved}>
            {saved?'★ บันทึกแล้ว · นำออก':'☆ บันทึกไว้ทบทวน'}
          </button>
          <button disabled={!ready} className={css.secondary} onClick={()=>{
            audio.stop();setPractice(true);dialog.current?.showModal();
          }}>ฝึกบัตรคำ · Flashcards</button>
          {failed && <p role="alert">{failure}</p>}
        </div>
      </div>
    </section>
    <dialog ref={dialog} aria-label="ฝึกบัตรคำ" className={css.practice} onClose={()=>setPractice(false)}>
      <div className={css.row}>
        <button disabled={!ready} aria-pressed={saved} onClick={toggleSaved}>{saved?'★ นำออก':'☆ บันทึกคำ'}</button>
        <button onClick={()=>dialog.current?.close()}>กลับไปที่ต้นไม้</button>
      </div>
      {practice && card(current,()=>dialog.current?.close())}
      {failed && <p role="alert">{failure}</p>}
    </dialog>
  </Wrapper>;
}
