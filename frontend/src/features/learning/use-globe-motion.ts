import {useEffect, useRef, useState, type RefObject} from 'react';
import {position} from './sphere';

export function useGlobeMotion(surface:RefObject<HTMLElement|null>,autoSpin:boolean){
  const [angle,rotate]=useState(0);
  const [tilt,pitch]=useState(0);
  const [zoom,scale]=useState(1);
  const animation=useRef(0);
  const resumeAt=useRef(0);
  function stop(){
    cancelAnimationFrame(animation.current);
    resumeAt.current=performance.now()+4000;
  }
  useEffect(()=>()=>cancelAnimationFrame(animation.current),[]);
  useEffect(()=>{
    const el=surface.current;
    if(!el||!autoSpin)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const held=new Set<number>();
    let visible=false, frame=0, last=0;
    function tick(now:number){
      if(now<resumeAt.current)last=now;
      const elapsed=now-last;
      if(elapsed>=32){
        // One revolution every two minutes, independent of display refresh rate.
        rotate(value=>value+Math.min(elapsed,100)*Math.PI/60000);
        last=now;
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      if(!visible||document.hidden||reduced.matches||held.size)return;
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
    function down(e:PointerEvent){held.add(e.pointerId);sync();}
    function release(e:PointerEvent){
      if(!held.delete(e.pointerId))return;
      resumeAt.current=performance.now()+4000;
      sync();
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(el);
    el.addEventListener('pointerdown',down);
    window.addEventListener('pointerup',release);
    window.addEventListener('pointercancel',release);
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',sync);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener('pointerdown',down);
      window.removeEventListener('pointerup',release);
      window.removeEventListener('pointercancel',release);
      document.removeEventListener('visibilitychange',sync);
      reduced.removeEventListener('change',sync);
    };
  },[surface,autoSpin]);
  function center(slot:number,count:number){
    stop();
    const [x,y,z]=position(slot,count);
    const diff=-Math.atan2(x,z)-angle;
    const yaw=Math.atan2(Math.sin(diff),Math.cos(diff));
    const latitude=Math.asin(Math.max(-1,Math.min(1,y)));
    const distance=Math.hypot(yaw,latitude-tilt,zoom-1);
    const duration=1050+Math.min(1,distance/Math.PI)*1000;
    const start=performance.now();
    function tick(now:number){
      const t=Math.min(1,Math.max(0,(now-start)/duration));
      const progress=t*t*t*(10+t*(-15+6*t));
      rotate(angle+yaw*progress);
      pitch(tilt+(latitude-tilt)*progress);
      scale(zoom+(1-zoom)*progress);
      if(t<1)animation.current=requestAnimationFrame(tick);
    }
    if(distance<.001||matchMedia('(prefers-reduced-motion: reduce)').matches){
      rotate(angle+yaw);pitch(latitude);scale(1);
    }else animation.current=requestAnimationFrame(tick);
  }
  return {angle, rotate, tilt, pitch, zoom, scale, stop, center};
}
