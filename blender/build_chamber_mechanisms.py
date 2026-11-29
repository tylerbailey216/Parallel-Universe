"""Editable companion mechanism kit for the three linked chamber rounds.
Runtime logic and placement: src/rounds.js. Objects retain separate names for art refinement.
"""
import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
layouts={
 'Still':{'color':(.06,.04,.025),'controls':[(.25,-.85,.13),(.55,-.44,-.975),(-1.7,-1.9,-.68),(-1.1424,1.7416,-2.31)],'covers':[(.25,-.83,-.03),(-3.38,2.7,-1.9),(-1.7,-1.9,-1),(2.63,2.65,-1.75)]},
 'Garden':{'color':(.09,.14,.08),'controls':[(2.8,-1.85,-1.5),(-2.7,2.5,.32),None,(1.12,-2.04,.85)],'covers':[(2.8,-1.85,-1.8),(-3,2.5,-1.9),None,(1.12,-2.04,.6)]},
 'Nursery':{'color':(.11,.08,.13),'controls':[(2.95,-1.7,-1.3),(-2.7,2.3,.32),(-2.36,-.25,.32),None],'covers':[(2.95,-1.7,-1.6),(-3,2.5,-1.9),(-1.8,-2.04,.55),None]}
}
for index,(name,data) in enumerate(layouts.items()):
 collection=bpy.data.collections.new(name+' linked mechanisms');bpy.context.scene.collection.children.link(collection);offset=(index-1)*11
 material=bpy.data.materials.new(name+' aged finish');material.diffuse_color=(*data['color'],1);material.use_nodes=True;s=material.node_tree.nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*data['color'],1);s.inputs['Roughness'].default_value=.8;s.inputs['Metallic'].default_value=.16
 def P(p):return (p[0]+offset,-p[2],p[1]+2.6)
 def box(label,p,size):
  bpy.ops.mesh.primitive_cube_add(size=1,location=P(p));o=bpy.context.object;o.name=name+' '+label;o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material)
  for c in list(o.users_collection):c.objects.unlink(o)
  collection.objects.link(o);bevel=o.modifiers.new('Worn edge','BEVEL');bevel.width=.012;bevel.segments=2;return o
 for i,p in enumerate(data['controls']):
  if p:box('action point '+str(i+2),p,(.54,.36,.09))
 for i,p in enumerate(data['covers']):
  if p:box('sliding cover '+str(i+2),(p[0],p[1],p[2]+.22),(.48,.34,.07))
 box('five-mark frame latch',(0,-2.56,1.99),(1.15,.27,.09))
 bpy.ops.object.text_add(location=P((-.45,-2.56,2.05)),rotation=(math.pi/2,0,0));bpy.context.object.name=name+' latch inscription';bpy.context.object.data.body='1 2 3 4 5';bpy.context.object.data.size=.14
bpy.ops.object.light_add(type='AREA',location=(-5,-9,10));bpy.context.object.data.energy=1600;bpy.context.object.data.size=10
bpy.ops.object.camera_add(location=(0,-30,6));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,3))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=33;bpy.context.scene.camera=cam
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'chamber_mechanisms.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/'chamber_mechanisms.glb'),export_format='GLB')
