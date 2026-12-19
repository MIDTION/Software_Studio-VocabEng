import { Sphere } from './sphere';
import { useEffect, useRef, useState, type Dispatch, type SetStateAction, type PointerEvent } from 'react';
import styles from './universe.module.css';

type Change = Dispatch<SetStateAction<number>>;
type Point = { x:number; y:number };
type Part = {form:string;kind:'root'|'prefix'|'suffix'};
type Props = {
  words:string[]; parts:Part[][]; selected:number; select:(index:number)=>void;
  destination?: string; flat:boolean; openMap:()=>void; angle:number; tilt:number; zoom:number;
  rotate:Change; pitch:Change; scale:Change;
};
type Node = Point & {z:number; size:number; form:string; kind:Part['kind']|'word'; ids:number[]};
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max));
const colors={prefix:'#c4a1ff',root:'#ff7999',suffix:'#ffca68',word:'#96e3df'};

// Words share nodes for identical morphemes. Fan out their affixes along the same meridian.
function layout({words,parts,zoom}:Props,width:number,height:number) {
  const nodes:Node[]=[], links:[number,number,number][]=[];
  const shared=new Map<string,number>();
  const count=words.length;
  const unit=clamp(Math.min(width/560,height/470),.66,count>8?.93:1.14);
  function place(form:string,kind:Node['kind'],id:number,a:number,r:number) {
    const x=Math.cos(a)*r,y=Math.sin(a)*r;
    const horizontal=x,vertical=y,z=0,perspective=zoom;
    const size=Math.max(38,(kind==='word'?Math.max(78,form.length*7+21):kind==='root'?92:Math.max(57,form.length*5+20))*unit*clamp(perspective,.79,1.24));
    return nodes.push({form,kind,ids:[id],size,z,x:width*(.5+horizontal*perspective*.43),y:height*(.5+vertical*perspective*.43)})-1;
  }
  words.forEach((word,i)=>{
    const a=-Math.PI/2+i*Math.PI*2/count+.28;
    const wordId=place(word,'word',i,a,.56);
    const entries=parts[i]??[];
    entries.forEach(({form,kind},j)=>{
      const key=kind+form;
      let id=shared.get(key);
      if(id===undefined) {
        const root=kind==='root';
        const common=root && parts.every(row=>row.some(p=>p.kind==='root' && p.form===form));
        const members=parts.flatMap((row,k)=>row.some(p=>p.kind===kind && p.form===form)?[k]:[]);
        const mid=members.reduce((sum,k)=>sum+k,0)/members.length;
        const axis=root?a+(mid-i)*Math.PI*2/count:a+(j-(entries.length-1)/2)*.21;
        id=place(form,kind,i,axis,common ? 0 : root ? .26 : .97);
        shared.set(key,id);
      } else nodes[id].ids.push(i);
      links.push([wordId,id,i]);
    });
  });
  // Resolve projected label collisions in screen space, including at edge-on rotations.
  for(let step=0;step<32;step++){
    nodes.forEach((p,i)=>{
      for(let j=0;j<i;j++){
        const q=nodes[j],dx=p.x-q.x||.01,dy=p.y-q.y||.01;
        const dist=Math.hypot(dx,dy),overlap=(p.size+q.size)/2+5-dist;
        if(overlap<=0)continue;
        const shift=overlap*.52/dist;
        p.x+=dx*shift;p.y+=dy*shift;q.x-=dx*shift;q.y-=dy*shift;
      }
    });
    for(const p of nodes){
      const pad=p.size/2+3;
      p.x=clamp(p.x,pad,width-pad);p.y=clamp(p.y,pad,height-pad);
    }
  }
  return {nodes,links};
}

export function WordGlobe(props:Props) {
  const {flat,angle,tilt,zoom,rotate,pitch,scale,selected,select,openMap}=props;
  const box=useRef<HTMLDivElement>(null);
  const pointers=useRef(new Map<number,Point>());
  const [bounds,resize]=useState({width:600,height:470});
  const dragged=useRef(false);
  const [expanded,expand]=useState(false);
  useEffect(()=>{
    const el=box.current!;
    const observer=new ResizeObserver(([e])=>resize({width:e.contentRect.width,height:e.contentRect.height}));
    observer.observe(el);
    const wheel=(e:WheelEvent)=>{
      if(!e.deltaY)return;
      const next=clamp(zoom*Math.exp(-e.deltaY*.001),.68,1.52);
      if(next!==zoom){e.preventDefault();scale(next);}
    };
    el.addEventListener('wheel',wheel,{passive:false});
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false);};
    window.addEventListener('keydown',escape);
    return ()=>{observer.disconnect();el.removeEventListener('wheel',wheel);window.removeEventListener('keydown',escape);};
  },[zoom]);
  function move(e:PointerEvent<HTMLDivElement>){
    const points=pointers.current,prev=points.get(e.pointerId);
    if(!prev)return;
    const next={x:e.clientX,y:e.clientY};
    const other=[...points.values()].find(p=>p!==prev);
    if(!other && !dragged.current && Math.hypot(next.x-prev.x,next.y-prev.y)<5)return;
    dragged.current=true;
    if(other){
      const distance=(p:Point)=>Math.hypot(p.x-other.x,p.y-other.y);
      const ratio=distance(next)/Math.max(1,distance(prev));
      scale(current=>clamp(current*ratio,.68,1.52));
    }else if(!flat){
      const speed=2.4/(Math.min(bounds.width,bounds.height)*zoom);
      rotate(current=>current+(next.x-prev.x)*speed);
      pitch(current=>clamp(current+(next.y-prev.y)*speed,-Math.PI/2,Math.PI/2));
    }
    points.set(e.pointerId,next);
  }
  const release=(e:PointerEvent<HTMLDivElement>)=>pointers.current.delete(e.pointerId);
  const {nodes,links}=flat ? layout(props,bounds.width,bounds.height) : {nodes:[],links:[]};
  return <div className={expanded?styles.expanded:styles.field}>
    <div className={styles.bar}>
      <span>{flat?'เลือกคำเพื่อดูความหมาย':'ลากเพื่อหมุน · แตะคำเพื่อเปิด '+(props.destination ?? 'Mind Map')}</span>
      <button type="button" onClick={()=>expand(!expanded)} aria-pressed={expanded}>{expanded?'ย่อหน้าต่าง':'เต็มจอ'}</button>
    </div>
    <div ref={box} data-globe={!flat} data-dense={nodes.length>16} className={styles.space+' '+(flat?'touch-pan-y':'touch-none cursor-grab active:cursor-grabbing')}
      onPointerDown={e=>{
        if(!pointers.current.size)dragged.current=false;
        (e.target as Element).setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
      }}
      onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        {!flat && Array.from({length:105},(_,i)=>{
          const a=i*2.39996,b=i*1.74;
          // Keep SVG attributes stable across server and browser math implementations.
          return <circle key={i} cx={(50+48*Math.sin(a)).toFixed(4)+'%'} cy={(50+48*Math.cos(b)).toFixed(4)+'%'}
            r={i%9===0?1.6:.8} fill="#ffcee0" opacity={(.24+.18*Math.sin(a+b)).toFixed(4)}/>;
        })}
        {links.map(([from,to,id],i)=>{
          const a=nodes[from],b=nodes[to];
          return <line key={i} x1={a.x} x2={b.x} y1={a.y} y2={b.y} stroke={colors[b.kind]} strokeWidth={selected===id?2.6:1.4} opacity={selected===id?1:.55}/>;
        })}
      </svg>
      {!flat && <Sphere {...bounds} angle={angle} tilt={tilt} zoom={zoom} words={props.words}
        selected={selected} focus={(a,b)=>{rotate(a);pitch(b);}}
        pick={(i,keyboard)=>{if(keyboard || !dragged.current){select(i);openMap();expand(false);}}}/>}
      {nodes.map(({form,kind,x,y,z,size,ids},i)=>{
        const active=ids.includes(selected);
        return <button type="button" key={kind+form+i} aria-pressed={active} aria-label={kind==='word'?form:kind+' '+form}
          className={styles.node} data-kind={kind}
          style={{left:x,top:y,width:size,height:size,zIndex:active?25:Math.round(10+z*8),borderColor:colors[kind],
            color:colors[kind],fontSize:clamp(size/(form.length*.68+1.6),10,kind==='root'?21:15),opacity:active||flat?1:clamp(.88+.22*z,.69,1)}}
          onClick={e=>{
            if(e.detail && dragged.current)return;
            select(active?ids[(ids.indexOf(selected)+1)%ids.length]:ids[0]);
            if(!flat)openMap();
            expand(false);
          }}>{form}</button>;
      })}
    </div>
    <div className={styles.legend}>{!flat ? <span>หมุนลูกโลกเพื่อดูคำอีกด้าน · {props.words.length} คำ</span> : (['prefix','root','suffix','word'] as const).map(k=>
      <span key={k} style={{color:colors[k]}}>● {k[0].toUpperCase()+k.slice(1)}</span>)}</div>
  </div>;
}
