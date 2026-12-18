"""Blender 4.5, front -Y. The word tree occupies a 6.4 x 5 m orthographic frame."""
import bpy as b
from math import sin,cos,pi
from pathlib import Path
from random import Random
from mathutils import Vector
P=Path(__file__).parent
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
rand=Random(77)
def material(name,color):
    m=b.data.materials.new(name)
    m.diffuse_color=(*[(v/255)**2.2 for v in bytes.fromhex(color)],1)
    m.roughness=.8
    return m
bark,wood,root,red,rose,gold,cream,grass,deep,mid,light,lime=[material(n,c) for n,c in zip(
    'Bark Honey Roots Berry Blush Pollen Blossom Meadow Pine Jade Mint Spring'.split(),
    '874126 B45A2E E89C55 E51D46 FF6270 FFB529 FFF2BD 81BD44 106749 168857 44AB50 98D842'.split())]
def group(name):
    global col
    col=b.data.collections.new(name);s.collection.children.link(col)
def put(o,m):
    o.data.materials.append(m)
    col.objects.link(o);s.collection.objects.unlink(o)
def shape(name,m,p,r,angle=0,sub=2,lobes=0):
    b.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,location=p)
    o=b.context.object;o.name=name;put(o,m)
    for v in o.data.vertices:
        x,y,z=v.co
        f=1+lobes*(sin(x*6+y*2)*cos(z*6)+sin(5*y-3*z))*.5
        v.co=(x*r[0]*f,y*r[1]*f,z*r[2]*f)
    for face in o.data.polygons:face.use_smooth=True
    o.rotation_euler.y=angle
def branch(name,m,points):
    data=b.data.curves.new(name,'CURVE');data.dimensions='3D';data.bevel_depth=1;data.bevel_resolution=2
    data.resolution_u=6;data.use_fill_caps=True
    curve=data.splines.new('BEZIER');curve.bezier_points.add(len(points)-1)
    for bp,(x,y,z,r) in zip(curve.bezier_points,points):
        bp.co=(x,y,z);bp.radius=r;bp.handle_left_type=bp.handle_right_type='AUTO'
    o=b.data.objects.new(name,data);col.objects.link(o);data.materials.append(m)
group('01 Trunk and boughs')
branch('Heartwood',bark,[(0,0,1.65,.52),(-.04,0,2.13,.32),(.09,.02,2.86,.25),(-.07,.05,3.55,.15),(0,.1,4.4,.03)])
for i in [-1,1]:
    branch('Limb',wood,[(0,0,2.05,.24),(.42*i,0,2.66,.18),(1.23*i,0,3,.11),(1.68*i,0,3.6,.04)])
    branch('Twig',bark,[(.68*i,.01,2.8,.12),(.81*i,.04,3.23,.075),(.73*i,.07,3.8,.01)])
    branch('Grain',wood,[(.33*i,-.29,1.71,.075),(.11*i,-.3,2.13,.054),(.09+.1*i,-.18,2.88,.012)])
group('02 Roots')
for i in [-1,1]:
    branch('Principal',root,[(0,.04,1.82,.22),(.38*i,0,1.42,.15),(1.18*i,-.12,1.12,.085),(1.6*i,-.2,.64,.06),(2.24*i,-.15,.35,.009)])
    for a in [0,1]:
        x=(.55+.68*a)*i;z=1.34-.29*a
        branch('Fork',root,[(x,-.09,z,.068),(x+.04*i,-.12,z-.33,.048),(x-.26*i,-.15,z-.62,.024),(x-.33*i,-.16,z-.92,.004)])
        branch('Tip',root,[(x,-.12,z-.4,.036),(x+.24*i,-.15,z-.62,.012),(x+.31*i,-.14,z-.8,.002)])
    branch('Runner',root,[(1.19*i,-.12,1.1,.055),(1.95*i,-.1,1.07,.04),(2.56*i,0,.72,.006)])
group('03 Crown')
for j,(x,z,w,h) in enumerate([(0,3.55,1.33,.9),(-1.39,3.28,.87,.75),(1.4,3.33,.95,.79),(-.88,3.94,.91,.67),(.87,3.96,.9,.67),(0,4.23,.93,.69)]):
    shape('Cloud',deep,(x,.46,z),(w,.76,h),sub=3,lobes=.12)
    shape('Cushion',mid,(x,.16,z+.11),(w*.98,.72,h*.91),sub=3,lobes=.13)
group('04 Meadow')
shape('Sod',deep,(0,.05,1.73),(3.05,1.12,.21),sub=3)
shape('Moss',grass,(0,.02,1.81),(3.04,1.13,.18),sub=3)
s.world=b.data.worlds.new('Sky');s.world.color=(.44,.44,.44)
for p,w in [((-4,-5,8),560),((4,-3,5),220),((1,3,7),460)]:
    b.ops.object.light_add(type='AREA',location=p)
    o=b.context.object;o.data.energy=w;o.data.size=4;o.rotation_euler=(Vector((0,0,2.5))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-12,2.5),rotation=(pi/2,0,0))
cam=s.camera=b.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=6.4
s.render.engine='CYCLES';s.cycles.samples=4;s.cycles.use_denoising=True
s.render.resolution_x=640;s.render.resolution_y=500;s.render.resolution_percentage=100
s.render.film_transparent=True
def render(name):
    s.render.filepath=str(P/name);b.ops.render.render(write_still=True)
s.view_layers[0].material_override=material('Clay','E6CCA6')
render('clay.png')
s.view_layers[0].material_override=None
group('05 Foliage')
for i in range(58):
    x=rand.uniform(-1.91,1.91);z=4.55-.32*x*x+rand.uniform(-.85,.04)
    shape('Tuft',rand.choice([mid,light,light]),(x,-.29,z),(.35,.29,.3),lobes=.13)
for x,z in [(-2,3.36),(-1.17,3.86),(-.43,4.48),(.53,4.45),(1.17,3.96),(1.98,3.37),(-.62,3.14),(.69,3.21),(-1.82,2.94),(1.72,2.86)]:
    for i in [-1,1]:
        shape('Leaf',lime if i>0 else light,(x+i*.11,-.72,z+.14),(.08,.065,.19),i*1.05)
        shape('Fruit',red if i>0 else rose,(x+i*.07,-.77,z+.04*i),(.112,.109,.129))
        shape('Dew',cream,(x+i*.07-.032,-.869,z+.04*i+.04),(.023,.013,.028),sub=1)
for i in range(36):
    x=rand.choice([-1,1])*rand.uniform(.58,2.72)
    shape('Blade',rand.choice([light,lime,grass]),(x,-.29,1.93),(.052,.048,rand.uniform(.1,.25)),rand.uniform(-.62,.62),sub=1)
for x in [-1.52,-1.32,.75,1.58,2.24]:
    for i in range(5):
        a=2*pi*i/5
        shape('Petal',cream,(x+.06*sin(a),-.51,2+.06*cos(a)),(.05,.03,.055),sub=1)
    shape('Pollen',gold,(x,-.55,2),(.045,.04,.045))
s.view_settings.view_transform='Khronos PBR Neutral'
cam.data.ortho_scale=6.74
render('tree.png')
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(P/'WordTree.blend'))
for group in list(s.collection.children):
    b.ops.object.select_all(action='DESELECT')
    for o in group.objects:o.select_set(True)
    b.context.view_layer.objects.active=group.objects[0]
    b.ops.object.convert(target='MESH')
    b.ops.object.join()
    b.context.object.name=group.name
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
b.ops.export_scene.gltf(filepath=str(P.parents[1]/'frontend/public/models/word-tree.glb'),export_texcoords=False,export_animations=False)
