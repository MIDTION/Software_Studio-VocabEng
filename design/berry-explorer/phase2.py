from pathlib import Path
exec(Path(__file__).with_name('build.py').read_text(encoding='utf-8-sig').split('for j,t in enumerate')[0])
def surface(name,h,grain=0,metal=0,rough=.54):
 rgb=tuple((v/255)**2.2 for v in bytes.fromhex(h))
 a=mat(name,rgb);a.use_nodes=True
 tree=a.node_tree;nodes=tree.nodes;link=tree.links.new
 p=nodes.get('Principled BSDF')
 def setp(key,val):p.inputs[key].default_value=val
 setp('Base Color',(*rgb,1));setp('Metallic',metal);setp('Roughness',rough)
 if grain:
  if grain>=200:setp('Sheen Weight',.16)
  def node(t,x,y):
   o=nodes.new('ShaderNode'+t);o.location=(x,y);return o
  tex=node('TexCoord',-950,0);noise=node('TexNoise',-700,0)
  link(tex.outputs['Object'],noise.inputs['Vector']);noise.inputs['Scale'].default_value=grain;noise.inputs['Detail'].default_value=2
  bump=node('Bump',-200,-300);bump.inputs['Strength'].default_value=.43;bump.inputs['Distance'].default_value=.0016
  link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
  ramp=node('ValToRGB',-440,80)
  for e,f in zip(ramp.color_ramp.elements,[.45,1.45]):e.color=(*[v*f for v in rgb],1)
  link(noise.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],p.inputs['Base Color'])
 return a
red=surface('Berry plush','CE081D',355)
cream=surface('Vanilla','FFDCAC',340)
peach=surface('Peach','FFAB85',330)
pink=surface('Rose','FF4953',320)
eye=surface('Espresso','300F06',rough=.19)
brown=surface('Cocoa','50200B',rough=.36)
white=surface('Light','FFFFFF')
green=surface('Pear leaf','84BB19',80)
lime=surface('Vein','AED637')
wool=surface('Saffron yarn','FFA216',240)
thread=surface('Honey','FFBD36',240)
hide=surface('Chestnut','8B411C',170)
canvas=surface('Canvas','34554B',410)
gold=surface('Brass','FFAE39',0,.79,.26)
paper=surface('Parchment','FFD094',118)
dark=surface('Sepia','703211')
def paint(names,a):
 for n in names.split():palette[n]=a
palette={}
paint('Head Body Tail Ear Arm Foot Leg',red)
paint('Muzzle Belly',cream);paint('Inner',peach);paint('Tongue Blush',pink)
paint('Eye Brow Smile',eye);paint('Nose',brown);paint('Catchlight',white)
paint('Leaf',green);paint('Stem',lime);paint('Wrap Knot End Fringe',wool)
paint('Pack Flap Pouch Side',canvas);paint('Tab Harness Sash',hide)
paint('Buckle Compass Loop',gold);paint('Needle',red);paint('Roll',paper)
for o in list(s.objects):
 if o.type not in ('MESH','CURVE'):continue
 n=o.name.split('.')[0].split()[0]
 o.data.materials[0]=palette[n]
 if n=='Blush':
  o.scale=(1.08,.48,1);o.location.y+=.004
 if n=='Leaf':
  for v in o.data.vertices:
   v.co.x-=copysign(.009,o.location.x)*(v.co.z/.067)**2
  # tip curves upward on both sides
 if n=='Sash':o.data.bevel_depth=.016
 if n=='Pack':o.scale.y=.88
 if n=='Tail':o.location.z-=.014
 if n=='Wrap':
  for h in o.data.splines[0].bezier_points:h.co.y*=1.09
b.data.objects['Compass.001'].data.materials[0]=cream
b.data.objects['Roll.001'].data.materials[0]=hide
group('08 Botanical detail')
for i in (-1,1):
 line('Midrib',[(4*i,-9,576),(34*i,-20,606),(66*i,-16,621),(98*i,-4,642,.1)],2,lime)
 for j in range(3):
  x=22+14*j
  line('Vein',[(x*i,-20,601+7*j),((x+12)*i,-19,614+7*j),((x+18)*i,-13,625+6*j,.15)],.95,lime)
group('09 Knit')
for j in range(2):
 for k in range(3):
  pts=[]
  for u in range(160):
   t=u*pi/80;z=296+j*25+10*cos(t+j*2)+6*sin(2*t)
   dz=(k-1)*9+2.1*sin(32*t+j)
   r=sqrt(21**2-dz**2)
   pts.append(((110+r)*cos(t),(107+r)*sin(t),z+dz))
  line('Cable',pts,1.7,thread,True)
group('10 Leatherwork')
for x,z,w,h,y in [(0,273,76,35,198),(0,172,51,35,204)]:
 line('Binding',[(x+w*a,y,z+h*d) for a,d in [(-1,0),(-.92,-.85),(0,-1),(.92,-.85),(1,0),(.92,.85),(0,1),(-.92,.85)]],5,hide,True)
 for i in range(-6,7):
  X=i*w/8
  line('Stitch',[(X-2,y+2,z-h+7),(X+2,y+2,z-h+7)],.85,thread)
box('Pocket lid',(0,209,186),(47,7,15),6,hide)
box('Clasp',(0,210,157),(12,5,19),4,hide)
ball('Stud',(0,218,179),(7,4,7),gold)
for i in (-1,1):
 box('Pocket lid',(i*105,132,198),(26,36,13),10,hide)
 ball('Rivet',(i*131,132,193),(4,7,7),gold)
for i in range(11):
 x=-64+i*8
 y=-117+(.006*(x+14)**2)
 for d in [-1,1]:line('Seam',[(x,y-11,204+.51*x+d*10),(x+4,y-11,206+.51*x+d*10)],.9,thread)
group('11 Navigation')
for i in range(32):
 t=i*pi/16
 line('Minute', [(-30+r*sin(t),-152,138+r*cos(t)) for r in [26 if i%4==0 else 29,32]],1,dark)
 if i%4==0:ball('Rose',(-30+12*sin(t),-155,138+12*cos(t)),(2.5,1,12),brown,t,.45)
ball('Pivot',(-30,-161,138),(5,3,5),gold)
group('12 Cartography')
R=b.data.objects['Roll'].rotation_euler.to_matrix()
def mark(ps,r=1):
 line('Trail',[tuple(R@V((32*sin(x/32),-32*cos(x/32),z))+V((139,-97,268))) for x,z in ps],r,dark)
mark([(-21,54),(-11,65),(-6,60),(1,72),(8,62),(14,67),(21,54)])
for j in range(13):
 z=48-6*j
 mark([(12*sin(u/10),u) for u in [z,z-3]],1.4)
for i in [-1,1]:mark([(-8*i,-43),(8*i,-28)],1.5)
for x in [-12,9]:
 for j in range(4):mark([(x-3-j,-54-5*j),(x,-48-5*j),(x+3+j,-54-5*j)],2)
 mark([(x,-52),(x,-76)],1.6)
# Keep decoration with each removable part.
for detail,base in [('08 Botanical detail','01 Bear'),('09 Knit','03 Scarf'),('10 Leatherwork','04 Backpack'),('11 Navigation','06 Compass'),('12 Cartography','07 Scroll'),('04b Pack hardware','04 Backpack')]:
 d=b.data.collections[detail];s.collection.children.unlink(d);b.data.collections[base].children.link(d)
group('05b Belt stitches')
for o in list(b.data.collections['10 Leatherwork'].objects):
 if o.name.startswith('Seam'):g.objects.link(o);b.data.collections['10 Leatherwork'].objects.unlink(o)
s.collection.children.unlink(g);b.data.collections['05 Belt'].children.link(g)
group('Leaves')
for o in list(b.data.collections['01 Bear'].objects):
 if o.name.startswith(('Leaf','Stem')):g.objects.link(o);b.data.collections['01 Bear'].objects.unlink(o)
d=b.data.collections['08 Botanical detail'];b.data.collections['01 Bear'].children.unlink(d);g.children.link(d)
for o in list(s.objects):
 n=o.name.split('.')[0]
 if n=='Blush':
  o.scale=(1.12,.36,1);o.location.y=-.118
 if n=='Leaf':o.rotation_euler.y*=.96
 if n=='Seam':o.location.y-=.005
 if n=='Harness':o.data.bevel_depth=.018
 if n=='Sash':
  for h in o.data.splines[0].bezier_points:h.radius=1.08
 if n=='Tongue':o.location.y+=.0015
 if n=='Loop':o.location.y+=.009
 if o.users_collection[0].name in ['06 Compass','11 Navigation'] and n!='Loop':o.location.y+=.009
 if o.type=='LIGHT':o.data.energy*=.48 if o.location.y>0 else .81
 if n=='Roll' and o.name=='Roll.002':o.scale=(.82,.82,1.005)
 if n in ['Head','Arm','Leg','Foot','Muzzle','Belly','Ear','Tail','Body']:
  q=o.modifiers.new('Soft outline','SUBSURF');q.levels=q.render_levels=2
  tex=b.data.textures.new('Nap','CLOUDS');tex.noise_scale=.004;tex.noise_depth=1
  q=o.modifiers.new('Short pile','DISPLACE');q.texture=tex;q.strength=.0013
for a in [cream,red,peach,pink,wool]:
 for node in a.node_tree.nodes:
  if node.type=='TEX_NOISE':node.inputs['Scale'].default_value=485
  if node.type=='BUMP':node.inputs['Strength'].default_value=.54
s.cycles.samples=12
s.world.use_nodes=True
w=s.world.node_tree
bg=w.nodes.get('Background');bg.inputs[0].default_value=(.54,.48,.42,1)
mix=w.nodes.new('ShaderNodeMixRGB');mix.inputs[1].default_value=(.54,.48,.42,1);mix.inputs[2].default_value=(2.2,1.88,1.59,1)
w.links.new(w.nodes.new('ShaderNodeLightPath').outputs[0],mix.inputs[0]);w.links.new(mix.outputs[0],bg.inputs[0])
s.view_settings.view_transform='Khronos PBR Neutral'
s.render.resolution_x=540;s.render.resolution_y=720
for j,t in enumerate([0,pi/2,pi,-.72]):
 c.location=(2*sin(t),-2*cos(t),.39);aim(c)
 s.render.filepath=str(root/f'color{j}.png')
 if not j:b.ops.wm.save_as_mainfile(filepath=str(root/'Explorer.blend'))
 b.ops.render.render(write_still=True)

