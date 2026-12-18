import { useRef, type PointerEvent } from 'react';

type Point = { x:number; y:number };
type Props = {
  words: string[];
  selected: number;
  select: (index:number) => void;
  label: string;
  flat: boolean;
  angle: number;
  tilt: number;
  zoom: number;
  rotate: (value:number) => void;
  pitch: (value:number) => void;
  scale: (value:number) => void;
};

// Fibonacci sphere, followed by yaw, pitch and perspective projection.
function coordinates(i:number, count:number) {
  return { longitude:i*2.39996323, latitude:Math.asin(1-(2*i+1)/count) };
}

export function WordGlobe({words, selected, select, label, flat, angle, tilt, zoom, rotate, pitch, scale}:Props) {
  const pointers = useRef(new Map<number,Point>());
  function project(i:number, count:number) {
    const {longitude,latitude} = coordinates(i,count);
    const yaw = longitude+angle;
    const x = Math.cos(latitude)*Math.sin(yaw);
    const y = Math.sin(latitude);
    const depth = Math.cos(latitude)*Math.cos(yaw);
    const z = depth*Math.cos(tilt)+y*Math.sin(tilt);
    const radius = 33*zoom/(1-z*.21);
    return {x:50+x*radius,y:50-(y*Math.cos(tilt)-depth*Math.sin(tilt))*radius,z};
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    const points = pointers.current;
    const prev = points.get(e.pointerId);
    if (!prev) return;
    const next = {x:e.clientX,y:e.clientY};
    const other = [...points.values()].find(p=>p!==prev);
    if (other) {
      const distance = (p:Point)=>Math.hypot(p.x-other.x,p.y-other.y);
      scale(Math.min(1.12,Math.max(.85,zoom*distance(next)/Math.max(1,distance(prev)))));
    } else {
      rotate(angle+(next.x-prev.x)*.012);
      pitch(Math.max(-Math.PI/2,Math.min(Math.PI/2,tilt+(next.y-prev.y)*.012)));
    }
    points.set(e.pointerId,next);
  }
  function release(e:PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId);
  }
  return <div className={'relative mx-auto my-3 aspect-square w-full max-w-[440px] select-none '+
    (flat?'touch-pan-y':'touch-none cursor-grab active:cursor-grabbing')}
    onPointerDown={e=>{
      if (flat || e.target instanceof HTMLButtonElement) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    }}
    onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    {!flat && <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full">
      <defs><radialGradient id="berry-orb" cx="34%" cy="26%" r="78%">
        <stop stopColor="#a04467"/><stop offset="1" stopColor="#401b39"/>
      </radialGradient></defs>
      <circle cx="50" cy="50" r={34*zoom} fill="url(#berry-orb)" stroke="#ee96b5" strokeWidth=".25"/>
      {Array.from({length:180},(_,i)=>{
        const {x,y,z} = project(i,180);
        return <circle key={i} cx={x} cy={y} r={.46+z*.23} opacity={.55+z*.43} fill="#ffcada"/>;
      })}
    </svg>}
    {words.map((word,i)=>{
      const a=2*Math.PI*i/words.length;
      const {x,y,z}=flat ? {x:50+Math.cos(a)*31*zoom,y:50+Math.sin(a)*31*zoom,z:0} : project(i,words.length);
      const active=i===selected;
      return <div key={i}>
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          <line x1="50%" y1="50%" x2={x+'%'} y2={y+'%'} stroke="#ffc8d8" opacity={active?1:.35}/>
        </svg>
        <button type="button" aria-pressed={active}
          onClick={()=>{
            select(i);
            if (!flat) {
              const {longitude,latitude}=coordinates(i,words.length);
              rotate(-longitude);
              pitch(latitude);
            }
          }}
          style={{left:Math.max(19,Math.min(81,x))+'%',top:y+'%',zIndex:active?30:Math.round(12+z*10),
            transform:'translate(-50%,-50%) scale('+(flat?1:.86+z*.17)+')'}}
          className="absolute w-max min-h-10 max-w-[40%] rounded-xl bg-white px-2 text-xs font-bold wrap-anywhere text-ink focus-visible:!z-40 aria-pressed:bg-blush aria-pressed:ring-2 aria-pressed:ring-berry sm:px-3 sm:text-sm">
          {word}
        </button>
      </div>;
    })}
    <b className={'pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-xl bg-berry px-3 py-1.5 text-sm sm:text-base '+(flat?'top-1/2 -translate-y-1/2':'top-0')}>
      {label}
    </b>
  </div>;
}
