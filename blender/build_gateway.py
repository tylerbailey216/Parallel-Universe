"""Build true 3D landscape/portrait entrance rooms, based on the two supplied artworks."""
import bpy,math,json
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
materials={};records=[]
for name,color,metal in [('plaster',(.105,.108,.101),0),('floor',(.16,.15,.13),0),('bronze',(.19,.16,.11),.65),('edge',(.34,.29,.20),.6),('recess',(.065,.062,.052),.4),('steel',(.19,.20,.18),.7),('seat',(.15,.16,.145),.2),('lamp',(.7,.68,.58),.3)]:
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF');s.inputs['Base Color'].default_value=(*color,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=.55 if metal else .95;materials[name]=(m,color,metal)
def point(p):return (p[0]+offset,-p[2],p[1])
def register(o,name,kind):o.name=profile+' '+name;o.data.materials.append(materials[kind][0]);records.append((profile,offset,kind,o));return o
def box(name,p,size,kind,bevel=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=point(p));o=bpy.context.object;o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:mod=o.modifiers.new('Crafted edge','BEVEL');mod.width=bevel;mod.segments=3;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return register(o,name,kind)
def tube(name,pts,r,kind):
 curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.bevel_depth=r;curve.bevel_resolution=2;sp=curve.splines.new('POLY');sp.points.add(len(pts)-1)
 for v,p in zip(sp.points,pts):v.co=(*point(p),1)
 o=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(o);return register(o,name,kind)
for profile,w,h,offset in [('desktop',8.4,5.2,0),('mobile',4.3,7.2,14)]:
 bottom=-h/2;top=h/2
 box('back wall',(0,0,-2.7),(w,h,.18),'plaster');box('floor',(0,bottom,-.6),(w,.16,4.2),'floor');box('ceiling',(0,top,-.6),(w,.16,4.2),'plaster')
 for side in [-1,1]:
  x=side*w/2;box('side wall',(x,0,-.6),(.16,h,4.2),'plaster')
  # Empty door recess and tangible trim; no separate moving photographic layers.
  doorX=side*(w/2-.10)
  box('door recess',(doorX,bottom+1.2,-1),(.035,2.4,1.15),'recess',.005)
  for z in [-1.62,-.38]:box('door jamb',(doorX-side*.04,bottom+1.25,z),(.08,2.5,.09),'floor')
  box('door lintel',(doorX-side*.04,bottom+2.5,-1),(.08,.10,1.34),'floor')
 for inset,thick,depth,kind in [(0,.20,1.50,'bronze'),(.15,.055,1.60,'edge'),(-.14,.055,1.61,'edge'),(.26,.09,1.43,'recess')]:
  ww=w+inset*2;hh=h+inset*2
  for y in [-hh/2,hh/2]:box('stepped frame rail',(0,y,depth),(ww+.2,thick,.22),kind)
  for x in [-ww/2,ww/2]:box('stepped frame upright',(x,0,depth),(thick,hh,.22),kind)
 for sx in [-1,1]:
  for sy in [-1,1]:
   cx=sx*(w/2-.05);cy=sy*(h/2-.05)
   for spiral in range(2):
    pts=[]
    for i in range(49):
     t=i/48;a=t*math.pi*3;r=.025+t*.25
     pts.append((cx-sx*.12+sx*math.cos(a)*r,cy-sy*.12+sy*math.sin(a)*r,1.75+spiral*.03))
    tube('acanthus scroll',pts,.022,'edge')
    for i in range(12,45,8):
     p=pts[i];leaf=box('carved leaf',(p[0],p[1],p[2]),(.07,.15,.06),'bronze',.03);leaf.rotation_euler.y=i*.14
 for sy in [-1,1]:
  for j in range(-3,4):
   leaf=box('central fan leaf',(j*.10,sy*(h/2+.10+(.18-abs(j)*.04)),1.73),(.09,.28,.07),'edge',.04);leaf.rotation_euler.y=j*.17
 # Folding chair, fixed in place; tubular legs and back rails have real depth.
 floor=bottom+.10;seatY=floor+.65
 box('folding chair seat',(0,seatY,-.05),(.70,.07,.66),'seat',.055)
 box('folding chair back',(0,seatY+.55,-.39),(.67,.50,.07),'seat',.055)
 for side in [-1,1]:
  x=side*.34
  tube('chair front leg',[(x,floor,.36),(x,seatY,.12),(x,seatY+.84,-.43)],.023,'steel')
  tube('chair rear leg',[(x,floor,-.57),(x,seatY,.18)],.023,'steel')
 tube('chair rear cross brace',[(-.34,floor+.2,-.47),(.34,floor+.2,-.47)],.018,'steel')
 box('ceiling light',(0,top-.12,-.4),(.48,.09,.36),'lamp',.055)
bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get();runtime=[]
for profile,offset,kind,obj in records:
 evaluated=obj.evaluated_get(deps);mesh=evaluated.to_mesh();mesh.calc_loop_triangles();positions=[];normals=[];nm=obj.matrix_world.to_3x3().inverted().transposed()
 for tri in mesh.loop_triangles:
  for vi in tri.vertices:
   v=obj.matrix_world@mesh.vertices[vi].co;n=nm@mesh.vertices[vi].normal;positions.extend([round(v.x-offset,5),round(v.z,5),round(-v.y,5)]);normals.extend([round(n.x,5),round(n.z,5),round(-n.y,5)])
 _,color,metal=materials[kind];runtime.append(dict(profile=profile,name=obj.name,color=list(color),metalness=metal,kind=kind,positions=positions,normals=normals));evaluated.to_mesh_clear()
(ROOT/'assets'/'gateway-geometry.json').write_text(json.dumps(runtime,separators=(',',':')))
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'gateway.blend'))
print('EXPORTED',len(records),'gateway parts in two responsive compositions')
