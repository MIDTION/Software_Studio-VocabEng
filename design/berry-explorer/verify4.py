import bpy as b
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(Path(__file__).with_name('BerryMotion.glb')))
s=b.context.scene
r=next(o for o in s.objects if o.type=='ARMATURE')
print([(t.name,t.mute) for t in r.animation_data.nla_tracks])
print(r.animation_data.action)
import numpy as np
def sample(f):
 s.frame_set(f)
 return np.array([list(row) for p in r.pose.bones for row in p.matrix])
assert len(r.animation_data.nla_tracks)==8
for track in r.animation_data.nla_tracks:
 r.animation_data.action=track.strips[0].action
 frames=np.array([sample(f) for f in range(49)])
 diff=abs(frames[-1]-frames[0]).max()
 print(track.name, diff, abs(frames-frames[0]).max())
 assert diff<.0001 and abs(frames-frames[0]).max()>.01
