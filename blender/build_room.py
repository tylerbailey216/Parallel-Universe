"""Run: blender --background --python blender/build_room.py
Creates an editable companion blockout and exports GLB for future art passes.
"""
import bpy, math, os, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def material(name, color, metallic=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    s=m.node_tree.nodes.get('Principled BSDF'); s.inputs['Base Color'].default_value=(*color,1); s.inputs['Metallic'].default_value=metallic; s.inputs['Roughness'].default_value=.4 if metallic else .8
    return m
gold=material('Antique gilding',(.55,.32,.09),.7); wood=material('Walnut',(.14,.065,.035)); wall=material('Faded verdigris',(.10,.19,.13)); velvet=material('Oxblood velvet',(.19,.035,.035))
for m,scale,strength in [(wood,7,.12),(wall,40,.08),(velvet,130,.14)]:
    nodes=m.node_tree.nodes;links=m.node_tree.links;noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=scale
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=strength;bump.inputs['Distance'].default_value=.045
    links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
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
furniture_before=set(bpy.data.objects)
cube('Desk top',(-.6,.5,1.6),(3.5,1.3,.16),wood)
cube('Desk edge inlay',(-.6,.5,1.53),(3.55,1.34,.035),gold)
cube('Desk apron',(-.6,.5,1.33),(3.2,1.1,.3),wood)
for x in [-1.4,.2]:
    cube('Inset drawer',(x,-.065,1.33),(1.4,.07,.23),wood)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.055,location=(x,-.12,1.33));bpy.context.object.data.materials.append(gold)
def turned_leg(name,x,y,height):
    profile=[(0,.10),(.06,.12),(.12,.07),(.25,.065),(.35,.11),(.45,.065),(.7,.045),(.85,.08),(1,.085)]
    verts=[];faces=[];segments=16
    for t,r in profile:
        for i in range(segments):
            a=i*math.tau/segments;verts.append((x+math.cos(a)*r,y+math.sin(a)*r,t*height))
    for j in range(len(profile)-1):
        for i in range(segments):
            a=j*segments+i;b=j*segments+(i+1)%segments;faces.append((a,b,b+segments,a+segments))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.materials.append(wood);o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
    for p in mesh.polygons:p.use_smooth=True
for x in [-2.1,.9]:
    for y in [0,1]:turned_leg('Desk turned leg',x,y,1.52)
cube('Chair seat frame',(-.5,-.9,1),(1.2,1.05,.14),wood)
cube('Chair cushion',(-.5,-.9,1.12),(1.05,.92,.18),velvet)
cube('Chair back frame',(-.5,-1.3,1.95),(1.2,.18,1.45),wood)
cube('Chair back upholstery',(-.5,-1.42,1.95),(1.02,.12,1.26),velvet)
for x in [-.82,-.5,-.18]:
    for z in [1.65,1.98,2.3]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.029,location=(x,-1.5,z));bpy.context.object.data.materials.append(gold)
for x in [-1,0]:
    for y in [-1.3,-.5]:turned_leg('Chair turned leg',x,y,1)
    cube('Chair back post',(x,-1.3,1.85),(.075,.075,1.75),wood)
# Export only crafted furnishings for the browser, with evaluated bevel geometry.
runtime=[];deps=bpy.context.evaluated_depsgraph_get()
for obj in set(bpy.data.objects)-furniture_before:
    if obj.type!='MESH':continue
    evaluated=obj.evaluated_get(deps);mesh=evaluated.to_mesh();mesh.calc_loop_triangles();positions=[];normals=[]
    normal_matrix=obj.matrix_world.to_3x3().inverted().transposed()
    for tri in mesh.loop_triangles:
        for vi in tri.vertices:
            vertex=mesh.vertices[vi];v=obj.matrix_world@vertex.co;n=normal_matrix@vertex.normal
            positions.extend([round(v.x,5),round(v.z-2.25,5),round(-v.y-.3,5)]);normals.extend([round(n.x,5),round(n.z,5),round(-n.y,5)])
    runtime.append({'name':obj.name,'material':obj.data.materials[0].name,'positions':positions,'normals':normals});evaluated.to_mesh_clear()
(ROOT/'assets'/'furniture.json').write_text(json.dumps(runtime,separators=(',',':')))
def browser_box(name,x,y,z,w,h,d,mat):
    obj=cube(name,(x,-z-.3,y+2.25),(w,d,h),mat)
    obj.modifiers['Soft crafted edges'].width=min(.012,w/5,h/5,d/5)
    obj.modifiers['Soft crafted edges'].segments=1
    return obj
browser_box('Bookcase thin back',2.7,.1,-2.57,1.84,4.7,.10,wood)
for x in [1.76,3.64]:browser_box('Bookcase side post',x,.1,-2.06,.10,4.7,1.02,wood)
for y in [-2.1,-1,.3,1.6]:browser_box('Bookcase shelf',2.7,y,-2.045,2.02,.12,1.05,gold)
for y,h in [(-2.23,.14),(2.4,.12)]:browser_box('Bookcase moulding',2.7,y,-2.045,2.10,h,1.10,wood)
pages=material('Aged paper',(.49,.46,.34));cream=material('Ivory binding',(.72,.69,.52));dark=material('Dark binding',(.07,.10,.07))
for row,shelf in enumerate([-2.04,-.94,.36,1.66]):
    x=1.94
    for i in range(7):
        w=.14+(i%3)*.018;h=.48+((i+row)%5)*.028 if row==3 else .54+((i*7+row*3)%5)*.06
        lean=.035 if i%4==2 else -.022 if i%4==3 else 0
        base=shelf+abs(math.sin(lean))*w/2;cx=x+w/2;cz=-1.67-(i%3)*.025;cover=[velvet,dark,wood,cream][(i+row)%4]
        def part(label,px,py,pz,pw,ph,pd,mat):
            # Rotate around the bottom of the binding, as in the browser mesh.
            xx=px*math.cos(lean)-py*math.sin(lean);yy=px*math.sin(lean)+py*math.cos(lean)
            obj=browser_box('Book %d-%d %s'%(row+1,i+1,label),cx+xx,base+yy,cz+pz,pw,ph,pd,mat);obj.rotation_euler.y=-lean
        part('pages',0,h/2,-.225,w-.025,h-.035,.40,pages)
        for side in [-1,1]:part('cover',side*(w/2-.007),h/2,-.23,.014,h,.46,cover)
        for y in [.008,h-.008]:part('cover edge',0,y,-.23,w,.016,.46,cover)
        part('spine',0,h/2,-.006,w,h,.030,cover)
        for y in [h*.18,h*.80]:part('binding band',0,y,.013,w*.73,.012,.006,gold)
        x+=w+.055
cube('Hanging brass weight',(-3.06,-.45,4.95),(.30,.18,.75),gold)
for z in [5.48+i*.12 for i in range(7)]:
    bpy.ops.mesh.primitive_torus_add(major_radius=.055,minor_radius=.012,major_segments=12,minor_segments=6,location=(-3.06,-.45,z),rotation=(math.pi/2,0,0));bpy.context.object.name='Weight chain';bpy.context.object.data.materials.append(gold)
wing_mat=material('Moth parchment wings',(.40,.34,.23));moth_mark=material('Moth umber markings',(.13,.10,.055))
def moth_point(x,y,z):return (-3.38+x,1.6-z,4.95+y)
def moth_line(name,points,radius):
    curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.bevel_depth=radius;curve.bevel_resolution=1
    spline=curve.splines.new('POLY');spline.points.add(len(points)-1)
    for point,xyz in zip(spline.points,points):point.co=(*moth_point(*xyz),1)
    obj=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(obj);obj.data.materials.append(moth_mark)
for side in [-1,1]:
    for name,points in [('forewing',[(.018,.09),(.09,.20),(.19,.17),(.25,.09),(.24,.015),(.21,-.035),(.13,-.07),(.035,-.035)]),('hindwing',[(.025,-.015),(.13,-.035),(.18,-.09),(.16,-.16),(.115,-.185),(.065,-.17),(.025,-.11)])]:
        mesh=bpy.data.meshes.new('Moth '+name);mesh.from_pydata([moth_point(x*side,y,0) for x,y in points],[],[tuple(range(len(points)))]);mesh.materials.append(wing_mat)
        obj=bpy.data.objects.new('Moth '+name+str(side),mesh);bpy.context.collection.objects.link(obj);obj.modifiers.new('Wing thickness','SOLIDIFY').thickness=.008
    moth_line('Moth forewing band',[(side*.07,.14,.014),(side*.11,.08,.018),(side*.16,.035,.017),(side*.205,.01,.014)],.006)
    moth_line('Moth hindwing band',[(side*.06,-.10,.015),(side*.105,-.12,.016),(side*.145,-.105,.013)],.004)
    moth_line('Moth antenna',[(side*.018,.14,.035),(side*.045,.205,.035),(side*.085,.23,.025)],.004)
    for i in range(4):
        x=.035+i*.011;y=.18+i*.012;moth_line('Moth antenna barb',[(side*(x-.013),y+.016,.03),(side*x,y,.034),(side*(x+.016),y+.004,.03)],.002)
for name,loc,scale in [('abdomen',(0,-.065,.031),(.028,.029,.106)),('thorax',(0,.065,.035),(.041,.036,.052)),('head',(0,.125,.037),(.028,.022,.028))]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1,location=moth_point(*loc));obj=bpy.context.object;obj.name='Moth '+name;obj.scale=scale;obj.data.materials.append(moth_mark)
for name,loc in [('Brass key',(-1.3,-.05,1.85)),('Unanswered letter',(.25,-.27,1.42)),('Iron key',(-1.7,.7,.35))]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.12,location=loc);o=bpy.context.object;o.name='FIND_'+name;o.data.materials.append(gold)
# Solid crescent: the same intersecting arcs and thickness as the browser mesh.
R,r,d=.17,.151,.075
x=(R*R-r*r+d*d)/(2*d);y=math.sqrt(R*R-x*x)
a=math.atan2(y,x);b=math.atan2(y,x-d)
points=[]
for i in range(65):
    t=a+(math.tau-2*a)*i/64;points.append((R*math.cos(t),R*math.sin(t)))
for i in range(1,65):
    t=-b-(math.tau-2*b)*i/64;points.append((d+r*math.cos(t),r*math.sin(t)))
curve=bpy.data.curves.new('Crescent silhouette','CURVE');curve.dimensions='2D';curve.resolution_u=2;curve.fill_mode='BOTH';curve.extrude=.0175;curve.bevel_depth=.005;curve.bevel_resolution=3
spline=curve.splines.new('POLY');spline.points.add(len(points)-1)
for point,(px,py) in zip(spline.points,points):point.co=(px,py,0,1)
spline.use_cyclic_u=True
obj=bpy.data.objects.new('FIND_Little moon - solid crescent',curve);bpy.context.collection.objects.link(obj);obj.location=(2.63,1.45,4.9);obj.rotation_euler.x=math.pi/2;obj.data.materials.append(gold)
# Static portrait: image is packed into the editable source, with no changing-eye effect.
image=bpy.data.images.load(str(ROOT/'assets'/'victorian-padlock-portrait.png'));image.pack()
# Keep the solved-state artwork packed and editable alongside the default portrait.
completed_image=bpy.data.images.load(str(ROOT/'assets'/'victorian-padlock-portrait-complete.png'));completed_image.pack();completed_image.use_fake_user=True
completed_mat=material('Completed portrait - closed eyes and evening gown',(.8,.8,.8));completed_mat.use_fake_user=True
completed_tex=completed_mat.node_tree.nodes.new('ShaderNodeTexImage');completed_tex.image=completed_image
completed_mat.node_tree.links.new(completed_tex.outputs['Color'],completed_mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
portrait_mat=material('Monochrome Victorian portrait',(.8,.8,.8));nodes=portrait_mat.node_tree.nodes
tex=nodes.new('ShaderNodeTexImage');tex.image=image;portrait_mat.node_tree.links.new(tex.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
verts=[(-1.15,2.04,4.35)];uvs=[(.5,.5)]
for i in range(97):
    a=i*math.tau/96;verts.append((-1.15+.54*math.cos(a),2.04,4.35+.87*math.sin(a)));uvs.append((.5+.5*math.cos(a),.5+.5*math.sin(a)))
mesh=bpy.data.meshes.new('Oval portrait canvas');mesh.from_pydata(verts,[],[(0,i+1,i+2) for i in range(96)]);mesh.materials.append(portrait_mat)
uv=mesh.uv_layers.new(name='Portrait UV')
for poly in mesh.polygons:
    for li in poly.loop_indices:uv.data[li].uv=uvs[mesh.loops[li].vertex_index]
obj=bpy.data.objects.new('Static Victorian padlock portrait',mesh);bpy.context.collection.objects.link(obj)
bpy.ops.object.light_add(type='AREA', location=(-3,-4,7));bpy.context.object.data.energy=1100;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=5
bpy.ops.object.camera_add(location=(0,-15,7));cam=bpy.context.object;cam.rotation_euler=(math.radians(75),0,0);bpy.context.scene.camera=cam
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.world.color=(.14,.14,.14)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/'still_room.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/'still_room.glb'),export_format='GLB')
