import * as T from '../assets/three.module.js';

// Only static direct children are batched. Puzzle groups and named architecture
// keep their transforms, visibility and raycast identities.
export function batchStatic(parent,{allowNames=false}={}){
 const buckets=new Map();
 for(const mesh of parent.children){
  if(!mesh.isMesh||mesh.isInstancedMesh||!mesh.visible||Array.isArray(mesh.material)||mesh.material.transparent||mesh.userData.dynamic||mesh.userData.item!==undefined||mesh.userData.action||(!allowNames&&mesh.name)||mesh.geometry.parameters?.width>=30)continue;
  const geo=mesh.geometry;if(!geo.attributes.position||!geo.attributes.normal||!geo.attributes.uv)continue;
  const key=[mesh.material.uuid,mesh.castShadow,mesh.receiveShadow,mesh.renderOrder].join(':');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(mesh);
 }
 let before=0,after=0;
 for(const meshes of buckets.values()){
  if(meshes.length<2)continue;before+=meshes.length;after++;
  let vertices=0,indices=0;for(const mesh of meshes){vertices+=mesh.geometry.attributes.position.count;indices+=mesh.geometry.index?.count||mesh.geometry.attributes.position.count}
  const positions=new Float32Array(vertices*3),normals=new Float32Array(vertices*3),uvs=new Float32Array(vertices*2),index=new Uint32Array(indices);let vertexOffset=0,indexOffset=0;
  for(const mesh of meshes){mesh.updateMatrix();const geo=mesh.geometry.clone();geo.applyMatrix4(mesh.matrix);positions.set(geo.attributes.position.array,vertexOffset*3);normals.set(geo.attributes.normal.array,vertexOffset*3);uvs.set(geo.attributes.uv.array,vertexOffset*2);
   const count=geo.index?.count||geo.attributes.position.count;for(let i=0;i<count;i++)index[indexOffset+i]=vertexOffset+(geo.index?geo.index.array[i]:i);vertexOffset+=geo.attributes.position.count;indexOffset+=count;geo.dispose();parent.remove(mesh);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('normal',new T.BufferAttribute(normals,3));geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));geometry.setIndex(new T.BufferAttribute(index,1));geometry.computeBoundingSphere();
  const first=meshes[0],batch=new T.Mesh(geometry,first.material);batch.name='Static detail batch';batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;batch.renderOrder=first.renderOrder;batch.userData.sourceParts=meshes.map(m=>m.name||m.geometry.type);parent.add(batch);
 }
 parent.userData.batching={before,after,savedDraws:before-after};return parent.userData.batching;
}
