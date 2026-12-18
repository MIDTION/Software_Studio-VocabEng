import * as T from 'three';
import { collection, firstCostume } from './costumes';

// Coordinates in millimetres from the neutral pose foot plane.
export function dress(scene:T.Object3D, head:T.Object3D) {
  const hat = new T.Group(), suit = new T.Group();
  head.add(hat);
  scene.getObjectByName('Chest')!.add(suit);
  hat.position.y=-.312;
  suit.position.y=-.105;
  hat.scale.setScalar(.001);
  suit.scale.setScalar(.001);
  const explorer = scene.children.flatMap(child=>child.children)
    .filter(o=>/^0[3-7]/.test(o.name));
  const round = new T.SphereGeometry(1,28,18);
  const materials = new Map<number,T.MeshStandardMaterial>();
  let parent=hat;
  function add(geometry:T.BufferGeometry,color:number,x:number,y:number,z:number) {
    if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.74}));
    const mesh=new T.Mesh(geometry,materials.get(color));
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function puff(c:number,x:number,y:number,z:number,w:number,h:number,d:number,angle=0) {
    const mesh=add(round,c,x,y,z);
    mesh.scale.set(w,h,d);
    mesh.rotation.z=angle;
  }
  function band(c:number,y:number,top:number,bottom:number,h:number) {
    add(new T.CylinderGeometry(top,bottom,h,48),c,0,y,0).scale.z=.89;
  }
  const ivory=0xfff9ec, ink=0x382338, gold=0xffc738, pink=0xff80a8;
  const star=new T.Shape();
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5,r=i%2?10:22;
    if(!i) star.moveTo(0,r); else star.lineTo(Math.sin(a)*r,Math.cos(a)*r);
  }
  star.closePath();
  const badge=new T.ExtrudeGeometry(star,{depth:4,bevelSize:1,bevelThickness:1});
  function clear(group:T.Group) {
    for(const child of group.children) if(child instanceof T.Mesh) child.geometry.dispose();
    group.clear();
  }
  return (look:number)=>{
    clear(hat);clear(suit);
    const outfit=collection[look-firstCostume];
    for(const item of explorer) item.visible=!outfit;
    if(!outfit)return;
    const {fabric:c,trim:t,slug}=outfit;
    parent=suit;
    puff(c,0,207,0,133,137,131);
    band(c,157,134,slug==='rose-princess'?153:135,90);
    puff(c,0,173,0,136,86,135);
    puff(t,0,311,0,129,46,123);
    if(slug==='honey-bee') {
      for(const y of [151,222]) puff(t,0,y,0,141,28,141);
      for(const i of [-1,1]) puff(0xbdeaff,i*142,247,-62,49,89,17,-i*.67);
    } else {
      for(const i of [-1,1]) puff(t,i*25,270,121,31,18,14,i*.33);
      puff(gold,0,270,137,13,13,9);
      for(const y of [174,216]) puff(t,0,y,136,8,8,6);
    }
    if(slug==='sugar-chef'){
      puff(ivory,0,168,126,54,36,13);
      for(const i of [-1,1]) puff(t,i*35,224,125,7,7,6);
    }
    if(slug==='peach-bunny'){
      for(const i of [-1,1]) puff(t,i*61,162,115,23,20,11);
    }
    if(slug==='star-wizard'||slug==='rose-princess'){
      for(const i of [-1,1])add(badge,t,i*64,152,118).scale.setScalar(.55);
    }
    parent=hat;
    switch(slug) {
      case 'peach-bunny':
        puff(c,0,551,0,124,47,106);
        for(const i of [-1,1]) {
          puff(c,i*54,631,0,33,82,28,-i*.23);
          puff(t,i*54,635,23,18,58,7,-i*.23);
        }
        break;
      case 'star-wizard':
        puff(c,0,561,0,181,19,158);
        band(c,629,7,113,150);
        band(t,586,93,110,24);
        add(badge,gold,0,594,101);
        puff(gold,0,704,0,14,14,14);
        break;
      case 'puddle-frog':
        puff(c,0,553,0,143,63,110);
        puff(c,0,542,85,146,13,65);
        for(const i of [-1,1]){
          puff(c,i*62,604,34,39,39,36);
          puff(ivory,i*62,603,58,28,28,15);
          puff(ink,i*62,603,71,14,17,6);
          puff(ivory,i*62-4,610,77,4,4,2);
        }
        break;
      case 'sugar-chef':
        band(c,579,103,93,72);
        band(t,561,98,96,14);
        for(const i of [-1,0,1]) puff(c,i*66,636-14*Math.abs(i),0,57,55,87);
        break;
      case 'ocean-sailor':
        puff(t,0,591,0,132,48,105);
        band(c,557,112,105,34);
        puff(c,0,543,91,108,10,67);
        add(badge,gold,0,565,104);
        break;
      case 'honey-bee':
        puff(c,0,551,0,120,45,99);
        for(const i of [-1,1]){
          puff(t,i*54,611,5,7,59,7,-i*.43);
          puff(c,i*78,662,5,22,22,22);
        }
        break;
      case 'rose-princess':
        band(gold,573,97,86,45);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4,x=75*Math.sin(a),z=75*Math.cos(a);
          add(new T.ConeGeometry(29,67,12),gold,x,621,z);
          puff(pink,x,655,z,10,10,10);
        }
        puff(c,0,583,87,16,21,10);
    }
  };
}

