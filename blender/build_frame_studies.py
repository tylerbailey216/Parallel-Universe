"""Editable frame kit matching the browser's raised moulding/leaf layout.
Run with Blender --background --python blender/build_frame_studies.py.
The browser uses src/frame-art.js; this kit is an editable companion art source.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)

def material(name,color,metal=.48):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 nodes=m.node_tree.nodes;links=m.node_tree.links;s=nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*color,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=.48
 noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=65
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.12;bump.inputs['Distance'].default_value=.015
 links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],s.inputs['Normal']);return m

def build(theme,offset,palette):
 collection=bpy.data.collections.new(theme+' frame');bpy.context.scene.collection.children.link(collection)
 mats=[material(theme+' '+label,color) for label,color in zip(['aged metal','dark recess','polished edge'],palette)]
 def link(o):
  for c in list(o.users_collection):c.objects.unlink(o)
  collection.objects.link(o);return o
 def P(x,y,z):return (offset+x,-z,y+2.6)
 def box(w,h,d,x,y,z,m):
  bpy.ops.mesh.primitive_cube_add(size=1,location=P(x,y,z));o=link(bpy.context.object);o.name='Stepped moulding';o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
  mod=o.modifiers.new('Soft worn edges','BEVEL');mod.width=.012;mod.segments=2
 def stem(points):
  c=bpy.data.curves.new('Raised scroll','CURVE');c.dimensions='3D';c.bevel_depth=.026;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(points)-1)
  for p,v in zip(s.points,points):p.co=(*P(*v),1)
  o=bpy.data.objects.new('Raised scroll',c);collection.objects.link(o);c.materials.append(mats[2])
 # One shared relief mesh, reused by the repeated leaves.
 vertices=[]
 for depth in [0,.06]:
  for i in range(16):
   a=i*math.tau/16;y=math.cos(a)*.5;x=math.sin(a)*.30*abs(math.sin(a))**.4;vertices.append((x,-depth,y))
 faces=[tuple(range(15,-1,-1)),tuple(range(16,32))]+[(i,(i+1)%16,(i+1)%16+16,i+16) for i in range(16)]
 mesh=bpy.data.meshes.new('Shared pointed leaf relief');mesh.from_pydata(vertices,[],faces);mesh.materials.append(mats[0])
 def leaf(x,y,a,s):
  o=bpy.data.objects.new('Carved leaf',mesh);collection.objects.link(o);o.location=P(x,y,1.79);o.rotation_euler.y=-a;o.scale=(s*.52,s*.7,s)
 for o,t,z,d,mi in [(0,.23,1.36,.45,0),(.075,.20,1.66,.09,1),(.19,.035,1.75,.07,2),(-.045,.032,1.75,.07,2),(.4,.065,1.51,.12,1)]:
  w=8.6+o*2;h=7+o*2
  for y in [1-h/2,1+h/2]:box(w,t,d,0,y,z,mats[mi])
  for x in [-w/2,w/2]:box(t,h,d,x,1,z,mats[mi])
 for side in [-1,1]:
  for j in range(23):leaf(side*4.38,-2.25+j*.285,side*(.65 if j%2 else -.65),.32)
  for j in range(27):leaf(-3.8+j*.29,1+side*3.57,side*(.9 if j%2 else -.9),.30)
 for sx in [-1,1]:
  for sy in [-1,1]:
   cx=sx*4.28;cy=1+sy*3.5
   for turn in [-1,1]:
    stem([(cx+sx*(math.cos(j/32*math.pi*2.4)*(.025+j/32*.32)+.1),cy+sy*turn*(math.sin(j/32*math.pi*2.4)*(.025+j/32*.32)+.12),1.84) for j in range(33)])
   for j in range(5):leaf(cx-sx*j*.13,cy+sy*.12,sx*sy*(.4+j*.22),.42);leaf(cx+sx*.10,cy-sy*j*.13,-sx*sy*(.4+j*.22),.42)
   stem([(sx*(.12+j/32*1.3),1+sy*(3.72+math.sin(j/32*math.pi)*.25),1.8) for j in range(33)])
   for j in range(6):leaf(sx*(.18+j*.19),1+sy*(3.78+math.sin(j/6*math.pi)*.25),sx*sy*(.5+j*.13),.4)
 if theme=='Lunar':
  stem([(.27*math.cos(a),4.93+.27*math.sin(a),1.8) for a in [math.pi*.28+j/32*math.pi*1.44 for j in range(33)]])
 else:leaf(0,4.98,0,.58)

build('Gilt',-11,[(.42,.25,.09),(.09,.055,.025),(.73,.49,.19)])
build('Botanical',0,[(.22,.32,.26),(.035,.075,.055),(.55,.56,.35)])
build('Lunar',11,[(.42,.25,.20),(.08,.05,.07),(.7,.55,.39)])
bpy.ops.object.light_add(type='AREA',location=(-8,-10,14));bpy.context.object.data.energy=2500;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=12
bpy.ops.object.camera_add(location=(0,-35,7));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,3.5))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=34;bpy.context.scene.camera=cam;bpy.context.scene.world.color=(.14,.16,.15)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'frame_studies.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/'frame_studies.glb'),export_format='GLB')
