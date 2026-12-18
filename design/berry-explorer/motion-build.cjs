const fs=require('fs'),base='../../node_modules/three/',read=p=>fs.readFileSync(base+p,'utf8')
const mod=p=>'data:text/javascript;base64,'+Buffer.from(read(p).replaceAll("'./three.core.js'","'core'").replaceAll("'../utils/BufferGeometryUtils.js'","'utils'")).toString('base64')
const imports={core:mod('build/three.core.js'),three:mod('build/three.module.js'),utils:mod('examples/jsm/utils/BufferGeometryUtils.js'),loader:mod('examples/jsm/loaders/GLTFLoader.js')}
fs.writeFileSync('Motion.html',`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Berry · Fantasy Explorer</title>
<style>body{background:#fff3df;color:#712c23;text-align:center;font:16px system-ui;margin:0}canvas{display:block;margin:auto;touch-action:none;cursor:grab}button{background:#792e25;color:white;border:0;border-radius:24px;padding:10px 20px;font:inherit}h2{margin:12px auto 0}</style>
<h2>Berry · Fantasy Explorer</h2><div><select id="pose" aria-label="ท่าทาง" style="font:inherit;padding:5px;border-radius:10px;color:#722b1b"></select></div><canvas></canvas><button id=play>หยุด</button> <button id=front>ด้านหน้า</button> <button id=gear>ถอดชุด</button><p>ลากเพื่อหมุนดูรอบตัว</p>
<!-- ${read('LICENSE')} -->
<script type=importmap>${JSON.stringify({imports})}</script>
<script type=module>
import * as T from 'three';import {GLTFLoader} from 'loader';
const canvas=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas,antialias:true,alpha:true}),s=new T.Scene(),c=new T.OrthographicCamera(-.38,.38,.38,-.38,.01,10)
function resize(){const d=Math.min(innerWidth,innerHeight*.66);r.setSize(d,d)}
r.setPixelRatio(Math.min(2,devicePixelRatio));resize();onresize=resize;c.position.set(0,.33,2)
const light=new T.DirectionalLight(0xfff3dc,2.3);light.position.set(-3,5,5);s.add(light,new T.HemisphereLight(0xffffff,0xffdbcb,1.7))
const data=Uint8Array.from(atob('${fs.readFileSync('BerryMotion.glb').toString('base64')}'),v=>v.charCodeAt(0))
const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer,'')
s.add(scene);const mixer=new T.AnimationMixer(scene);
const pose=document.querySelector('#pose')
const labels=['พัก','อ่านแผนที่','ตั้งใจฟัง','กระโดดดีใจ','ให้กำลังใจ','โค้งขอบคุณ','เลเวลอัป','เหงา']
animations.forEach((a,i)=>pose.add(new Option(labels[i]+' · '+a.name,i)))
function choose(i){
 mixer.stopAllAction();mixer.setTime(0);mixer.clipAction(animations[i]).reset().play()
 const lift=[3,6].includes(i)
 c.zoom=lift?.83:1;c.position.y=lift?.397:.33;c.updateProjectionMatrix()
}
choose(0)
pose.onchange=()=>{choose(+pose.value);active=true;play.textContent='หยุด'}

let active=true,dressed=true,prev=performance.now(),x
canvas.onpointerdown=e=>{x=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){scene.rotation.y+=(e.clientX-x)*.012;x=e.clientX}}
front.onclick=()=>scene.rotation.y=0
play.onclick=()=>{active=!active;play.textContent=active?'หยุด':'เล่น'}
gear.onclick=()=>{dressed=!dressed;gear.textContent=dressed?'ถอดชุด':'ใส่ชุด';scene.traverse(o=>{if(/^0[3-7]/.test(o.name))o.visible=dressed})}
window.sample=t=>{active=false;mixer.setTime(t);r.render(s,c);return [animations[0].duration,scene.children.map(o=>o.name)]}
r.setAnimationLoop(t=>{if(active)mixer.update(Math.min(.1,(t-prev)/1000));prev=t;r.render(s,c)})
</script>`)
