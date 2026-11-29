import * as T from '../assets/three.module.js';

// Raised ornament stays on the frame rail, outside the playable aperture.
// Repeating leaves and pearls share geometry through instancing.
export function carvedFrame(parent,theme='gilt'){
 const palettes={mourning:['#514c42','#232420','#8c8779'],gilt:['#ad8549','#55412b','#dfba78'],botanical:['#81988c','#344e45','#c3c4a0'],lunar:['#ad897c','#503e49','#dac5aa']};
 const colors=palettes[theme],root=new T.Group();root.name='Carved frame '+theme;parent.add(root);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#dad2bd';ctx.fillRect(0,0,256,256);
 let seed=19;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<2200;i++){ctx.fillStyle=`rgba(43,53,38,${.04+rand()*.15})`;ctx.fillRect(rand()*256,rand()*256,1+rand()*6,1+rand()*3)}
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(2,2);
 const metal=new T.MeshStandardMaterial({color:colors[0],map:texture,metalness:.48,roughness:.48});
 const recess=new T.MeshStandardMaterial({color:colors[1],metalness:.3,roughness:.8});
 const edge=new T.MeshStandardMaterial({color:colors[2],metalness:.55,roughness:.36});
 function rail(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;root.add(o)}
 // Dark channels and stepped lips create depth without coplanar overlays.
 for(const [offset,t,z,d,m] of [[.075,.20,1.66,.09,recess],[.19,.035,1.75,.07,edge],[-.045,.032,1.75,.07,edge],[.40,.065,1.51,.12,recess]]){
  const w=8.6+offset*2,h=7+offset*2;for(const y of [1-h/2,1+h/2])rail(w,t,d,0,y,z,m);for(const x of [-w/2,w/2])rail(t,h,d,x,1,z,m);
 }
 const shape=new T.Shape();shape.moveTo(0,-.5);shape.bezierCurveTo(-.5,-.1,-.35,.22,0,.5);shape.bezierCurveTo(.35,.22,.5,-.1,0,-.5);
 const leafGeometry=new T.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.045,bevelThickness:.04,curveSegments:5});
 const leaves=[],pearls=[],dummy=new T.Object3D();
 function leaf(x,y,angle,scale=1){leaves.push([x,y,angle,scale])}
 for(const side of [-1,1]){
  for(let j=0;j<23;j++){const y=-2.25+j*.285;leaf(side*4.38,y,side*(j%2?.65:-.65),.32);pearls.push([side*4.57,y,1.64])}
  for(let j=0;j<27;j++){const x=-3.8+j*.29;leaf(x,1+side*3.57,side*(j%2?.9:-.9),.30);pearls.push([x,1+side*3.78,1.57])}
 }
 function stem(points){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));root.add(new T.Mesh(new T.TubeGeometry(curve,30,.026,6,false),edge))}
 // Mirrored scrolls echo the supplied carved-frame references.
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const cx=sx*4.28,cy=1+sy*3.5;
  for(const turn of [-1,1]){
   const points=[];for(let j=0;j<=32;j++){const a=j/32*Math.PI*2.4,r=.025+j/32*.32;points.push([cx+sx*(Math.cos(a)*r+.1),cy+sy*turn*(Math.sin(a)*r+.12),1.84])}stem(points);
  }
  for(let j=0;j<5;j++){leaf(cx-sx*j*.13,cy+sy*.12,sx*sy*(.4+j*.22),.42);leaf(cx+sx*.10,cy-sy*j*.13,-sx*sy*(.4+j*.22),.42)}
 }
 for(const sy of [-1,1])for(const sx of [-1,1]){
  const points=[];for(let j=0;j<=32;j++){const t=j/32;points.push([sx*(.12+t*1.3),1+sy*(3.72+Math.sin(t*Math.PI)*.25),1.80])}stem(points);
  for(let j=0;j<6;j++)leaf(sx*(.18+j*.19),1+sy*(3.78+Math.sin(j/6*Math.PI)*.25),sx*sy*(.5+j*.13),.4);
 }
 const leafMesh=new T.InstancedMesh(leafGeometry,metal,leaves.length);leafMesh.name='Instanced carved leaves';leaves.forEach(([x,y,a,s],i)=>{dummy.position.set(x,y,1.79);dummy.rotation.set(0,0,a);dummy.scale.set(s*.52,s,s*.7);dummy.updateMatrix();leafMesh.setMatrixAt(i,dummy.matrix)});root.add(leafMesh);
 const beadMesh=new T.InstancedMesh(new T.SphereGeometry(.035,8,6),edge,pearls.length);pearls.forEach(([x,y,z],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,.65);dummy.updateMatrix();beadMesh.setMatrixAt(i,dummy.matrix)});root.add(beadMesh);
 // A small crest distinguishes each threshold without imitating a collectible.
 if(theme==='lunar'){
  const crescent=new T.Shape();crescent.absarc(0,0,.27,Math.PI*.28,Math.PI*1.72,false);crescent.quadraticCurveTo(-.04,0,.27*Math.cos(Math.PI*.28),.27*Math.sin(Math.PI*.28));const crest=new T.Mesh(new T.ExtrudeGeometry(crescent,{depth:.06,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2}),edge);crest.position.set(0,4.93,1.8);root.add(crest);
 }else{
  const crest=new T.Mesh(leafGeometry,edge);crest.position.set(0,4.98,1.8);crest.scale.set(.24,.58,.3);root.add(crest);
 }
 // Merge the fixed mouldings/scrolls by material; repeating ornament remains instanced.
 for(const material of [metal,recess,edge]){
  const meshes=root.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.material===material);if(!meshes.length)continue;
  const attributes={position:[],normal:[],uv:[]};
  for(const mesh of meshes){mesh.updateMatrix();const geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();geometry.applyMatrix4(mesh.matrix);for(const key of Object.keys(attributes))attributes[key].push(...geometry.attributes[key].array);geometry.dispose();root.remove(mesh)}
  const geometry=new T.BufferGeometry();for(const [key,values] of Object.entries(attributes))geometry.setAttribute(key,new T.Float32BufferAttribute(values,key==='uv'?2:3));const merged=new T.Mesh(geometry,material);merged.name='Batched frame mouldings';merged.receiveShadow=true;root.add(merged);
 }
 return root;
}
