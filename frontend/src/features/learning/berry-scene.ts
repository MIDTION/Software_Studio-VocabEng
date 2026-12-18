import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export type Pose = 'Idle' | 'Study' | 'Listening' | 'HappyJump' | 'Encourage' | 'Graduation' | 'LevelUp' | 'Lonely';

function dispose(root: T.Object3D) {
  const resources = new Set<T.BufferGeometry | T.Material>();
  root.traverse(node => {
    if (node instanceof T.Mesh) {
      resources.add(node.geometry);
      for (const material of [node.material].flat()) resources.add(material);
    }
  });
  resources.forEach(resource => resource.dispose());
}

export async function mountBerry(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const { scene, animations } = await new GLTFLoader().loadAsync('/models/berry.glb');
  if (signal.aborted) { dispose(scene); return; }
  const renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.setSize(480,480,false);
  const camera = new T.OrthographicCamera(-1.72,1.72,1.86,-1.58,.1,20);
  camera.position.z = 6;
  const light = new T.DirectionalLight(0xfff4e8,2.1);
  light.position.set(-3,5,5);
  scene.add(light,new T.HemisphereLight(0xffffff,0xffc7cc,1.84));
  const body = scene.getObjectByName('Body')!;
  const eyes = scene.getObjectByName('Eyes')!;
  const mixer = new T.AnimationMixer(scene);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, visible = false, start = 0, yaw = 0;

  function draw(now: number) {
    cancelAnimationFrame(frame);
    const t = Math.max(0,(now-start)/1000);
    const still = reduced.matches;
    mixer.setTime(still ? 0 : t);
    body.rotation.y = still ? 0 : yaw + .09*Math.sin(t*1.8);
    body.scale.y = still ? 1 : 1+.012*Math.sin(t*3);
    eyes.scale.y = still ? 1 : Math.min(1,.08+Math.abs(t%4-3.6)*12);
    renderer.render(scene,camera);
    if (visible && !still) frame=requestAnimationFrame(draw);
  }
  const refresh = () => draw(performance.now());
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
    reduced.removeEventListener('change',refresh);
    canvas.removeEventListener('pointermove',turn);
    canvas.removeEventListener('pointerleave',turn);
    mixer.stopAllAction();
    dispose(scene);
    renderer.dispose();
  },{once:true});
  return (look:number, next:Pose) => {

    ['Glasses','Headphones','Cap'].forEach((name,i)=>{
      scene.getObjectByName(name)!.visible = i===look;
    });
    mixer.stopAllAction();
    const clip = animations.find(c=>c.name===next);
    if (clip) {
      const repeat = next==='Listening' || next==='Study';
      const action = mixer.clipAction(clip).reset();
      action.setDuration(next==='Study'?3:1.25);
      action.setLoop(repeat ? T.LoopRepeat : T.LoopOnce,repeat ? Infinity : 1);
      action.play();
    }
    start=performance.now();
    refresh();
  };
}
