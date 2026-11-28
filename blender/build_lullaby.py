"""Editable Last Lullaby companion scene; runtime art is in src/lullaby.js."""
import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(name,color,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*color,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=.45 if metal else .8;return m
ivory=material('Old ivory',(.58,.54,.43));rose=material('Rose gold',(.43,.27,.2),.65);wood=material('Walnut nursery',(.22,.12,.1));blue=material('Moonlit blue',(.16,.22,.34));velvet=material('Faded lilac',(.27,.2,.32));night=material('Night glass',(.04,.08,.16));gold=material('Brass stars',(.55,.43,.21),.65)
def P(x,y,z):return (x,-z,y+2.25)
def box(name,loc,size,mat):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat);b=o.modifiers.new('Soft crafted edge','BEVEL');b.width=.018;b.segments=2;return o
def ball(name,loc,scale,mat):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=12,radius=1,location=loc);o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(mat);return o
def curve(name,points,mat,width=.025):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=width;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(points)-1)
 for p,v in zip(s.points,points):p.co=(*v,1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat);return o
box('Nursery backing',P(0,1,-3.1),(9.4,.2,8.5),night);box('Nursery wall',P(0,.85,-2.8),(7.8,.15,6.4),blue);box('Walnut floor',P(0,-2.35,-.85),(7.8,4.2,.18),wood)
for x in [-3.9,3.9]:box('Side wall',P(x,.85,-.8),(.13,4,6.4),blue)
box('Ceiling',P(0,4,-.8),(7.8,4,.13),night)
for offset,t,depth in [(0,.23,.45),(.22,.07,.5),(-.19,.06,.48),(.34,.045,.3)]:
 w=8.6+offset*2;h=7+offset*2
 for y in [1-h/2,1+h/2]:box('Rose frame',P(0,y,1.36),(w,depth,t),rose)
 for x in [-w/2,w/2]:box('Rose upright',P(x,1,1.36),(t,depth,h),rose)
for x in [-4.2,4.2]:
 for y in [-2.4,4.4]:
  sx=-1 if x>0 else 1;sy=-1 if y>1 else 1;curve('Frame flourish',[P(x+sx*.6,y,1.7),P(x+sx*.16,y+sy*.12,1.76),P(x+sx*.12,y+sy*.6,1.7)],gold,.035)
box('Window surround',P(-.8,2,-2.61),(2.55,.1,2.75),ivory);box('Night glass',P(-.8,2,-2.53),(2.37,.05,2.57),night);box('Window mullion',P(-.8,2,-2.46),(.045,.07,2.55),ivory);box('Window crossbar',P(-.8,2,-2.46),(2.35,.07,.045),ivory)
ball('Moon',P(-.28,2.65,-2.43),(.35,.045,.35),ivory)
for x in [-2.45,.8]:
 for j in range(4):box('Lilac curtain',P(x+j*.15,2,-2.27),(.17,.13,3.15),velvet)
box('Projecting curtain',P(-2.7,2.95,.2),(.3,.16,2.2),velvet)
box('Crib frame',P(-.9,-1.5,-.55),(2.9,1.45,.18),ivory);box('Crib mattress',P(-.9,-1.34,-.55),(2.7,1.25,.13),velvet)
for x in [-2.36,.56]:
 for z in [-1.25,.2]:box('Crib post',P(x,-1.25,z),(.085,.085,1.9),ivory);ball('Post finial',P(x,-.25,z),(.1,.1,.1),gold)
for z in [-1.25,.2]:
 for j in range(13):box('Crib spindle',P(-2.2+j*.22,-.93,z),(.035,.035,.83),ivory)
 box('Crib top rail',P(-.9,-.5,z),(2.9,.075,.075),ivory)
box('Nursery rug',P(-.55,-2.22,-.05),(3.8,2.15,.025),velvet);box('Toy chest',P(1.9,-1.62,-1),(1.6,.95,1.1),wood);box('Chest lid',P(1.9,-1,-1),(1.7,1.05,.12),rose)
box('Cabinet back',P(3.05,-.1,-2.25),(1.3,.14,4.2),wood);box('Cabinet post',P(2.7,-.05,.25),(.3,.32,4.3),ivory);box('Cabinet cornice',P(3.05,2.1,-1),(1.3,2.5,.12),rose)
box('Lamp stem',P(1.65,-.5,-1),(.035,.035,.72),gold);ball('Lamp shade',P(1.65,-.05,-1),(.34,.34,.22),ivory)
curve('Mobile crossbar',[P(-.35,2.8,-1),P(.25,3,-1),P(.85,2.8,-1)],rose);curve('Mobile suspension',[P(.25,3.75,-1),P(.25,3,-1)],gold,.012)
for j in range(3):
 x=j*.5-.25;y=2.37-(j%2)*.12;curve('Mobile thread',[P(x,2.83,-1),P(x,y,-1)],gold,.01);ball('Hanging mobile bird',P(x,y,-1),(.135,.025,.063),ivory)
box('Mobile bird beak',P(-.09,2.37,-1),(.08,.025,.035),gold);curve('Mobile bird wing',[P(-.27,2.4,-.97),P(-.35,2.54,-.97),P(-.17,2.43,-.97)],ivory,.025)
for name,pos in [('Music-box key',(1.15,-.82,-.4)),('Porcelain button',(2.95,-1.7,-1.6)),('Paper bird',(-3,2.5,-1.9)),('Tiny slipper',(-1.8,-2.04,.55)),('Unwinding moon',(2.05,-.49,-.37))]:ball('FIND_'+name,P(*pos),(.12,.08,.15),gold)
box('Moon-marked music box',P(2.05,-.72,-.37),(.67,.48,.28),rose)
box('Music box lid',P(2.05,-.58,-.37),(.72,.52,.055),gold)
bpy.ops.object.text_add(location=P(1.85,-.76,-.11),rotation=(math.pi/2,0,0));bpy.context.object.data.body='MOON';bpy.context.object.data.size=.12;bpy.context.object.data.materials.append(ivory)
bpy.ops.object.light_add(type='AREA',location=(-4,-7,9));bpy.context.object.data.energy=1100;bpy.context.object.data.color=(.7,.8,1);bpy.context.object.data.size=6
bpy.ops.object.light_add(type='POINT',location=P(1.5,.6,-.6));bpy.context.object.data.energy=40;bpy.context.object.data.color=(1,.65,.3)
bpy.ops.object.camera_add(location=(0,-17,4));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,3.25))-cam.location).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=cam;bpy.context.scene.world.color=(.12,.15,.23)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'last_lullaby.blend'));bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/'last_lullaby.glb'),export_format='GLB')
