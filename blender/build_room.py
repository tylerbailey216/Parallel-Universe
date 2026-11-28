"""Run: blender --background --python blender/build_room.py
Creates an editable companion blockout and exports GLB for future art passes.
"""
import bpy, math, os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def material(name, color, metallic=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    s=m.node_tree.nodes.get('Principled BSDF'); s.inputs['Base Color'].default_value=(*color,1); s.inputs['Metallic'].default_value=metallic; s.inputs['Roughness'].default_value=.4 if metallic else .8
    return m
gold=material('Antique gilding',(.55,.32,.09),.7); wood=material('Walnut',(.14,.065,.035)); wall=material('Faded verdigris',(.10,.19,.13)); velvet=material('Oxblood velvet',(.19,.035,.035))
def cube(name, loc, scale, mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(mat)
    bevel=o.modifiers.new('Soft crafted edges','BEVEL'); bevel.width=.035; bevel.segments=3; o.modifiers.new('Weighted normals','WEIGHTED_NORMAL'); return o
cube('Floor',(0,0,0),(8,4,.15),wood); cube('Wallpaper',(0,2,3),(8,.15,6),wall)
for x in [-4,4]: cube('Side wall',(x,0,3),(.15,4,6),wall)
for offset,width in [(0,.24),(.22,.08),(-.2,.07)]:
    w=8.5+offset*2; h=6.5+offset*2
    for z in [-.25-offset,6.25+offset]:cube('Frame horizontal',(0,-2.1,z),(w,width,.25),gold)
    for x in [-w/2,w/2]:cube('Frame upright',(x,-2.1,3),(.25,width,h),gold)
def scroll(cx,cz,sx,sz,scale=1):
    curve=bpy.data.curves.new('Carved scroll','CURVE');curve.dimensions='3D';curve.bevel_depth=.025;curve.bevel_resolution=3
    spline=curve.splines.new('POLY');spline.points.add(48)
    for i,point in enumerate(spline.points):
        t=i/48;a=t*math.pi*3;r=.04+t*.43
        point.co=(cx+math.cos(a)*r*sx*scale,-2.3,cz+math.sin(a)*r*sz*scale,1)
    o=bpy.data.objects.new('Acanthus scroll',curve);bpy.context.collection.objects.link(o);o.data.materials.append(gold)
    for i in range(14,45,6):
        point=spline.points[i].co;bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.12,location=point[:3]);leaf=bpy.context.object;leaf.name='Carved leaf';leaf.scale=(.43,.32,1.5);leaf.rotation_euler.y=i*.16*sx*sz;leaf.data.materials.append(gold)
for x in [-4.2,4.2]:
    for z in [-.2,6.2]:
        sx=-1 if x>0 else 1;sz=-1 if z>3 else 1
        o=cube('Corner cartouche',(x,-2.2,z),(.55,.12,.55),gold);o.rotation_euler.y=math.pi/4
        scroll(x+sx*.27,z+sz*.25,sx,sz,.85);scroll(x+sx*.67,z,sx,-sz,.65);scroll(x,z+sz*.67,-sx,sz,.65)
for sign in [-1,1]:scroll(sign*.42,6.45,sign,1,.8);scroll(sign*.42,-.45,sign,-1,.65)
cube('Desk top',(-.6,.5,1.6),(3.5,1.3,.16),wood)
for x in [-2.1,.9]:
    for y in [0,1]:cube('Desk turned leg',(x,y,.8),(.12,.12,1.6),wood)
for x in [1.8,3.6]:cube('Bookcase side',(x,1.65,2),(.12,.7,4),wood)
for z in [.1,1.1,2.2,3.3,4]:cube('Bookcase shelf',(2.7,1.65,z),(1.9,.8,.12),gold)
for z in [.6,1.7,2.8,3.7]:
    for i in range(7):cube('Book',(2.02+i*.22,1.55,z),(.15,.4,.6+(i%3)*.08),[wood,velvet,wall][i%3])
cube('Chair seat',(-.5,-.9,1),(1.1,1,.2),velvet);cube('Chair back',(-.5,-1.3,1.7),(1.1,.16,1.2),velvet)
for x in [-1,0]:
    for y in [-1.3,-.5]:cube('Chair leg',(x,y,.5),(.07,.07,1),wood)
for name,loc in [('Brass key',(-.8,.1,1.75)),('Crimson heart',(3.4,1.4,1.3)),('Wandering moth',(-3.6,.8,4.8)),('Glass eye',(-1.7,.7,.3)),('Little moon',(2.6,1.5,4.3))]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.12,location=loc);o=bpy.context.object;o.name='FIND_'+name;o.data.materials.append(gold)
bpy.ops.object.light_add(type='AREA', location=(-3,-4,7));bpy.context.object.data.energy=1100;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=5
bpy.ops.object.camera_add(location=(0,-15,7));cam=bpy.context.object;cam.rotation_euler=(math.radians(75),0,0);bpy.context.scene.camera=cam
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.world.color=(.14,.14,.14)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'still_room.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/'still_room.glb'),export_format='GLB')
