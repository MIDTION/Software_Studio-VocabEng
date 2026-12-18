import bpy as b, mathutils as m
from math import *
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
root=Path(__file__).parent
V=m.Vector
def pos(p): return V(p)*.001
def group(n):
 global g
 g=b.data.collections.new(n);s.collection.children.link(g)
def mat(n,c):
 a=b.data.materials.new(n);a.diffuse_color=(*c,1);return a
cl=mat('Clay',(.51,.45,.40));iv=mat('Porcelain',(.79,.72,.64));ink=mat('Graphite',(.045,.032,.028));mid=mat('Stone',(.31,.265,.23))
def finish(n,p,a):
 o=b.context.object;o.name=n;o.data.materials.append(a)
 g.objects.link(o);s.collection.objects.unlink(o)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.location=pos(p)
 b.ops.object.shade_smooth()
 return o
def ball(n,p,r,a=cl,t=0,k=0,e=1):
 b.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20)
 o=b.context.object
 for v in o.data.vertices:
  x,y,z=v.co
  def f(u):return copysign(abs(u)**e,u)
  v.co=pos((r[0]*f(x)*(1-k*z),r[1]*f(y)*(1-k*z),r[2]*f(z)))
 o=finish(n,p,a);o.rotation_euler.y=t
 return o
def box(n,p,r,d,a=mid):
 b.ops.mesh.primitive_cube_add(size=.002);b.context.object.scale=r
 o=finish(n,p,a);q=o.modifiers.new('Round','BEVEL');q.width=d*.001;q.segments=6
 o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def line(n,ps,r,a=cl,loop=False):
 c=b.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=r*.001;c.bevel_resolution=3;c.resolution_u=8;c.use_fill_caps=True
 l=c.splines.new('BEZIER');l.bezier_points.add(len(ps)-1);l.use_cyclic_u=loop
 for h,p in zip(l.bezier_points,ps):
  h.co=pos(p[:3]);h.handle_left_type=h.handle_right_type='AUTO'
  if len(p)>3:h.radius=p[3]
 o=b.data.objects.new(n,c);g.objects.link(o);c.materials.append(a)
group('01 Bear')
ball('Head',(0,0,444),(166,149,134),cl,0,.14,.91)
ball('Body',(0,0,210),(122,108,141),cl,0,.14)
ball('Belly',(0,-75,178),(82,42,94),iv)
ball('Tail',(0,119,105),(34,51,30))
for i in (-1,1):
 ball('Ear',(124*i,7,531),(80,46,82))
 ball('Inner',(124*i,-22,531),(48,22,52),iv)
 ball('Leg',(68*i,0,65),(55,60,65),cl,.05*i,.0,.68)
 ball('Foot',(68*i,-18,26),(56,69,26),cl,0,0,.69)
 ball('Arm',(123*i,-67,222),(41,45,77),cl,-.48*i,.06).rotation_euler.x=-.62
 ball('Leaf',(45*i,0,610),(29,20,67),mid,1.15*i,.34).rotation_euler.x=.1
 line('Stem',[(0,0,560),(7*i,-10,592),(48*i,-13,618),(88*i,0,633,.12)],5,mid)
group('02 Smile')
for i in (-1,1):
 ball('Eye',(73*i,-131,452),(21,13,24),ink).rotation_euler.z=i*.45
 ball('Catchlight',(73*i+2,-144,463),(6,4,6),iv)
 ball('Blush',(109*i,-120,410),(26,9,18)).rotation_euler.z=i*.7
 line('Brow',[(60*i,-119,516,.6),(76*i,-113,515),(94*i,-112,500,.35)],4,ink)
ball('Muzzle',(0,-143,399),(73,33,59),iv)
ball('Nose',(0,-170,438),(16,10,11),ink,0,-.2)
mouth=ball('Smile',(0,-175,395),(29,4,24),ink,0,-.24)
for v in mouth.data.vertices: v.co.z+=12*v.co.x**2;v.co.y+=4*v.co.x**2-0.002
ball('Tongue',(0,-181,386),(21,3,12),mid)
group('03 Scarf')
for j in range(2):
 line('Wrap',[(110*cos(t),98*sin(t),296+j*25+10*cos(t+j*2)+6*sin(2*t)) for t in [i*pi/6 for i in range(12)]],21,cl,True)
ball('Knot',(-125,48,324),(41,32,36))
line('End',[(-121,47,333),(-179,55,342),(-212,50,302)],23)
for j in range(5):line('Fringe',[(-205,50,300+j*4),(-228,46,284+j*10),(-251+j*4,42,258+j*15)],5)
group('04 Backpack')
box('Pack',(0,128,217),(104,61,104),39)
box('Flap',(0,176,273),(80,23,39),22,cl)
box('Pouch',(0,185,172),(54,20,39),16)
box('Tab',(0,206,257),(16,6,52),5)
for i in (-1,1):
 box('Side pocket',(102*i,132,178),(25,36,39),19)
 line('Harness',[(90*i,140,279),(100*i,39,307),(94*i,-75,277),(115*i,-40,159),(100*i,99,147)],14,mid)
group('05 Belt')
line('Sash',[(-113,0,139),(-95,-72,150),(-29,-118,189),(56,-103,232),(101,-56,268),(99,49,287)],15,mid)
def buckle(p,t):
 x,y,z=p
 line('Buckle',[(x+u*cos(t)-v*sin(t),y,z+u*sin(t)+v*cos(t)) for u,v in [(-17,-14),(0,-17),(17,-14),(18,0),(17,14),(0,17),(-17,14),(-18,0)]],3,iv,True)
buckle((51,-131,235),.42)
group('04b Pack hardware')
buckle((0,216,248),0)
group('06 Compass')
line('Loop',[(-30,-134,202),(-30,-139,164)],5,mid)
for j,a in enumerate([mid,iv]):
 ball('Compass',(-30,-137-j*11,138),(41-j*7,13-j*6,41-j*7),a)
ball('Needle',(-30,-156,138),(5,3,28),ink,.35)
group('07 Scroll')
for j in range(3):
 b.ops.mesh.primitive_cylinder_add(vertices=48,radius=.031-j*.009,depth=.197+j*.004)
 o=finish('Roll',(139,-97,268),[iv,mid,iv][j]);o.rotation_euler.y=.42; o.rotation_euler.x=.24
 q=o.modifiers.new('Lip','BEVEL');q.width=.002;q.segments=3
group('Studio')
def aim(o):o.rotation_euler=(V((0,0,.33))-o.location).to_track_quat('-Z','Y').to_euler()
for p,w in [((-.6,-.85,1.25),19),((.9,-.35,.7),8),((0,.65,1),22)]:
 b.ops.object.light_add(type='AREA',location=p);o=b.context.object;o.data.energy=w;o.data.shape='DISK';o.data.size=.75;aim(o)
s.world=b.data.worlds.new('Studio');s.world.color=(.42,)*3
b.ops.object.camera_add();c=s.camera=b.context.object;c.data.type='ORTHO';c.data.ortho_scale=.74
s.render.engine='CYCLES';s.cycles.samples=5;s.cycles.use_denoising=True;s.render.resolution_percentage=100;s.render.resolution_x=360;s.render.resolution_y=480
s.view_settings.view_transform='AgX'
b.context.preferences.filepaths.save_version=0
for j,t in enumerate([0,pi/2,pi,-.72]):
 c.location=(2*sin(t),-2*cos(t),.39);aim(c)
 s.render.filepath=str(root/f'{j}.png')
 if not j:b.ops.wm.save_as_mainfile(filepath=str(root/'Berry.blend'))
 b.ops.render.render(write_still=True)
