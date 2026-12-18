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
keys=[]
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
 if n in ('Eye','Catchlight','Smile','Tongue'):
  blink=n in ('Eye','Catchlight')
  o.shape_key_add(name='Basis');key=o.shape_key_add(name='Blink.'+side if blink else 'Smile')
  for v in key.data:
   if blink:
    v.co.z*=.085
    if n=='Catchlight':v.co.y+=.035;v.co.z-=.011
   else:v.co.x*=1.13;v.co.z+=.003
  keys.append((key,blink))
for q in rig.pose.bones:q.rotation_mode='XYZ'
for f in range(1,50):
 t=(f-1)*math.tau/48;u=math.sin(t);v=1-math.cos(t)
 for q in rig.pose.bones:
  n=q.name
  if n=='Chest':q.scale.y=1+.013*v
  if n=='HeadPivot':q.rotation_euler=(.028*u,.08*u,.027*v)
  if n=='Shoulder.R':q.rotation_euler.z=.10*v
  if n=='Shoulder.L':q.rotation_euler.x=.04*u
  if n=='Pendant':q.rotation_euler.z=.09*u
  for path in ('rotation_euler','scale'):q.keyframe_insert(path,frame=f)
 for key,blink in keys:
  key.value=max(0,1-abs(f-31)/3) if blink else v*.5
  key.keyframe_insert('value',frame=f)
s.frame_set(1);s.name='Idle';s.frame_end=48
b.ops.wm.save_as_mainfile(filepath=str(P/'BerryRig.blend'))
s.frame_end=49
# Reduce the runtime copy only. Preserve the master and its shader nodes.
for a in b.data.materials:
 if not a.use_nodes:continue
 p=a.node_tree.nodes.get('Principled BSDF')
 if not p:continue
 for sock in ['Normal','Base Color']:
  for l in list(p.inputs[sock].links):a.node_tree.links.remove(l)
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
b.ops.export_scene.gltf(filepath=str(P/'BerryIdle.glb'),export_animation_mode='SCENE',export_force_sampling=True,export_anim_scene_split_object=False,export_anim_slide_to_zero=True,export_texcoords=False,export_cameras=False,export_lights=False)
