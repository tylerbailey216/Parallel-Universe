"""Editable gallery companion. Run Blender --background --python blender/build_gallery.py."""
import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(name,color,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*color,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=.5;return m
gold=material('Gallery antique gold',(.48,.30,.12),.7);green=material('Gallery green',(.07,.16,.12));wood=material('Dark oak',(.09,.045,.025));ivory=material('Old ivory',(.65,.62,.45));glass=material('Glass garden green',(.19,.35,.27));night=material('Nursery blue',(.10,.11,.20))
def box(name,loc,size,mat):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat);b=o.modifiers.new('Crafted edges','BEVEL');b.width=.015;b.segments=2;return o
box('Gallery wall',(4,1.3,3),(25,.25,10),green);box('Gallery floor',(4,-2,-.3),(25,10,.15),wood)
for x in range(-8,17,2):box('Wall moulding',(x,1.12,3),(.025,.06,10),gold)
for z in [.2,.6,4.8]:box('Dado moulding',(4,1.08,z),(25,.1,.055),gold)
for i,title in enumerate(['The Still Room','The Glass Garden','The Last Lullaby']):
 x=i*4
 box(title+' backing',(x,.8,2.5),(3.05,.2,2.7),wood)
 for w,h,t,y in [(3,2.6,.12,-.2),(2.78,2.38,.04,-.27),(3.15,2.75,.045,-.15)]:
  for z in [2.5-h/2,2.5+h/2]:box(title+' frame',(x,y,z),(w,.14,t),gold)
  for side in [-1,1]:box(title+' upright',(x+side*w/2,y,2.5),(t,.14,h),gold)
 for sx in [-1,1]:
  for sz in [-1,1]:
   o=box('Corner cartouche',(x+sx*1.45,-.3,2.5+sz*1.25),(.2,.08,.2),gold);o.rotation_euler.y=math.pi/4
   curve=bpy.data.curves.new('Gallery scroll','CURVE');curve.dimensions='3D';curve.bevel_depth=.018;curve.bevel_resolution=2;sp=curve.splines.new('POLY');sp.points.add(24)
   for k,p in enumerate(sp.points):
    a=k/24*math.pi*2.5;r=.02+k/24*.23;p.co=(x+sx*1.3+math.cos(a)*r,-.3,2.5+sz*1.13+math.sin(a)*r,1)
   o=bpy.data.objects.new('Gallery scroll',curve);bpy.context.collection.objects.link(o);o.data.materials.append(gold)
 box(title+' plaque',(x,-.1,.78),(.76,.08,.19),gold)
 if i==1:
  box('Conservatory glass',(x,.55,2.5),(2.56,.05,2.14),glass)
  for j in range(7):
   px=x-1.05+j*.35;h=.35+(j%3)*.17;box('Pot',(px,.1,1.57),(.21,.2,.22),wood);box('Stem',(px,.1,1.85+h/2),(.025,.03,h),green)
   for s in [-1,1]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.12,location=(px+s*.09,.1,1.95+h*.5));o=bpy.context.object;o.name='Leaf';o.scale=(1,.3,.45);o.data.materials.append(green)
 elif i==2:
  box('Nursery night',(x,.55,2.5),(2.56,.05,2.14),night);box('Crib',(x-.25,.05,1.85),(1.2,.65,.1),wood)
  for j in range(9):box('Crib rail',(x-.85+j*.14,-.28,2.07),(.025,.03,.48),ivory)
  bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=.24,location=(x+.58,.1,3.04));bpy.context.object.name='Moon';bpy.context.object.scale.y=.15;bpy.context.object.data.materials.append(ivory)
# Instance the editable room art inside its gallery frame.
with bpy.data.libraries.load(str(ROOT/'blender'/'still_room.blend'),link=False) as (source,target):target.objects=source.objects
collection=bpy.data.collections.new('Still Room miniature source')
for obj in target.objects:
 if obj and obj.type in {'MESH','CURVE'}:collection.objects.link(obj)
bpy.ops.object.collection_instance_add(collection=collection.name,location=(0,.25,1.7));bpy.context.object.name='Still Room portal miniature';bpy.context.object.scale=(.27,.27,.27)
bpy.ops.object.light_add(type='AREA',location=(-2,-5,7));bpy.context.object.data.energy=1600;bpy.context.object.data.size=7
bpy.ops.object.camera_add(location=(4,-13,3.2));camera=bpy.context.object;camera.rotation_euler=(Vector((4,0,2.3))-camera.location).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=camera
bpy.context.scene.world.color=(.12,.12,.12);bpy.context.scene.render.resolution_x=1080;bpy.context.scene.render.resolution_y=1920
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'gallery.blend'))
