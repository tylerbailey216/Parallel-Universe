"""Editable 2.5D photographic gateway layers; live random effects run in gateway.js."""
import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def layer(name,file,w,h,x,y,z,alpha=False):
 image=bpy.data.images.load(str(ROOT/'assets'/file));image.pack();mat=bpy.data.materials.new(name);mat.use_nodes=True;nodes=mat.node_tree.nodes;nodes.clear();out=nodes.new('ShaderNodeOutputMaterial');shader=nodes.new('ShaderNodeBsdfPrincipled');tex=nodes.new('ShaderNodeTexImage');tex.image=image
 mat.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color']);mat.node_tree.links.new(tex.outputs['Color'],shader.inputs['Emission Color']);shader.inputs['Emission Strength'].default_value=.8;shader.inputs['Roughness'].default_value=1
 if alpha:
  mat.node_tree.links.new(tex.outputs['Alpha'],shader.inputs['Alpha'])
  if hasattr(mat,'surface_render_method'):mat.surface_render_method='DITHERED'
 mat.node_tree.links.new(shader.outputs['BSDF'],out.inputs['Surface'])
 mesh=bpy.data.meshes.new(name);mesh.from_pydata([(x-w/2,-z,y-h/2),(x+w/2,-z,y-h/2),(x+w/2,-z,y+h/2),(x-w/2,-z,y+h/2)],[],[(0,1,2,3)]);uv=mesh.uv_layers.new()
 for loop,xy in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):loop.uv=xy
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);mesh.materials.append(mat);return obj
layer('Empty photographic room','gateway-room.png',14.66,8.25,0,0,-2)
layer('Foreground chair - alpha cutout','gateway-chair.png',1.13,1.72,0,-.52,.1,True)
bpy.ops.object.camera_add(location=(0,-9.2,.03));cam=bpy.context.object;cam.rotation_euler=(Vector((0,2,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='PERSP';cam.data.lens_unit='FOV';cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=24;cam.data.lens=24/(2*math.tan(math.radians(37)/2));bpy.context.scene.camera=cam
bpy.context.scene.render.resolution_x=1920;bpy.context.scene.render.resolution_y=1080;bpy.context.scene.render.resolution_percentage=100
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'gateway.blend'))
