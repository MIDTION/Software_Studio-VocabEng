import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { dress } from './dress';
import { firstCostume } from './costumes';

export type Pose = 'Idle' | 'Study' | 'Listening' | 'HappyJump' | 'Encourage' | 'Graduation' | 'LevelUp' | 'Lonely';

// Attachment coordinates are relative to the exported HeadPivot, in metres.
function headwear(head: T.Object3D) {
  const groups = ['Glasses', 'Headphones', 'Cap'].map(name => {
    const group = new T.Group();
    group.name = name;
    head.add(group);
    return group;
  });
  const [glasses, phones, cap] = groups;
  const ink = new T.MeshStandardMaterial({color:0x33243e});
  const gold = new T.MeshStandardMaterial({color:0xffb43d, metalness:.35});
  function add(parent:T.Group, geometry:T.BufferGeometry, x:number, y:number, z:number, material=ink) {
    const part = new T.Mesh(geometry, material);
    part.position.set(x,y,z);
    parent.add(part);
    return part;
  }
  for (const side of [-1,1]) {
    add(glasses,new T.TorusGeometry(.046,.004,8,40),side*.073,.14,.168);
    add(glasses,new T.BoxGeometry(.007,.008,.12),side*.119,.14,.11);
    add(phones,new T.SphereGeometry(.05,20,14),side*.175,.134,0).scale.set(.72,1.29,1);
    add(phones,new T.SphereGeometry(.04,20,14),side*.197,.134,0,gold).scale.set(.55,1.25,1);
  }
  add(glasses,new T.BoxGeometry(.055,.008,.009),0,.144,.168);
  add(phones,new T.TorusGeometry(.18,.012,8,48,Math.PI),0,.134,-.025);
  add(cap,new T.CylinderGeometry(.099,.111,.065,36),0,.262,0);
  add(cap,new T.BoxGeometry(.205,.013,.205),0,.299,0).rotation.y=Math.PI/4;
  add(cap,new T.CylinderGeometry(.004,.004,.104),.137,.248,.016,gold);
  add(cap,new T.ConeGeometry(.013,.04),.137,.191,.016,gold);
  return groups;
}

function dispose(root: T.Object3D) {
  const resources = new Set<T.BufferGeometry | T.Material | T.Texture>();
  root.traverse(node => {
    if (node instanceof T.Mesh) {
      resources.add(node.geometry);
      for (const material of [node.material].flat()) {
        resources.add(material);
        for (const value of Object.values(material)) if (value instanceof T.Texture) resources.add(value);
      }
      if (node instanceof T.SkinnedMesh) node.skeleton.dispose();
    }
  });
  resources.forEach(resource => resource.dispose());
}

export async function mountBerry(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const { scene, animations } = await new GLTFLoader().loadAsync('/models/berry-explorer.glb');
  if (signal.aborted) { dispose(scene); return; }
  const head = scene.getObjectByName('HeadPivot');
  const leaves = scene.getObjectByName('Leaves');
  if (!head || !leaves || !animations.some(a => a.name === 'Idle')) {
    dispose(scene);
    throw new Error('Invalid Berry Explorer rig');
  }
  const accessories = headwear(head);
  const change = dress(scene,head);
  let currentLook = -1;
  const renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true });
  const resize = () => {
    const size = Math.max(1,Math.min(480,Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio,2))));
    renderer.setSize(size,size,false);
  };
  const camera = new T.OrthographicCamera(-.38,.38,.38,-.38,.01,5);
  camera.position.set(0,.33,2);
  const light = new T.DirectionalLight(0xfff3dc,2.3);
  light.position.set(-3,5,5);
  scene.add(light,new T.HemisphereLight(0xffffff,0xffdbcb,1.7));
  const mixer = new T.AnimationMixer(scene);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, visible = false, elapsed = 0, last = 0, yaw = 0;
  let pose: Pose = 'Idle';
  function activate(next: Pose) {
    mixer.stopAllAction();
    const clip = animations.find(a => a.name === next) ?? animations.find(a => a.name === 'Idle')!;
    mixer.clipAction(clip).reset().play();
    canvas.dataset.clip = clip.name;
    pose = next;
    elapsed = 0;
    last = 0;
  }
  function draw(now: number) {
    cancelAnimationFrame(frame);
    if (!visible || signal.aborted) return;
    const still = reduced.matches;
    if (!still && last) elapsed += Math.min(.1,(now-last)/1000);
    last = now;
    if (elapsed >= 2 && !['Idle','Study','Listening'].includes(pose)) activate('Idle');
    const t = still ? (pose==='LevelUp' ? 1.32 : pose==='Idle' ? 0 : 1) : elapsed;
    const lift = pose==='LevelUp' || pose==='HappyJump' ? Math.sin(Math.PI*t/2)**2 : 0;
    camera.position.y=(currentLook>=firstCostume ? .36 : .33)+.067*lift;
    camera.zoom=(currentLook>=firstCostume ? .94 : 1)-.17*lift;
    camera.updateProjectionMatrix();
    mixer.setTime(t);
    scene.rotation.y = still ? 0 : yaw;
    renderer.render(scene,camera);
    if (!still) frame=requestAnimationFrame(draw);
  }
  const refresh = () => { last=0; draw(performance.now()); };
  const sizing = new ResizeObserver(() => { resize(); refresh(); });
  sizing.observe(canvas);
  resize();
  const observer = new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting;
    if (visible) refresh();
    else cancelAnimationFrame(frame);
  });
  observer.observe(canvas);
  reduced.addEventListener('change',refresh);
  const turn = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    yaw = event.type==='pointerleave' ? 0 : ((event.clientX-rect.left)/rect.width-.5)*1.35;
  };
  canvas.addEventListener('pointermove',turn);
  canvas.addEventListener('pointerleave',turn);
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);
    observer.disconnect();
    sizing.disconnect();
    reduced.removeEventListener('change',refresh);
    canvas.removeEventListener('pointermove',turn);
    canvas.removeEventListener('pointerleave',turn);
    mixer.stopAllAction();
    dispose(scene);
    renderer.dispose();
  },{once:true});
  return (look:number, next:Pose) => {

    accessories.forEach((item,i) => { item.visible = i===look; });
    leaves.visible = look!==2 && look<firstCostume;
    if (look!==currentLook) {
      change(look);
      currentLook=look;
    }
    activate(next);
    refresh();
  };
}
