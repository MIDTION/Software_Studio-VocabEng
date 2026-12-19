import type {MorphemeItem} from '@api/learning';
export type Point=[number,number];
export type Limb={path:[Point,Point,Point,Point];kind:'Branch'|'Root'|'Prefix'|'Suffix';delay:number};
export const perPage=5;
const crown:Point[][]=[
  [],[[50,22]],[[26,31],[74,31]],[[50,15],[25,37],[75,37]],
  [[30,22],[70,22],[28,45],[72,45]],
  [[50,14],[25,29],[75,29],[28,48],[72,48]],
];

// Both the GLB and the image fallback use the same screen-space anchors.
export function treeLayout(count:number,parts:MorphemeItem[]):Limb[]{
  const limbs:Limb[]=crown[count].map(([x,y],i)=>({
    kind:'Branch',delay:i*65,
    path:[[50,58],[50,46],[x,Math.min(51,y+12)],[x,y]],
  }));
  parts.forEach(({kind},i)=>{
    const x=100*(i+.5)/parts.length;
    limbs.push({
      kind:kind==='root'?'Root':kind==='prefix'?'Prefix':'Suffix',delay:100+i*85,
      path:[[50,64],[50,75],[x+(x===50?6:0),72],[x,88]],
    });
  });
  return limbs;
}
