// Run with node scripts/build-berry.mjs. Rigid joints keep the GLB editable in Blender.
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mkdir, writeFile } from 'node:fs/promises';

// GLTFExporter uses the browser FileReader API for its binary buffer.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const scene = new T.Scene();
function joint(parent, name, x=0, y=0, z=0) {
  const node = new T.Group();
  node.name = name;
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}
const red = 0xda2045, wine = 0x901636, cream = 0xffebcd, ink = 0x351d34, gold = 0xffb635;
const sphere = new T.SphereGeometry(1,32,20);
const materials = new Map();
function part(parent, color, x,y,z, w,h,d, geometry=sphere) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({color, roughness:0.62}));
  const mesh = new T.Mesh(geometry, materials.get(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
}
const body = joint(scene,'Body');
const head = joint(body,'Head',0,.43);
const specs = joint(head,'Glasses'), beats = joint(head,'Headphones'), cap = joint(head,'Cap');
const eyes = joint(head,'Eyes',0,.02,.62);
part(body,red,0,-.48,0,.65,.74,.52);
part(body,cream,0,-.55,.29,.45,.52,.26);
part(head,red,0,0,0,1,.77,.69);
part(head,cream,0,-.22,.61,.37,.252,.14);
part(head,ink,0,-.155,.756,.105,.066,.048);
const ring = new T.TorusGeometry(.237,.024,8,40);
for (const s of [-1,1]) {
  const arm = joint(body,s===1?'Right':'Left',s*.55,-.25,.04);
  part(arm,red,s*.13,-.26,.08,.204,.38,.22).rotation.z=s*.46;
  part(body,red,s*.39,-1,.24,.313,.27,.334);
  part(body,cream,s*.39,-1.03,.52,.165,.133,.07);
  part(head,red,s*.69,.49,-.05,.311,.315,.21);
  part(head,wine,s*.70,.51,.08,.198,.20,.099);
  part(eyes,ink,s*.39,0,0,.073,.101,.06);
  part(eyes,0xffffff,s*.39-.019,.035,.05,.023,.026,.016);
  part(head,0xff888e,s*.566,-.144,.555,.115,.06,.038).rotation.y=s*.45;
  part(head,ink,s*.073,-.253,.756,1,1,1,
    new T.TorusGeometry(.073,.015,6,16,Math.PI)).rotation.z=Math.PI;
  part(specs,ink,s*.39,.02,.715,1,1,1,ring);
  part(beats,ink,s*.955,0,0,.18,.32,.32);
  part(beats,gold,s*1.055,0,.02,.126,.241,.25);
}
part(specs,ink,0,.04,.717,.17,.024,.024);
part(beats,ink,0,0,-.08,1,.855,1,new T.TorusGeometry(1,.064,10,48,Math.PI));
part(cap,ink,0,.695,0,.56,.27,.56);
part(cap,ink,0,.87,0,1,.065,1,new T.BoxGeometry(1.23,1,1.23)).rotation.y=.785;
part(cap,gold,.69,.59,.214,.036,.29,.036);
part(cap,gold,.69,.32,.214,.078,.117,.077);

function tilt(name, angles, axis='z') {
  return new T.QuaternionKeyframeTrack(name+'.quaternion',angles.map((_,i)=>i/(angles.length-1)),
    angles.flatMap(a=>new T.Quaternion().setFromAxisAngle(new T.Vector3().setComponent(axis==='x'?0:2,1),a).toArray()));
}
function jump(height) {
  return new T.VectorKeyframeTrack('Body.position',[0,.17,.47,.76,.84,1],
    [0,0,0, 0,-.06,0, 0,height,0, 0,0,0, 0,-.04,0, 0,0,0]);
}
const wave = tilt('Right',[0,1.84,1.27,1.95,1.28,1.84,0]);
const cheer = [tilt('Right',[0,1.9,0]),tilt('Left',[0,-1.9,0])];
const clips = {
  HappyJump:[jump(.31),...cheer],
  Encourage:[wave,tilt('Head',[0,.15,0])],
  Listening:[tilt('Head',[0,.15,0,-.15,0])],
  Study:[tilt('Head',[0,.14,0],'x')],
  LevelUp:[jump(.39),...cheer,tilt('Head',[0,-.16,0])],
  Lonely:[tilt('Head',[0,.29,.29,0],'x'),tilt('Body',[0,.08,0])],
  Graduation:[jump(.16),wave],
};
const animations = Object.entries(clips).map(([name,tracks])=>new T.AnimationClip(name,1,tracks));
const data = await new GLTFExporter().parseAsync(scene,{binary:true,animations});
const dir = new URL('../frontend/public/models/',import.meta.url);
await mkdir(dir,{recursive:true});
await writeFile(new URL('berry.glb',dir),new Uint8Array(data));
