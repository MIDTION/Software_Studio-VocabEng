const fs=require('fs')
let view=fs.readFileSync('preview.cjs','utf8').replace('Watch.html','Motion.html').replace('BerryIdle.glb','BerryMotion.glb')
.replace('<canvas>', '<div><select id="pose" aria-label="ท่าทาง" style="font:inherit;padding:5px;border-radius:10px;color:#722b1b"></select></div><canvas>')
.replace('innerHeight*.74','innerHeight*.66')
.replace('mixer.clipAction(animations[0]).play()',`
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
`)
fs.writeFileSync('motion-build.cjs',view)
require('./motion-build.cjs')
