import {useId} from 'react';
import styles from './universe.module.css';

const rad=Math.PI/180;
function unit(lon:number,lat:number) {
  const r=Math.cos(lat);
  return [r*Math.sin(lon),Math.sin(lat),r*Math.cos(lon)];
}

// A lightweight, stylised land mask for the dotted globe, in degrees.
const land=[
  [-168,66,-147,71,-127,69,-110,73,-87,72,-65,60,-54,50,-78,41,-81,25,-89,30,-97,25,-83,10,-92,15,-112,24,-125,48,-136,57,-161,56],
  [-82,10,-65,12,-50,2,-35,-7,-43,-23,-57,-36,-68,-55,-75,-43,-70,-22,-81,-6],
  [-73,78,-40,84,-17,76,-43,60,-58,66],
  [-17,15,-8,35,12,37,34,30,43,12,51,11,42,-1,34,-23,19,-35,12,-17,9,3,-6,5],
  [-10,36,-9,44,5,48,-4,55,12,56,6,62,24,71,40,65,67,72,108,75,143,70,177,66,161,55,141,58,133,44,120,39,122,26,106,17,105,3,95,17,87,22,78,7,67,24,54,27,47,12,37,31,24,42,20,37,12,44,4,41],
  [112,-22,131,-12,139,-17,145,-11,154,-27,147,-39,131,-32,115,-35],
  [95,5,128,2,141,-8,112,-8],[129,32,145,46,141,35],[-9,51,0,58,2,52],[47,-13,51,-16,45,-26],
];
function contains(poly:number[],x:number,y:number){
  let inside=false;
  for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
    if((poly[i+1]>y)!==(poly[j+1]>y) &&
      x<(poly[j]-poly[i])*(y-poly[i+1])/(poly[j+1]-poly[i+1])+poly[i]) inside=!inside;
  }
  return inside;
}
const dots:number[][]=[];
for(let y=-56;y<=82;y+=3.1){
  for(let x=-178;x<180;x+=3.1/Math.cos(y*rad)){
    if(land.some(poly=>contains(poly,x,y)))dots.push(unit((x-26)*rad,y*rad));
  }
}
export function position(i:number,count:number){
  // Golden-angle distribution, with the first word facing the viewer.
  const [x,y,z]=unit(i*2.39996323,Math.asin(1-(2*i+1)/count));
  const top=1-1/count,side=Math.sqrt(1-top*top);
  return [x,y*side-z*top,y*top+z*side];
}

type Props={width:number;height:number;angle:number;tilt:number;zoom:number;words:string[];
  selected:number;pick:(index:number,keyboard:boolean)=>void;focus:(angle:number,tilt:number)=>void};
export function Sphere({width,height,angle,tilt,zoom,words,selected,pick,focus}:Props){
  const id=useId();
  const radius=Math.min(width*.415,height*.427)*zoom;
  const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  function project([x,y,z]:number[]){
    const depth=z*ca-x*sa;
    return {x:width/2+radius*(x*ca+z*sa),y:height/2-radius*(y*ct-depth*st),z:depth*ct+y*st};
  }
  function trace(meridian:boolean,n:number){
    let path='',pen=false;
    for(let i=-90;i<=90;i+=3){
      const p=project(meridian?unit(n*rad,i*rad):unit(i*2*rad,n*rad));
      if(p.z<0){pen=false;continue;}
      path+=(pen?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1);
      pen=true;
    }
    return path;
  }
  const points=words.map((_,i)=>project(position(i,words.length)));
  const landPath=dots.map(dot=>{
    const p=project(dot);
    return p.z>.03?'M'+p.x.toFixed(1)+' '+p.y.toFixed(1)+'h.01':'';
  }).join('');
  return <>
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
      <defs>
        <radialGradient id={id} cx="35%" cy="25%" r="78%">
          <stop stopColor="#ac4775"/><stop offset=".52" stopColor="#722b59"/>
          <stop offset=".88" stopColor="#391735"/><stop offset="1" stopColor="#913359"/>
        </radialGradient>
      </defs>
      <circle cx="50%" cy="50%" r={radius} fill={'url(#'+id+')'} stroke="#ffa4bd" strokeWidth="1.5" style={{filter:'drop-shadow(0 0 14px #fb568b66)'}}/>
      <g fill="none" stroke="#ffc6df" strokeOpacity=".23" strokeWidth=".8">
        {Array.from({length:18},(_,i)=><path key={i} d={trace(true,i*20)}/>)}
        {Array.from({length:9},(_,i)=><path key={i} d={trace(false,i*20-80)}/>)}
      </g>
      <path d={landPath} strokeLinecap="round" stroke="#ffc0c9" opacity=".68" strokeWidth={Math.max(2,radius*.026)}/>
      {points.map((p,i)=>p.z>0 && <circle key={i} cx={p.x} cy={p.y} r={4} fill="#ffd375"/>)}
    </svg>
    {points.map(({x,y,z},i)=>{
      const size=Math.min(width*.41,Math.max(64,words[i].length*8+22));
      return <button key={words[i]+i} type="button" aria-pressed={selected===i}
        className={styles.pin}
        style={{left:Math.max(size/2,Math.min(width-size/2,x)),top:y,width:size,
          opacity:Math.max(0,Math.min(1,z*4)),pointerEvents:z>.1?'auto':'none',
          transform:'translate(-50%,-50%) scale('+(.75+.25*z)+')',zIndex:Math.round(10+z*10)}}
        onFocus={e=>{
          if(z<.35 && e.currentTarget.matches(':focus-visible')){
            const [a,b,c]=position(i,words.length);
            focus(-Math.atan2(a,c),Math.asin(b));
          }
        }}
        onClick={e=>pick(i,e.detail===0)}>{words[i]}</button>;
    })}
  </>;
}
