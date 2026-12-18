import bpy as b
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(Path(__file__).with_name('BerryIdle.glb')))
s=b.context.scene
r=next(o for o in s.objects if o.type=='ARMATURE')
keys=[k for a in b.data.shape_keys for k in a.key_blocks if k.name.startswith('Blink')]
def sample(f):
 s.frame_set(f)
 return [round(x,5) for x in [r.pose.bones['HeadPivot'].matrix.translation.z,*[k.value for k in keys]]]
a,m,z=map(sample,[0,30,48])
print(a,m,z)
assert a==z and sorted(k.name for k in keys)==['Blink.L','Blink.L','Blink.R','Blink.R'] and min(m[1:])>.99 and a[0]!=m[0]
