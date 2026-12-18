import type {Limb} from './tree-layout';
import {useEffect,useRef,useState} from 'react';
import css from './roots.module.css';

export function TreeScene({limbs,replay}:{limbs:Limb[];replay:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  const react=useRef<(data:Limb[])=>void>(()=>{});
  const latest=useRef(limbs);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const canvas=ref.current!;
    const controller=new AbortController();
    const {signal}=controller;
    let frame=0;
    async function load(){
      const [T,{grow},{GLTFLoader}]=await Promise.all([import('three'),import('./grow'),import('three/addons/loaders/GLTFLoader.js')]);
      if(signal.aborted)return;
      const {scene:tree}=await new GLTFLoader().loadAsync('/models/tree-base.glb');
      function dispose(){
        tree.traverse(o=>{
          if(o instanceof T.Mesh){
            o.geometry.dispose();
            for(const m of [o.material].flat())m.dispose();
          }
        });
      }
      if(signal.aborted){dispose();return;}
      signal.addEventListener('abort',dispose);
      const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
      const scene=new T.Scene();
      const key=new T.DirectionalLight(0xfff3d3,2.15);
      key.position.set(-4,6,4);
      scene.add(tree,key,new T.HemisphereLight(0xfffbf4,0xffc3ad,1.72));
      const camera=new T.OrthographicCamera(-3.37,3.37,2.633,-2.633,.1,30);
      camera.position.set(0,2.5,10);
      const reduced=matchMedia('(prefers-reduced-motion: reduce)');
      let growth=grow(tree,latest.current);
      let started=0;
      let visible=false;
      let yaw=0,target=0,pulse=0,previous=0;
      function paint(now:number){
        cancelAnimationFrame(frame);
        if(!visible)return;
        if(!started)started=now;
        const growing=growth.animate(reduced.matches?Infinity:now-started);
        canvas.dataset.growing=String(growing);
        const dt=Math.min(50,Math.max(0,now-previous));
        previous=now;
        yaw+= (target-yaw)*(1-Math.exp(-dt/85));
        const remaining=reduced.matches?0:Math.max(0,(pulse-now)/850);
        tree.rotation.y=yaw+.13*Math.sin(remaining*Math.PI*2)*remaining;
        renderer.render(scene,camera);
        if(growing||remaining>0||Math.abs(target-yaw)>.0005)frame=requestAnimationFrame(paint);
      }
      react.current=data=>{
        growth.dispose();
        growth=grow(tree,data);
        started=0;
        pulse=performance.now()+850;
        paint(performance.now());
      };
      const observer=new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        if(visible)paint(performance.now());
      });
      observer.observe(canvas);
      const resize=new ResizeObserver(()=>{
        const w=Math.min(1440,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
        renderer.setSize(w,Math.round(w*5/6.4),false);
        paint(performance.now());
        setReady(true);
      });
      resize.observe(canvas);
      let start=0;
      canvas.addEventListener('pointerdown',e=>{
        canvas.setPointerCapture(e.pointerId);start=e.clientX-target*canvas.clientWidth;
      },{signal});
      canvas.addEventListener('pointermove',e=>{
        if(!canvas.hasPointerCapture(e.pointerId))return;
        target=Math.max(-.65,Math.min(.65,(e.clientX-start)/canvas.clientWidth));
        if(reduced.matches)yaw=target;
        paint(performance.now());
      },{signal});
      const reset=()=>{target=0;if(reduced.matches)yaw=0;paint(performance.now());};
      canvas.addEventListener('lostpointercapture',reset,{signal});
      canvas.addEventListener('webglcontextlost',()=>{setReady(false);controller.abort();},{signal});
      signal.addEventListener('abort',()=>{
        react.current=()=>{};
        cancelAnimationFrame(frame);
        observer.disconnect();
        growth.dispose();
        resize.disconnect();
        renderer.dispose();
      });
    }
    load().catch(()=>controller.abort());
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{latest.current=limbs;react.current(limbs);},[limbs,replay]);
  return <>
    <canvas ref={ref} aria-hidden="true" className={css.scene} data-tree={ready?'3d':'image'}
      style={{backgroundImage:ready?'none':'url(/images/tree-base.png)'}}/>
    {!ready && <svg aria-hidden="true" className={css.fallback} viewBox="0 0 100 100" preserveAspectRatio="none">
      {limbs.map(({path,kind},i)=><path key={i} d={'M'+path[0]+' C'+path.slice(1).join(' ')}
        stroke={{Branch:'#a65b2a',Root:'#ffbb63',Prefix:'#d4adff',Suffix:'#97e5c6'}[kind]}
        strokeWidth="1.7" fill="none"/>)}
    </svg>}
  </>;
}