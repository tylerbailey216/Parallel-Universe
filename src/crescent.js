import * as T from '../assets/three.module.js';

// Two intersecting circular arcs form a genuinely open crescent, including
// from oblique views. No dark covering sphere or camera-facing illusion.
export function createCrescent(parent,material){
 const radius=.17,inner=.151,offset=.075;
 const x=(radius*radius-inner*inner+offset*offset)/(2*offset);
 const y=Math.sqrt(radius*radius-x*x);
 const outerAngle=Math.atan2(y,x),innerAngle=Math.atan2(y,x-offset);
 const shape=new T.Shape();
 shape.moveTo(x,y);
 shape.absarc(0,0,radius,outerAngle,Math.PI*2-outerAngle,false);
 shape.absarc(offset,0,inner,-innerAngle,innerAngle,true);
 shape.closePath();
 const geometry=new T.ExtrudeGeometry(shape,{depth:.035,steps:1,curveSegments:32,bevelEnabled:true,bevelThickness:.006,bevelSize:.005,bevelSegments:3});
 geometry.translate(0,0,-.0175);
 const mesh=new T.Mesh(geometry,material);mesh.name='Carved crescent moon';
 mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
 return mesh;
}
