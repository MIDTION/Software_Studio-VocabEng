import * as T from 'three';
import type {Limb,Point} from './tree-layout';

const colors={Root:0xffbb63,Prefix:0xd4adff,Suffix:0x97e5c6,Branch:0xb46732};
const rings=36,sides=9;
export function grow(tree:T.Object3D, limbs:Limb[]){
  const group=new T.Group();
  tree.add(group);
  const tubes=limbs.map(({kind,path,delay})=>{
    const branch=kind==='Branch';
    const vector=([x,y]:Point,z:number)=>new T.Vector3((x-50)*.0674,2.5+(50-y)*.05266,z);
    const curve=new T.CubicBezierCurve3(
      vector(path[0],.06),vector(path[1],branch ? .42:.24),
      vector(path[2],branch ? .89:.16),vector(path[3],branch ? .95:.22));
    const geometry=new T.TubeGeometry(curve,rings,branch ? .117:.097,sides,false);
    const pos=geometry.attributes.position;
    const point=new T.Vector3();
    for(let ring=0;ring<=rings;ring++){
      const t=ring/rings;
      const center=curve.getPointAt(t);
      for(let side=0;side<=sides;side++){
        const i=ring*(sides+1)+side;
        point.fromBufferAttribute(pos,i).lerp(center,.67*t);
        pos.setXYZ(i,point.x,point.y,point.z);
      }
    }
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:colors[kind],roughness:.82}));
    group.add(mesh);
    return {mesh,delay};
  });
  return {
    animate(ms:number){
      let running=false;
      for(const {mesh,delay} of tubes){
        const t=Math.min(1,Math.max(0,(ms-delay)/850));
        const progress=t*t*(3-2*t);
        mesh.geometry.setDrawRange(0,Math.round(progress*rings)*sides*6);
        if(t<1)running=true;
      }
      return running;
    },
    dispose(){
      tree.remove(group);
      for(const {mesh} of tubes){mesh.geometry.dispose();mesh.material.dispose();}
    },
  };
}

