"""Editable companion scene for The Glass Garden; runtime art is in src/garden.js."""
import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(name,color,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*color,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=.5 if metal else .8;return m
mint=material('Verdigris silver',(.42,.57,.45),.6);gold=material('Botanical brass',(.57,.4,.14),.7);terra=material('Terracotta',(.4,.19,.11));leaf=material('Laurel green',(.08,.23,.1));stone=material('Pale limestone',(.47,.51,.37));glass=material('Frosted green glass',(.5,.62,.38));soil=material('Soil',(.04,.04,.02));water=material('Still water',(.15,.34,.27),.4)
def box(name,loc,size,mat):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat);b=o.modifiers.new('Crafted edge','BEVEL');b.width=.018;b.segments=2;return o
def ball(name,loc,scale,mat):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=12,radius=1,location=loc);o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(mat);return o
def cylinder(name,loc,r,h,mat):
 bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=r*.8,radius2=r,depth=h,location=loc);o=bpy.context.object;o.name=name;o.data.materials.append(mat);return o
def curve(name,points,mat,width=.025):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=width;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(points)-1)
 for p,v in zip(s.points,points):p.co=(*v,1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat);return o
# Coordinate mapping keeps the browser and source room in the same dimensions.
def P(x,y,z):return (x,-z,y+2.25)
box('Garden backing',P(0,1,-3.1),(9.4,.2,8.5),mint);box('Frosted glass wall',P(0,.85,-2.8),(7.8,.15,6.4),glass);box('Tile foundation',P(0,-2.35,-.85),(7.8,4.2,.18),stone)
for x in [-3.5+i*.7 for i in range(11)]:
 for z in [-2.4+i*.7 for i in range(6)]:box('Limestone tile',P(x,-2.24,z),(.66,.66,.02),mint if round(x*10+z*10)%2==0 else stone)
for x in [-3.9,3.9]:box('Side glass',P(x,.85,-.8),(.13,4,6.4),glass)
for x in [-3.6+i*1.2 for i in range(7)]:
 box('Glass mullion',P(x,.85,-2.66),(.06,.1,6.1),mint);curve('Arched window',[P(x+math.cos(a)*.56,2.65+math.sin(a)*1.05,-2.63) for a in [i*math.pi/24 for i in range(25)]],mint,.035)
for y in [-1.3,.4,2.2]:box('Crossbar',P(0,y,-2.65),(7.7,.1,.05),mint)
for offset,t,depth in [(0,.22,.45),(.22,.07,.5),(-.19,.06,.48),(.34,.045,.3)]:
 w=8.6+offset*2;h=7+offset*2
 for y in [1-h/2,1+h/2]:box('Botanical frame',P(0,y,1.36),(w,depth,t),mint)
 for x in [-w/2,w/2]:box('Botanical upright',P(x,1,1.36),(t,depth,h),mint)
for x in [-4.2,4.2]:
 for y in [-2.4,4.4]:
  sx=-1 if x>0 else 1;sy=-1 if y>1 else 1;curve('Corner vine',[P(x+sx*.65,y,1.67),P(x+sx*.32,y+sy*.05,1.75),P(x+sx*.18,y+sy*.35,1.75),P(x,y+sy*.65,1.67)],gold,.035)
  for j in range(4):ball('Silver leaf',P(x+sx*(.1+j*.13),y+sy*(.5-j*.12),1.72),(.072,.03,.19),mint)
def plant(x,y,z,h):
 cylinder('Terracotta pot',P(x,y+.24,z),.32,.48,terra);cylinder('Pot soil',P(x,y+.49,z),.28,.025,soil);curve('Stem',[P(x,y+.45,z),P(x-.1,y+h*.65,z),P(x+.07,y+h,z)],leaf)
 bpy.ops.mesh.primitive_torus_add(major_radius=.305,minor_radius=.035,major_segments=24,minor_segments=6,location=P(x,y+.47,z));bpy.context.object.name='Rolled terracotta rim';bpy.context.object.data.materials.append(terra)
 for j in range(8):
  sign=1 if j%2 else -1;angle=sign*(.95+(j%3)*.09);length=.35+(j%3)*.045;py=.58+j*max(.025,(h-.65)/7);vertices=[];faces=[]
  for row in range(9):
   t=row/8
   for col in range(3):
    u=col-1;lx=u*math.sin(math.pi*t)*.23*length*.85;ly=t*length;lz=math.sin(math.pi*t)*(.055+(1-abs(u))*.07)*length
    vertices.append(P(x-.025+lx*math.cos(angle)-ly*math.sin(angle),y+py+lx*math.sin(angle)+ly*math.cos(angle),z+(j%3-1)*.045+lz))
  for row in range(8):
   for col in range(2):
    a=row*3+col;faces.extend([(a,a+3,a+1),(a+1,a+3,a+4)])
  mesh=bpy.data.meshes.new('Folded laurel blade');mesh.from_pydata(vertices,[],faces);o=bpy.data.objects.new('Sculpted laurel leaf',mesh);bpy.context.collection.objects.link(o);mesh.materials.append(leaf)
  solid=o.modifiers.new('Leaf thickness','SOLIDIFY');solid.thickness=.004
box('Planting bench',P(-.8,-.65,-1.05),(4.2,1.1,.14),mint)
for x in [-2.65,1.05]:
 for z in [-1.4,-.7]:box('Bench leg',P(x,-1.47,z),(.09,.09,1.5),mint)
for j in range(5):plant(-2.35+j*.8,-.57,-1.1,.8+(j%3)*.25)
plant(-3,-2.2,-1.7,2.2);plant(3.25,-2.2,-1.7,2.7)
cylinder('Occluding planter',P(2.54,-1.82,.2),.19,.72,terra);box('Hanging botanical label',P(-2.7,2.5,.2),(.32,.14,.7),mint);curve('Label chain',[P(-2.7,2.85,.2),P(-2.7,4,.2)],gold,.012)
box('Seed shelf',P(2.05,2.55,-1.9),(1.25,.65,.1),mint)
cylinder('Fountain rim',P(-.1,-2.08,.3),.65,.2,stone);cylinder('Fountain water',P(-.1,-1.97,.3),.49,.015,water);cylinder('Fountain stem',P(-.1,-1.74,.3),.12,.5,stone);ball('Fountain finial',P(-.1,-1.43,.3),(.18,.18,.18),stone)
for name,pos in [('Amber beetle',(-.8,-.43,-.48)),('Silver snail',(2.8,-1.85,-1.8)),('Glass feather',(-3,2.5,-1.9)),('Clockwork seed',(2.05,2.76,-1.65)),('Fallen star',(1.12,-2.04,.6))]:ball('FIND_'+name,P(*pos),(.12,.08,.15),gold)
box('Specimen plaque',P(-.65,2.85,-2.45),(1.9,.05,.56),mint)
for i,label in enumerate(['MOON','LEAF','SUN']):
 box('Botanical tag '+label,P(-1.1+i*1.1,1.55,-1.95),(.52,.12,.48),mint)
 bpy.ops.object.text_add(location=P(-1.3+i*1.1,1.5,-1.87),rotation=(math.pi/2,0,0));bpy.context.object.data.body=label;bpy.context.object.data.size=.11;bpy.context.object.data.materials.append(gold)
bpy.ops.object.text_add(location=P(-1.45,2.8,-2.40),rotation=(math.pi/2,0,0));bpy.context.object.data.body='SUN   LEAF   MOON';bpy.context.object.data.size=.16;bpy.context.object.data.materials.append(gold)
ball('Specimen cover',P(2.05,2.83,-1.65),(.25,.25,.325),glass)
bpy.ops.object.light_add(type='AREA',location=(-4,-7,9));bpy.context.object.data.energy=1600;bpy.context.object.data.size=6
bpy.ops.object.camera_add(location=(0,-17,4));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,3.25))-cam.location).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=cam;bpy.context.scene.world.color=(.25,.3,.2)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'glass_garden.blend'));bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/'glass_garden.glb'),export_format='GLB')
