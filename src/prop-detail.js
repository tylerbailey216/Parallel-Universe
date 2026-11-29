import * as T from '../assets/three.module.js';
import {batchStatic} from './static-batch.js';
import {surface} from './room-detail.js';
let source;
export async function loadPropDetails(parent,id){
 source??=fetch(new URL('../assets/prop-details.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Crafted detail kit unavailable');return r.json()});
 const parts=(await source).filter(p=>p.room===id),group=new T.Group(),materials=new Map();group.name='Blender-crafted prop details';
 for(const p of parts){
  const key=p.kind;if(!materials.has(key)){const material=new T.MeshStandardMaterial({color:p.color,metalness:p.metalness,roughness:p.metalness?.5:.9});if(p.kind==='wood')material.map=surface('wood');materials.set(key,material)}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(p.positions,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(p.normals,3));const uv=[];for(let i=0;i<p.positions.length;i+=3)uv.push(p.positions[i],p.positions[i+1]+p.positions[i+2]*.3);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const mesh=new T.Mesh(geometry,materials.get(key));mesh.name=p.name;mesh.receiveShadow=true;group.add(mesh);
 }
 group.userData.sourceMeshCount=parts.length;batchStatic(group,{allowNames:true});parent.add(group);return group;
}
