import * as T from '../assets/three.module.js';

const routes=['still-room','glass-garden','last-lullaby'];
const destinations=[
 {title:'The Still Room',subtitle:'A room waiting for someone who never returned.',detail:'Five keepsakes. One quiet room. Look a little closer.',status:'OPEN THRESHOLD',button:'Enter the frame'},
 {title:'The Glass Garden',subtitle:'Nothing here grows toward the light.',detail:'Beyond the glass, the shadows bloom before the flowers.',status:'OPEN THRESHOLD',button:'Enter the frame'},
 {title:'The Last Lullaby',subtitle:'Someone has left the music playing.',detail:'An empty nursery. A moon that never sets.',status:'OPEN THRESHOLD',button:'Enter the frame'}
];

export function createGallery(renderer,room,{gardenRoom,lullabyRoom,canEnter=()=>true,onEnter,onLeave}){
 const scene=new T.Scene();scene.background=new T.Color('#101b19');scene.fog=new T.Fog('#101b19',15,35);
 const camera=new T.PerspectiveCamera(37,1,.1,60),art=new T.Group();scene.add(art);
 const material=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:metalness?.42:.85});
 const gold=material('#a7864d',.7),aged=material('#665035',.6),wall=material('#29473d'),wood=material('#2c211b'),ivory=material('#c6c0a1'),velvet=material('#543831'),ink=material('#142722'),leaf=material('#425f46');
 function box(w,h,d,m,x,y,z,parent=art){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh}
 function ball(r,m,x,y,z,parent=art){const mesh=new T.Mesh(new T.SphereGeometry(r,12,8),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh}
 function line(points,m,r=.015,parent=art){let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,24,r,5,false),m);parent.add(mesh);return mesh}
 scene.add(new T.HemisphereLight('#c8d3b9','#25180c',2.4));const light=new T.PointLight('#ffe1a5',65,22);light.position.set(-2,5,5);scene.add(light);
 box(30,15,.3,wall,0,2,-2.8);box(30,.15,18,wood,0,-1.65,3);
 for(let x=-13;x<14;x+=1.6){box(.035,12,.08,aged,x,2,-2.58);box(1.4,.035,.08,aged,x+.8,-.95,-2.58)}
 for(const y of [-1.4,-.6,3.5])box(30,.07,.14,aged,0,y,-2.5);
 for(let x=-12;x<13;x+=.8)box(.018,.01,17,aged,x,-1.565,3);
 // Three small worlds set in deep, carved frames on the gallery wall.
 const portals=[],miniatures=[],sources=[room,gardenRoom,lullabyRoom];
 function preview(source){const miniature=source.clone(true);miniature.traverse(o=>{if(o.geometry?.parameters?.width>=30)o.visible=false});miniature.scale.setScalar(.27);miniature.position.set(0,-.28,-.35);return miniature}
 for(let i=0;i<3;i++){
  const g=new T.Group();g.position.set(i*4,1.05,-.3);g.userData.destination=i;art.add(g);portals.push(g);
  box(3.05,2.7,.27,wood,0,0,-1.5,g);box(2.63,2.22,.12,ink,0,0,-1.3,g);
  const frameMat=i===1?material('#78958c',.6):i===2?material('#9c826c',.7):gold;
  for(const [w,h,t,z] of [[3,2.6,.12,.10],[2.78,2.38,.04,.19],[3.15,2.75,.045,.06]]){
   for(let y of [-h/2,h/2])box(w,t,.14,frameMat,0,y,z,g);for(let x of [-w/2,w/2])box(t,h,.14,frameMat,x,0,z,g);
  }
  for(let x=-1.4;x<1.5;x+=.14)for(let y of [-1.3,1.3])ball(.027,frameMat,x,y,.2,g);
  for(let x of [-1.45,1.45])for(let y of [-1.25,1.25]){
   let jewel=box(.20,.20,.07,frameMat,x,y,.23,g);jewel.rotation.z=Math.PI/4;
   const sx=-Math.sign(x),sy=-Math.sign(y);
   for(let sign of [-1,1]){const points=[];for(let k=0;k<25;k++){let a=k/24*Math.PI*2.5,r=.02+k/24*.23;points.push([x+sx*.15+Math.cos(a)*r*sx,y+sy*.12+Math.sin(a)*r*sy*sign,.23])}line(points,frameMat,.016,g)}
  }
  box(.76,.19,.08,gold,0,-1.72,-.1,g);
  const miniature=preview(sources[i]);
  // Room-scale exterior walls must not become giant rectangles over the gallery wall.
  g.add(miniature);miniatures.push(miniature);

 }
 const seals=[],completionLights=[];
 for(let i=0;i<3;i++){const glow=new T.PointLight('#d5c28a',0,5);glow.position.set(0,0,2);portals[i].add(glow);completionLights.push(glow);const seal=ball(.13,gold,0,-1.72,.05,portals[i]);seal.visible=false;seals.push(seal)}
 let active=false,index=0,currentIndex=0,progress=[0,0,0],solved=[false,false,false],transition=false,down=null,drift=0;
 const ui=document.querySelector('#gallery-ui'),enter=document.querySelector('#enter-frame');
 function update(){const d=destinations[index],completed=solved[index],unlocked=canEnter(routes[index]);document.querySelector('#gallery-room-title').textContent=d.title;document.querySelector('#gallery-room-subtitle').textContent=unlocked?d.subtitle:'Complete the previous chamber test to open this frame.';document.querySelector('#gallery-status').textContent=completed?'THE FRAME REMEMBERS':unlocked?d.status:'SEALED THRESHOLD';enter.textContent=completed?'Revisit the frame':unlocked?d.button:'Chamber sealed';enter.disabled=!unlocked;document.querySelector('#gallery-position').textContent=`${index+1} / 3`;document.querySelectorAll('.gallery-dot').forEach((button,i)=>{button.setAttribute('aria-current',String(i===index))});document.querySelector('#gallery-progress').textContent=`${solved.filter(Boolean).length} / 3 FRAMES REMEMBER`;document.querySelector('.gallery-heading p').textContent=solved.every(Boolean)?'Three worlds remember you. The house has gone quiet.':'Every frame holds a place. Not every place wants to be found.';seals.forEach((seal,i)=>{seal.visible=solved[i];completionLights[i].intensity=solved[i]?4:0})}
 function select(next){if(transition)return;index=(next+3)%3;update()}
 document.querySelector('#gallery-prev').onclick=()=>select(index-1);document.querySelector('#gallery-next').onclick=()=>select(index+1);document.querySelectorAll('.gallery-dot').forEach((button,i)=>button.onclick=()=>select(i));
 async function navigate(screen){if(transition)return;transition=true;document.body.classList.add('changing-room');await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:280));location.hash=screen;await new Promise(r=>setTimeout(r,80));document.body.classList.remove('changing-room');transition=false}
 enter.onclick=()=>navigate(routes[index]);
 document.querySelector('#next-frame').onclick=()=>{document.querySelector('#complete').close();navigate(routes[Math.min(index+1,2)])};
 document.querySelector('#back-gallery').onclick=()=>navigate('gallery');document.querySelector('#complete-gallery').onclick=()=>{document.querySelector('#complete').close();navigate('gallery')};
 function route(){const requested=location.hash.slice(1);if(routes.includes(requested)&&!canEnter(requested)){index=routes.indexOf(requested);history.replaceState(null,'','#gallery')}const wasActive=active;active=!routes.includes(location.hash.slice(1));document.body.dataset.screen=active?'gallery':'room';ui.inert=!active;
  for(const node of document.querySelectorAll('main,aside,footer,.zoom-control,#back-gallery,#motion'))node.inert=active;
  if(active){onLeave();update();if(!wasActive)requestAnimationFrame(()=>enter.focus({preventScroll:true}))}else{index=routes.indexOf(location.hash.slice(1));onEnter(location.hash.slice(1));update();requestAnimationFrame(()=>document.querySelector('#back-gallery').focus({preventScroll:true}))}
 }
 addEventListener('hashchange',route);
 renderer.domElement.addEventListener('pointerdown',e=>{if(active){down={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId)}});
 renderer.domElement.addEventListener('pointerup',e=>{if(!active||!down||down.id!==e.pointerId)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))select(index+(dx<0?1:-1));else if(Math.hypot(dx,dy)<8){const rect=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);let object=ray.intersectObjects(portals,true).find(hit=>hit.object.visible&&hit.object.parent.visible)?.object;while(object&&object.userData.destination===undefined)object=object.parent;if(object){if(index===object.userData.destination)enter.click();else select(object.userData.destination)}}down=null});
 renderer.domElement.addEventListener('pointercancel',()=>down=null);
 addEventListener('keydown',e=>{if(!active||e.target.matches('input'))return;if(e.key==='ArrowRight'){e.preventDefault();select(index+1)}if(e.key==='ArrowLeft'){e.preventDefault();select(index-1)}});
 update();route();
 return {get active(){return active},refreshPreview(){sources.forEach((source,i)=>{portals[i].remove(miniatures[i]);const miniature=preview(source);portals[i].add(miniature);miniatures[i]=miniature})},setProgress(count,id='still-room',finished=false){const i=routes.indexOf(id);progress[i]=count;solved[i]=finished;update()},render(dt,t){
  currentIndex+=(index-currentIndex)*(1-Math.exp(-7*dt));const rect=renderer.domElement.getBoundingClientRect();camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();const mobile=innerWidth<800;
  drift=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(t*.00015)*.035;
  portals.forEach((portal,i)=>{let relative=i-currentIndex;while(relative>1.5)relative-=3;while(relative< -1.5)relative+=3;portal.position.x=relative*4});
  camera.position.set(0,1.25+drift,mobile?6:11.6);camera.lookAt(0,1.0,-.25);renderer.render(scene,camera);
 }};
}
