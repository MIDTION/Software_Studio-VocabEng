"""Run against WordTree.blend; the browser builds the variable limbs."""
import bpy as b
from pathlib import Path
out=Path(__file__).resolve().parents[2]/'frontend/public'
s=b.context.scene
for o in list(s.objects):
    if o.name.startswith(('Limb','Twig')) or o in list(b.data.collections['02 Roots'].objects):
        b.data.objects.remove(o,do_unlink=True)
for group in s.collection.children:
    if not group.objects:continue
    b.ops.object.select_all(action='DESELECT')
    for o in group.objects:o.select_set(True)
    b.context.view_layer.objects.active=group.objects[0]
    b.ops.object.convert(target='MESH')
    b.ops.object.join()
    b.context.object.name=group.name
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
s.render.filepath=str(out/'images/tree-base.png')
b.ops.render.render(write_still=True)
b.ops.export_scene.gltf(filepath=str(out/'models/tree-base.glb'),export_texcoords=False,export_animations=False)
