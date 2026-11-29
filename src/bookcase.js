import * as T from '../assets/three.module.js';
import {batchStatic} from './static-batch.js';

// Small chamfers preserve a blocky silhouette but catch light at joined edges.
function softenedBox(w,h,d,r=.012){r=Math.min(r,w/5,h/5,d/5);const shape=new T.Shape(),x=w/2-r,y=h/2-r;shape.moveTo(-x,-y);shape.lineTo(x,-y);shape.lineTo(x,y);shape.lineTo(-x,y);shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:1,curveSegments:1,steps:1});geo.translate(0,0,-d/2+r);return geo}

export function createBookcase(parent,{wood,trim,red,cream,dark,gold}){
 const group=new T.Group();group.name='Joined bookcase';parent.add(group);const page=new T.MeshStandardMaterial({color:'#bcb49b',roughness:.95}),books=[];
 function box(w,h,d,m,x,y,z,target=group,bevel=.012){const mesh=new T.Mesh(softenedBox(w,h,d,bevel),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;target.add(mesh);return mesh}
 // A thin back, two posts and real shelf boards replace the solid backing block.
 box(1.84,4.7,.10,wood,2.7,.1,-2.57);for(const x of [1.76,3.64])box(.10,4.7,1.02,wood,x,.1,-2.06);
 for(const y of [-2.1,-1,.3,1.6])box(2.02,.12,1.05,trim,2.7,y,-2.045);
 box(2.10,.14,1.10,wood,2.7,-2.23,-2.045);box(2.10,.12,1.10,wood,2.7,2.4,-2.045);
 const shelves=[-2.04,-.94,.36,1.66],palette=[red,dark,wood,cream];
 for(let row=0;row<4;row++){
  let x=1.94;
  for(let i=0;i<7;i++){
   const w=.14+(i%3)*.018,h=row===3?.48+((i+row)%5)*.028:.54+((i*7+row*3)%5)*.06,lean=(i%4===2?.035:i%4===3?-.022:0),base=shelves[row]+Math.abs(Math.sin(lean))*w/2;
   const book=new T.Group();book.position.set(x+w/2,base,-1.67-(i%3)*.025);book.rotation.z=lean;const cover=palette[(i+row)%palette.length];
   box(w-.025,h-.035,.40,page,0,h/2,-.225,book,.004);
   for(const side of [-1,1])box(.014,h,.46,cover,side*(w/2-.007),h/2,-.23,book,.003);
   for(const y of [.008,h-.008])box(w,.016,.46,cover,0,y,-.23,book,.003);
   box(w,h,.030,cover,0,h/2,-.006,book,.006);
   for(const y of [h*.18,h*.80])box(w*.73,.012,.006,gold,0,y,.013,book,.001);
   book.updateMatrix();for(const mesh of [...book.children]){mesh.applyMatrix4(book.matrix);group.add(mesh)}
   books.push({x:x+w/2,base,height:h,width:w,front:-1.67-(i%3)*.025+.016,back:-1.67-(i%3)*.025-.46,lean});x+=w+.055;
  }
 }
 group.userData.books=books;group.userData.backFront=-2.52;group.userData.shelfTops=shelves;batchStatic(group);return group;
}
