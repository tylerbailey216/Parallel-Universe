"""Editable, beveled detail kit for the three existing browser chambers.
Run with Blender --background --python blender/build_prop_details.py.
"""
import bpy,math,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palettes={
 'still-room':{'wood':('#442b20',.0),'brass':('#a78b50',.65),'ink':('#252b28',0),'paper':('#b6ac8b',0)},
 'glass-garden':{'wood':('#638879',0),'brass':('#9e9570',.45),'ink':('#34463a',0),'paper':('#b3b99d',0)},
 'last-lullaby':{'wood':('#715249',0),'brass':('#b79b73',.55),'ink':('#51495b',0),'paper':('#c6bea9',0)}}
records=[];materials={}
for index,(room,palette) in enumerate(palettes.items()):
 offset=(index-1)*11;collection=bpy.data.collections.new(room+' crafted details');bpy.context.scene.collection.children.link(collection)
 def material(kind):
  key=room+' '+kind
  if key not in materials:
   color,metal=palette[kind];rgb=tuple(int(color[i:i+2],16)/255 for i in (1,3,5));mat=bpy.data.materials.new(key);mat.diffuse_color=(*rgb,1);mat.use_nodes=True;s=mat.node_tree.nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=.48 if metal else .9;materials[key]=mat
  return materials[key]
 def point(p):return (p[0]+offset,-p[2],p[1])
 def finish(obj,name,kind):
  obj.name=name;obj.data.materials.append(material(kind))
  for c in list(obj.users_collection):c.objects.unlink(obj)
  collection.objects.link(obj);records.append((room,offset,kind,obj));return obj
 def box(name,p,size,kind,angle=0):
  bpy.ops.mesh.primitive_cube_add(size=1,location=point(p));o=bpy.context.object;o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.y=-angle
  mod=o.modifiers.new('Worn crafted edge','BEVEL');mod.width=min(.012,min(size)*.18);mod.segments=2;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');return finish(o,name,kind)
 def ball(name,p,scale,kind):
  bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1,location=point(p));o=bpy.context.object;o.scale=(scale[0],scale[2],scale[1]);return finish(o,name,kind)
 def tube(name,points,radius,kind):
  curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.bevel_depth=radius;curve.bevel_resolution=1;spline=curve.splines.new('POLY');spline.points.add(len(points)-1)
  for p,xyz in zip(spline.points,points):p.co=(*point(xyz),1)
  o=bpy.data.objects.new(name,curve);collection.objects.link(o);o.data.materials.append(material(kind));records.append((room,offset,kind,o));return o
 def ring(name,p,r,thickness,kind,flat=False):
  points=[]
  for i in range(49):
   a=i*math.tau/48;points.append((p[0]+r*math.cos(a),p[1]+(0 if flat else r*math.sin(a)),p[2]+(r*math.sin(a) if flat else 0)))
  tube(name,points,thickness,kind)
 if room=='still-room':
  for i in range(12):
   a=i*math.tau/12;box('Clock engraved hour '+str(i or 12),(.55+.208*math.sin(a),-.08+.208*math.cos(a),-.928),(.009,.035 if i%3==0 else .02,.005),'ink',-a)
  box('Clock stepped foot',(.55,-.575,-1.12),(.96,.07,.34),'wood');box('Clock cornice',(.55,.275,-1.12),(.88,.055,.30),'wood')
  for x in [.22,.88]:ball('Clock case pin',(x,-.44,-.987),(.012,.012,.008),'brass')
  # A small inkwell and feather sit behind the loose papers, away from the key.
  box('Faceted inkwell',(-.98,-.455,-1.02),(.15,.15,.13),'ink');ring('Inkwell brass lip',(-.98,-.372,-1.02),.047,.009,'brass',True)
  tube('Quill shaft',[(-.98,-.36,-1.02),(-.94,-.16,-1.06),(-.84,.04,-1.08)],.008,'paper')
  for i in range(6):
   y=-.19+i*.034;x=-.94+i*.017;tube('Quill vane',[(x-.035,y+.055,-1.08),(x,y,-1.07),(x+.045,y+.035,-1.08)],.008,'paper')
  for i in range(4):box('Letter ink line',(-.58,-.448,-.79+i*.045),(.21-(i%2)*.045,.003,.006),'ink')
 if room=='glass-garden':
  box('Bench joined apron',(-.8,-.82,-1.05),(4.04,.19,.92),'wood')
  for x in [-2.35,.85]:
   box('Plant marker stem',(x,-.43,-.68),(.018,.25,.018),'brass');box('Plant marker face',(x,-.30,-.68),(.19,.09,.025),'paper')
   for y in [-.28,-.31]:box('Plant marker ruled line',(x,y,-.663),(.11,.005,.005),'ink')
  ring('Fountain rolled rim',(-.1,-1.97,.3),.595,.025,'paper',True);ring('Fountain collar',(-.1,-1.51,.3),.145,.018,'brass',True)
  for x in [-2.65,1.05]:
   for z in [-1.4,-.7]:box('Bench leg collar',(x,-.98,z),(.13,.045,.13),'brass')
 if room=='last-lullaby':
  tube('Mattress stitched piping',[(-2.19,-1.265,-1.13),(.39,-1.265,-1.13),(.42,-1.265,-1.10),(.42,-1.265,.02),(.39,-1.265,.05),(-2.19,-1.265,.05),(-2.22,-1.265,.02),(-2.22,-1.265,-1.10),(-2.19,-1.265,-1.13)],.012,'paper')
  for i in range(17):box('Mattress short stitch',(-2.12+i*.145,-1.262,.038),(.008,.006,.035),'ink')
  for x in [-2.36,.56]:
   for z in [-1.25,.2]:ring('Crib spindle collar',(x,-.59,z),.055,.012,'brass',True)
  for x in [1.42,2.38]:box('Chest lid hinge',(x,-1.00,-1.49),(.17,.08,.045),'brass')
  for x in [1.18,2.62]:
   for y in [-1.23,-2.01]:ball('Chest nail',(x,y,-.515),(.015,.015,.009),'brass')
  for x in [1.22,2.58]:box('Chest inlay upright',(x,-1.62,-.518),(.012,.68,.009),'brass')
  for y in [-1.28,-1.96]:box('Chest inlay rail',(1.9,y,-.518),(1.36,.012,.009),'brass')
  for j in range(12):
   a=j*math.tau/12;pts=[]
   for i in range(9):
    t=.22+i*(math.pi-.44)/8;r=.343*math.sin(t);pts.append((1.65+r*math.cos(a),-.05+.225*math.cos(t),-1+r*math.sin(a)))
   tube('Lamp shade seam',pts,.004,'brass')
bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get();runtime=[]
for room,offset,kind,obj in records:
 evaluated=obj.evaluated_get(deps);mesh=evaluated.to_mesh();mesh.calc_loop_triangles();positions=[];normals=[];nm=obj.matrix_world.to_3x3().inverted().transposed()
 for tri in mesh.loop_triangles:
  for vi in tri.vertices:
   v=obj.matrix_world@mesh.vertices[vi].co;n=nm@mesh.vertices[vi].normal;positions.extend([round(v.x-offset,5),round(v.z,5),round(-v.y,5)]);normals.extend([round(n.x,5),round(n.z,5),round(-n.y,5)])
 color,metal=palettes[room][kind];runtime.append(dict(room=room,name=obj.name,color=color,metalness=metal,kind=kind,positions=positions,normals=normals));evaluated.to_mesh_clear()
(ROOT/'assets'/'prop-details.json').write_text(json.dumps(runtime,separators=(',',':')))
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'prop_details.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/'prop_details.glb'),export_format='GLB')
print('EXPORTED',len(records),'crafted details')
