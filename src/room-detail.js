import * as T from '../assets/three.module.js';
import {batchStatic} from './static-batch.js';

// Deterministic painted surfaces keep the room independent of external downloads.
export function surface(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 let seed=31;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 x.fillStyle=kind==='wood'?'#886e56':kind==='velvet'?'#947b76':kind==='plaster'?'#d5d2c9':'#8d9981';x.fillRect(0,0,256,256);
 for(let i=0;i<1800;i++){const v=Math.floor(80+rand()*150);x.strokeStyle=`rgba(${v},${v},${v},${kind==='wood'?.13:.08})`;x.beginPath();let a=rand()*256,b=rand()*256;x.moveTo(a,b);x.lineTo(a+(kind==='wood'?55:2),b+(kind==='wood'?Math.sin(a*.04)*2:2));x.stroke()}
 if(kind==='wall'){x.strokeStyle='#c4b88c66';x.lineWidth=1;for(let a=32;a<256;a+=64)for(let b=32;b<256;b+=64){x.beginPath();x.moveTo(a,b-22);x.bezierCurveTo(a+25,b-5,a+20,b+15,a,b+24);x.bezierCurveTo(a-20,b+15,a-25,b-5,a,b-22);x.stroke();for(let s of [-1,1]){x.beginPath();x.ellipse(a+s*9,b,4,10,s*.5,0,Math.PI*2);x.stroke()}}}
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(kind==='wall'?2.5:2,2);return texture;
}

export async function loadFurniture(parent,materials){
 const response=await fetch(new URL('../assets/furniture.json',import.meta.url));if(!response.ok)throw Error('Furniture could not load');
 const data=await response.json(),group=new T.Group();group.name='Blender-crafted furniture';
 for(const part of data){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(part.positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(part.normals,3));
 // World-aligned UVs allow the same walnut grain across separate carved pieces.
 const uv=[];for(let i=0;i<part.positions.length;i+=3)uv.push(part.positions[i]*.6,part.positions[i+1]*.6+part.positions[i+2]*.3);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const mesh=new T.Mesh(geo,materials[part.material]||materials.Walnut);mesh.name=part.name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)}
 group.userData.sourceMeshCount=group.children.length;batchStatic(group,{allowNames:true});parent.add(group);return group;
}
