import * as T from '../assets/three.module.js';
import {batchStatic} from './static-batch.js';

// A folded lance-shaped leaf with a real ridge; no transparent cards or flat ovals.
const geometry=new T.BufferGeometry(),positions=[],uv=[],indices=[];
for(let row=0;row<=8;row++){const t=row/8;for(let col=0;col<3;col++){const u=col-1;positions.push(u*Math.sin(Math.PI*t)*.23,t,Math.sin(Math.PI*t)*(.055+(1-Math.abs(u))*.07));uv.push(col/2,t)}}
for(let row=0;row<8;row++)for(let col=0;col<2;col++){const a=row*3+col,b=a+3;indices.push(a,b,a+1,a+1,b,b+1)}
geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
let veinTexture;
function veins(){if(!veinTexture){const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);ctx.strokeStyle='#b8c6af';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(64,5);ctx.lineTo(64,123);ctx.stroke();ctx.strokeStyle='#d4deca';ctx.lineWidth=1;for(let y=25;y<110;y+=16)for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(64,y);ctx.quadraticCurveTo(64+side*14,y-3,64+side*35,y-14);ctx.stroke()}veinTexture=new T.CanvasTexture(canvas);veinTexture.colorSpace=T.SRGBColorSpace}return veinTexture}

export function laurel(parent,{x,y,z,height,seed,terra,soil,leaf,pale}){
 const group=new T.Group();group.name='Sculpted laurel '+seed;group.position.set(x,y,z);parent.add(group);
 const shades=[leaf,pale].map((m,i)=>{const copy=m.clone();if(i)copy.color.lerp(leaf.color,.4);copy.side=T.DoubleSide;copy.roughness=.78;copy.map=veins();return copy});
 function mesh(geo,mat,px,py,pz){const o=new T.Mesh(geo,mat);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;group.add(o);return o}
 mesh(new T.CylinderGeometry(.32,.23,.48,24),terra,0,.24,0);mesh(new T.CylinderGeometry(.28,.28,.025,24),soil,0,.49,0);
 const lip=mesh(new T.TorusGeometry(.305,.035,6,24),terra,0,.47,0);lip.rotation.x=Math.PI/2;
 const stem=new T.CatmullRomCurve3([new T.Vector3(0,.46,0),new T.Vector3(-.05,height*.65,0),new T.Vector3(.04,height,.015)]);mesh(new T.TubeGeometry(stem,12,.018,5,false),leaf,0,0,0);
 for(let j=0;j<8;j++){
  const side=j%2?1:-1,py=.58+j*Math.max(.025,(height-.65)/7),length=.35+(j%3)*.045;
  const blade=mesh(geometry,shades[j%3===0?1:0],-.025,py,(j%3-1)*.045);blade.rotation.set(.18*Math.sin(j+seed),side*.35,side*(.95+(j%3)*.09));blade.scale.set(length*.85,length,length);blade.receiveShadow=false;
 }
 batchStatic(group);return group;
}
