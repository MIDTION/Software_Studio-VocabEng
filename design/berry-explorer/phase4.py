"""Run on a fresh copy of Explorer.blend in Blender 4.5."""
from pathlib import Path

import bpy as b, math,sys,json
from pathlib import Path
from mathutils import Vector
P=Path(__file__).parent
s=b.context.scene
s.render.fps=24;s.frame_start=1;s.frame_end=49
b.context.preferences.filepaths.save_version=0
def select(items):
 b.ops.object.select_all(action='DESELECT')
 for o in items:o.select_set(True)
 b.context.view_layer.objects.active=items[0]
items=[o for o in s.objects if o.type in ('CURVE','MESH')]
for o in items:
 if o.type=='CURVE':
  o.data.resolution_u=3;o.data.bevel_resolution=1
  if o.name.startswith('Cable'):o.data.resolution_u=1
 else:
  for mod in list(o.modifiers):
   if mod.type in ('SUBSURF','DISPLACE'):o.modifiers.remove(mod)
   elif mod.type=='BEVEL':mod.segments=3
select(items);b.ops.object.convert(target='MESH')
b.ops.object.transform_apply(location=False,rotation=True,scale=True)
rig=b.data.objects.new('BerryRig',b.data.armatures.new('Skeleton'));s.collection.objects.link(rig)
select([rig]);b.ops.object.mode_set(mode='EDIT')
def bone(n,p,parent=None):
 q=rig.data.edit_bones.new(n);q.head=p;q.tail=Vector(p)+Vector((0,0,.055))
 if parent:q.parent=rig.data.edit_bones[parent]
bone('Root',(0,0,0));bone('Chest',(0,0,.105),'Root');bone('HeadPivot',(0,0,.312),'Chest')
for i,j in [(-1,'R'),(1,'L')]:
 bone('Shoulder.'+j,(i*.1,-.03,.27),'Chest')
 bone('Leg.'+j,(i*.07,0,.12),'Root')
bone('Pendant',(-.03,-.12,.194),'Chest')
b.ops.object.mode_set(mode='OBJECT')
names='Idle Study Listening HappyJump Encourage Graduation LevelUp Lonely'.split()
keys=[];moods=[]
for o in items:
 n=o.name.split('.')[0];g=o.users_collection[0].name[:2]
 side='L' if o.location.x>0 else 'R'
 joint='Chest'
 if g in ('02','08') or n in ('Head','Ear','Inner','Leaf','Stem'):joint='HeadPivot'
 if n=='Arm':joint='Shoulder.'+side
 if g in ('07','12'):joint='Shoulder.L'
 if n in ('Foot','Leg'):joint='Leg.'+side
 if g in ('06','11'):joint='Pendant'
 if n=='Tail':joint='Root'
 vg=o.vertex_groups.new(name=joint)
 if n in ('Body','Belly'):
  low=o.vertex_groups.new(name='Root')
  for v in o.data.vertices:
   w=min(1,max(0,((o.matrix_world@v.co).z-.077)/.09));w=w*w*(3-2*w)
   if w:vg.add([v.index],w,'REPLACE')
   if w<1:low.add([v.index],1-w,'REPLACE')
 else:vg.add(range(len(o.data.vertices)),1,'REPLACE')
 mod=o.modifiers.new('Skin','ARMATURE');mod.object=rig;o.parent=rig
 if n=='Brow':o.shape_key_add(name='Basis')
 if n in ('Eye','Catchlight','Smile','Tongue'):
  blink=n in ('Eye','Catchlight')
  o.shape_key_add(name='Basis');key=o.shape_key_add(name='Blink.'+side if blink else 'Smile')
  for v in key.data:
   if blink:
    v.co.z*=.085
    if n=='Catchlight':v.co.y+=.035;v.co.z-=.011
   else:v.co.x*=1.13;v.co.z+=.003
  keys.append((key,blink))
 if n in ('Eye','Catchlight','Brow','Smile','Tongue'):
  for mood in names[1:]:
   key=o.shape_key_add(name=mood)
   joy=mood in ('HappyJump','Graduation') or (mood=='Encourage' and side=='R')
   for v in key.data:
    x,y,z=v.co
    if n=='Brow':
     # Bezier brow vertices are in model space, with an origin at zero.
     d=abs(x)-.076
     v.co.z+=dict(Study=.6*d-.012,Listening=.013 if x>0 else -.005,
      HappyJump=.011,Encourage=.008,Graduation=-.009,LevelUp=.009,Lonely=-.74*d-.004)[mood]
     v.co.y-=.006
    elif n in ('Eye','Catchlight'):
     if joy:
      if n=='Catchlight':v.co.y+=.045
      else:
       v.co.z=.2*z+.009-50*x*x
       v.co.x*=1.1
     elif mood=='Listening':v.co.z*=1.18;v.co.x*=1.17
     elif mood=='Study':v.co.z=z*.78-.005
     elif mood=='Lonely':v.co.z=z*.83-.005;v.co.x*=1.12
     elif mood=='LevelUp':
      v.co.x*=1.17;v.co.z*=1.18
      if n=='Catchlight':v.co*=1.55;v.co.y-=.002
    elif mood in ('Study','Lonely','Graduation'):
     if n=='Tongue':v.co.y+=.05
     else:
      bend={'Study':0,'Lonely':-16,'Graduation':16}[mood]
      v.co.z=z*.15-.005+bend*x*x
      v.co.x*=.61 if mood=='Study' else .9
      v.co.y-=.003
    elif mood=='Listening':
     if n=='Tongue':v.co.y+=.04
     else:v.co.x*=.48;v.co.z*=.63
    else:v.co.x*=1.32;v.co.z*=1.12
   moods.append((mood,key))
for q in rig.pose.bones:q.rotation_mode='XYZ'

from math import sin,cos,pi
names='Idle Study Listening HappyJump Encourage Graduation LevelUp Lonely'.split()
targets=[rig]+[o.data.shape_keys for o in items if o.data.shape_keys]
for name in names:
 for f in range(49):
  t=f*pi/24;u=sin(t);e=(1-cos(t))/2
  if name!='Idle':e=1-(1-e)**3
  pitch,yaw,tilt=.023*u,.06*u,.04*e
  right,left,raiseR,raiseL=-.1*e,.05*e,0,0
  height,turn,stretch=0,0,.023*e
  smile=e
  if name=='Study':
   pitch=.24*e;yaw=.33*e+.09*sin(3*t)*e;raiseL=.52*e;left=-.19*e;smile=.1*e
  if name=='Listening':
   tilt=-.27*e;yaw=.24*e;pitch=.09*sin(3*t)*e;right=-.88*e;raiseR=.5*e
  if name in ('HappyJump','LevelUp'):
   level=name=='LevelUp'
   start,end=(10,36) if level else (14,32)
   h=max(0,(f-start)*(end-f)*4/(end-start)**2)
   height=h*(.148 if level else .071)
   dip=sum(max(0,1-abs(f-k)/5)**2 for k in [start-4,end+3])
   stretch=.035*h-.085*dip
   turn=2*pi*(.5-.5*cos(pi*min(1,max(0,(f-start)/(end-start))))) if level else 0
   if level:
    turn=2*pi*(.5-.5*cos(pi*min(1,max(0,(f-10)/20))))
    tilt=-.19*e
   right=-1.95*e;left=.36*e;pitch=-.17*h+.17*dip
   if not level:tilt=.12*e
  if name=='Encourage':
   right=-e*(2.09+.42*sin(4*t));raiseR=.34*e;tilt=.19*e;pitch=.09*sin(2*t)*e
  if name=='Graduation':
   pitch=.26*e;stretch=-.068*e;raiseR=.67*e;raiseL=.23*e;left=.27*e;right=.18*e
  if name=='Lonely':
   pitch=.16*e;tilt=-.18*e;yaw=.25*sin(2*t)*e;stretch=-.08*e;smile=0;right=.09*e
  for q in rig.pose.bones:
   n=q.name
   if n=='Root':q.location.y=height;q.rotation_euler.y=turn
   if n=='Chest':q.scale.y=1+stretch
   if n=='HeadPivot':q.rotation_euler=(pitch,yaw,tilt)
   if n=='Shoulder.R':q.rotation_euler=(raiseR,0,right)
   if n=='Shoulder.L':q.rotation_euler=(raiseL,0,left)
   if n=='Pendant':q.rotation_euler.z=.11*u+.10*e*sin(3*t)
   for path in ('rotation_euler','scale','location'):q.keyframe_insert(path,frame=f+1)
  for mood,sad in moods:
   sad.value=e if name==mood else 0; sad.keyframe_insert('value',frame=f+1)
  for key,blink in keys:
   key.value=(max(0,1-abs(f-30)/3) if name=='Idle' else 0) if blink else (smile if name=='Idle' else 0)
   key.keyframe_insert('value',frame=f+1)
 for target in targets:
  ad=target.animation_data;act=ad.action;act.name=name+'_'+target.name
  ad.action=None
  track=ad.nla_tracks.new();track.name=name;track.strips.new(name,1,act);track.mute=name!='Idle'
s.frame_set(1);s.frame_end=48
b.ops.wm.save_as_mainfile(filepath=str(P/'BerryMotion.blend'))
s.frame_end=49
for a in b.data.materials:
 if not a.use_nodes:continue
 p=a.node_tree.nodes.get('Principled BSDF')
 if not p:continue
 for sock in ['Normal','Base Color']:
  for l in list(p.inputs[sock].links):a.node_tree.links.remove(l)
import numpy as np
N=512
rng=np.random.default_rng(103)
y,x=np.mgrid[0:N,0:N]
# Wrap short, curved tufts across tile edges.
h=np.zeros((N,N))
a,bx=rng.integers(0,N,(2,47000))
ang=.65*np.sin(a*6*pi/N)+.48*np.cos(bx*8*pi/N)+rng.normal(0,.38,len(a))
val=rng.normal(0,1,len(a))
for i in range(-6,7):
 dx=i*np.sin(ang)+.037*i*i;dy=i*np.cos(ang)
 np.add.at(h,((a+dy.round().astype(int))%N,(bx+dx.round().astype(int))%N),val*(1-abs(i)/7))
for ax in [0,1]:h=(2*h+np.roll(h,1,ax)+np.roll(h,-1,ax))/4
h/=h.std()
def texture(n,pixels):
 im=b.data.images.new(n,width=N,height=N,alpha=False);im.colorspace_settings.name='Non-Color'
 im.pixels.foreach_set(np.dstack([*pixels,np.ones_like(h)]).clip(0,1).astype('f').ravel());im.pack()
 return im
dx,dy=[(np.roll(h,1,k)-np.roll(h,-1,k))*.32 for k in (1,0)]
z=1/np.sqrt(1+dx*dx+dy*dy)
normal=texture('Plush pile',[.5+.5*v*z for v in (dx,dy,1)])
tone=texture('Velvet',[.83+.088*h]*3)
for a in b.data.materials:
 if a.name not in ('Berry plush','Vanilla','Peach','Rose'):continue
 tree=a.node_tree;p=tree.nodes.get('Principled BSDF')
 def tex(im):
  node=tree.nodes.new('ShaderNodeTexImage');node.image=im;return node.outputs[0]
 nm=tree.nodes.new('ShaderNodeNormalMap');tree.links.new(tex(normal),nm.inputs['Color']);tree.links.new(nm.outputs[0],p.inputs['Normal'])
 mix=tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
 mix.inputs[2].default_value=tuple(min(1,v*1.38) for v in a.diffuse_color[:3])+(1,)
 tree.links.new(tex(tone),mix.inputs[1]);tree.links.new(mix.outputs[0],p.inputs['Base Color'])
 p.inputs['Roughness'].default_value=.94
for o in items:
 if o.data.uv_layers:
  repeat=max(1,round(max(o.dimensions)*9))
  for pt in o.data.uv_layers.active.data:pt.uv=(pt.uv.x*repeat*2,pt.uv.y*repeat)
for o in items:
 if len(o.data.polygons)>400 and not o.data.shape_keys:
  select([o]);d=o.modifiers.new('LOD','DECIMATE');d.ratio=.47 if o.name.startswith(('Head','Muzzle','Body')) else .28
  b.ops.object.modifier_move_to_index(modifier=d.name,index=0)
  b.ops.object.modifier_apply(modifier=d.name)
# Batch by removable component, keeping morph meshes separate.
for col in list(s.collection.children):
 obs=[o for o in col.all_objects if o.type=='MESH' and not o.data.shape_keys]
 if len(obs)>1:
  select(obs);b.ops.object.join();b.context.object.name=col.name
b.ops.export_scene.gltf(filepath=str(P/'BerryMotion.glb'),export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_anim_slide_to_zero=True,export_texcoords=True,export_cameras=False,export_lights=False)
# Keep one shared tile; Blender's exporter omits the tint on Multiply nodes.
import struct
path=P/'BerryMotion.glb'
raw=path.read_bytes()
length=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+length])
for mat in doc['materials']:
 if mat['name'] in ('Berry plush','Vanilla','Peach','Rose'):
  pbr=mat['pbrMetallicRoughness']
  pbr['baseColorFactor']=[min(1,v*1.32) for v in b.data.materials[mat['name']].diffuse_color[:3]]+[1]
chunk=json.dumps(doc,separators=(',',':')).encode()
chunk+=b' '*(-len(chunk)%4)
tail=raw[20+length:]
path.write_bytes(raw[:8]+struct.pack('<II',20+len(chunk)+len(tail),len(chunk))+b'JSON'+chunk+tail)



