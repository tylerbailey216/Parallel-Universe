import * as T from '../assets/three.module.js';

// A small, resting moth: paired fore/hind wings, scalloped margins and feathery antennae.
export function createMoth(parent){
 const wing=new T.MeshStandardMaterial({color:'#a99d79',roughness:1,side:T.DoubleSide}),mark=new T.MeshStandardMaterial({color:'#665c42',roughness:1}),fur=new T.MeshStandardMaterial({color:'#796e51',roughness:1});
 function ellipsoid(name,r,scale,p,material=fur){const o=new T.Mesh(new T.SphereGeometry(r,12,8),material);o.name=name;o.scale.set(...scale);o.position.set(...p);o.castShadow=true;parent.add(o);return o}
 function stroke(name,points,r=.003,material=mark){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,12,r,5,false),material);mesh.name=name;parent.add(mesh)}
 for(const side of [-1,1]){
  for(const [name,points] of [['forewing',[[.018,.09],[.09,.20],[.19,.17],[.25,.09],[.24,.015],[.21,-.035],[.13,-.07],[.035,-.035]]],['hindwing',[[.025,-.015],[.13,-.035],[.18,-.09],[.16,-.16],[.115,-.185],[.065,-.17],[.025,-.11]]]]){
   const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x*side,y):shape.moveTo(x*side,y));shape.closePath();
   const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.008,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.004,bevelThickness:.003}),wing);mesh.name='Moth '+name+(side<0?' left':' right');mesh.castShadow=true;parent.add(mesh);
  }
  stroke('Moth forewing band',[[side*.07,.14,.014],[side*.11,.08,.018],[side*.16,.035,.017],[side*.205,.01,.014]],.006);
  stroke('Moth hindwing band',[[side*.06,-.10,.015],[side*.105,-.12,.016],[side*.145,-.105,.013]],.004);
  ellipsoid('Moth wing spot',.019,[1,.8,.15],[side*.13,.085,.018],mark);
  stroke('Moth antenna',[[side*.018,.14,.035],[side*.045,.205,.035],[side*.085,.23,.025]],.004,fur);
  for(let i=0;i<4;i++){const x=.035+i*.011,y=.18+i*.012;stroke('Moth antenna barb',[[side*(x-.013),y+.016,.03],[side*x,y,.034],[side*(x+.016),y+.004,.03]],.002,fur)}
 }
 ellipsoid('Moth abdomen',.045,[.62,2.35,.65],[0,-.065,.031]);
 ellipsoid('Moth thorax',.045,[.9,1.15,.8],[0,.065,.035]);
 ellipsoid('Moth head',.028,[1,1,.8],[0,.125,.037]);
 for(const y of [-.12,-.085,-.05])stroke('Moth abdomen segment',[[-.019,y,.054],[0,y-.004,.062],[.019,y,.054]],.003);
 parent.userData.design='paired scalloped wings, bands, spots, segmented body and feathered antennae';return parent;
}
