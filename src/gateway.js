import {createDoorwayLights} from './doorway-lights.js';
import * as T from '../assets/three.module.js';
import {batchStatic} from './static-batch.js';
import {carvedFrame} from './frame-art.js';
import {surface} from './room-detail.js';

export function createGateway(renderer,soundscape){
 const ui=document.querySelector('#gateway-ui'),canvas=renderer.domElement,scene=new T.Scene();scene.background=new T.Color('#060707');
 const camera=new T.PerspectiveCamera(37,1,.1,40);let active=false,angle=0,panX=0,panY=0,zoom=1,currentAngle=0,currentX=0,currentY=0,currentZoom=1,elapsed=0,flickerAt=10+Math.random()*25,flickerStart=-100,flickerDuration=1,flickerStrength=.2,shadowAt=24+Math.random()*60,shadowStart=-100,shadowDuration=12,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pointers=new Map();let gesture;
 const compositions={desktop:new T.Group(),mobile:new T.Group()};scene.add(...Object.values(compositions));
 const light=new T.SpotLight('#e3e4df',28,25,.85,.8,1);light.position.set(0,2.2,1);light.target.position.set(0,-2,-.2);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.0003;light.shadow.normalBias=.02;scene.add(light,light.target);
 scene.add(new T.HemisphereLight('#c6c9c7','#222521',1.4));
 const fill=new T.DirectionalLight('#d5d7d4',.7);fill.position.set(-4,3,7);scene.add(fill);
 let profile='desktop',loaded=false;const doorwayLights=createDoorwayLights(scene);
 const ready=fetch(new URL('../assets/gateway-geometry.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Entrance geometry unavailable');return r.json()}).then(parts=>{
  const materials=new Map();for(const p of parts){
   if(!materials.has(p.kind)){const m=new T.MeshStandardMaterial({color:new T.Color(...p.color),metalness:p.metalness,roughness:p.metalness?.55:.95});if(p.kind==='plaster'||p.kind==='floor')m.map=surface('wall');materials.set(p.kind,m)}
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(p.positions,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(p.normals,3));const uv=[];for(let i=0;i<p.positions.length;i+=3)uv.push(p.positions[i],p.positions[i+1]+p.positions[i+2]*.3);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const mesh=new T.Mesh(geometry,materials.get(p.kind));mesh.name=p.name;mesh.castShadow=p.kind==='steel'||p.kind==='seat';mesh.receiveShadow=true;compositions[p.profile].add(mesh);
  }for(const [name,group] of Object.entries(compositions)){const ornament=new T.Group(),w=name==='mobile'?4.3:8.4,h=name==='mobile'?7.2:5.2;ornament.scale.set(w/8.6,h/7,1);ornament.position.y=-h/7;carvedFrame(ornament,'mourning');group.add(ornament);group.userData.parts=group.children.length;batchStatic(group,{allowNames:true})}loaded=true;
 }).catch(error=>{document.querySelector('.gateway-advice p').textContent='The entrance could not load. You can still enter the rooms.';console.warn(error.message)});
 // A faint, non-interactive shadow can pass over the wall; the chair stays static.
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.filter='blur(22px)';ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(128,62,20,30,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(128,174,47,102,-.08,0,Math.PI*2);ctx.fill();
 const presence=new T.Mesh(new T.PlaneGeometry(1.65,4.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:0,depthWrite:false}));presence.position.set(-1,0,-2.59);scene.add(presence);
 let brightness=1;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const title=document.querySelector('#gateway-title'),titleText=title.textContent,letters=[...titleText].map(char=>{const span=document.createElement('span');span.className='gateway-letter';span.textContent=char;span.dataset.original=char;if(char===' ')span.classList.add('gateway-space');return span});title.replaceChildren(...letters);title.setAttribute('aria-label',titleText);letters.forEach(span=>{span.setAttribute('aria-hidden','true');span.style.textAlign='center'});
 function sizeTitle(){const metrics=document.createElement('canvas').getContext('2d'),style=getComputedStyle(title),size=parseFloat(style.fontSize);metrics.font=style.fontSize+' '+style.fontFamily;for(const span of letters)span.style.width=((metrics.measureText(span.dataset.original).width+(parseFloat(style.letterSpacing)||0))/size)+'em'}sizeTitle();addEventListener('resize',sizeTitle);
 let textAt=20+Math.random()*55,textStart=-100,textDuration=3,textLetter=null,textMode=0;
 function restoreTitle(){for(const span of letters){span.textContent=span.dataset.original;span.style.opacity='1';span.style.transform='none'}}
 function syncControls(){document.querySelector('#gateway-angle').value=angle;document.querySelector('#gateway-still').textContent=still?'Motion: still':'Motion: subtle';document.querySelector('#gateway-still').setAttribute('aria-pressed',String(still))}
 function reset(){angle=panX=panY=0;zoom=1;syncControls()}
 document.querySelector('#gateway-left').onclick=()=>{angle=clamp(angle-.3,-1,1);syncControls()};document.querySelector('#gateway-right').onclick=()=>{angle=clamp(angle+.3,-1,1);syncControls()};document.querySelector('#gateway-angle').oninput=e=>{angle=Number(e.target.value)};
 document.querySelector('#gateway-reset').onclick=reset;document.querySelector('#gateway-still').onclick=()=>{still=!still;syncControls()};document.querySelector('#gateway-sound').onclick=()=>document.querySelector('#sound').click();
 document.querySelector('#gateway-enter').onclick=()=>{location.hash='still-room'};document.querySelector('#gateway-gallery').onclick=()=>{location.hash='gallery'};
 function begin(){const p=[...pointers.values()];gesture={angle,panX,panY,zoom,x:p[0]?.x,y:p[0]?.y,d:p.length>1?Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y):0}}
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
  if(!active)return;e.stopImmediatePropagation();if(type==='pointerdown'){canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});begin();return}
  if(!pointers.has(e.pointerId))return;
  if(type==='pointermove'){pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...pointers.values()];if(p.length>1&&gesture.d){zoom=clamp(gesture.zoom*Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)/gesture.d,1,2.4)}else{const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;angle=clamp(gesture.angle+dx/500,-1,1);panX=clamp(gesture.panX-dx*.0012,-1.8,1.8);panY=clamp(gesture.panY+dy*.0012,-1.5,1.5)}syncControls()}
  else{pointers.delete(e.pointerId);if(pointers.size)begin();else gesture=null}
 },{capture:true});
 canvas.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();e.stopImmediatePropagation();zoom=clamp(zoom-e.deltaY*.001,1,2.4)},{capture:true,passive:false});
 addEventListener('keydown',e=>{if(!active||e.target.matches('input'))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();if(e.key==='ArrowLeft')angle=clamp(angle-.2,-1,1);if(e.key==='ArrowRight')angle=clamp(angle+.2,-1,1);if(e.key==='ArrowUp')panY=clamp(panY+.05,-1.5,1.5);if(e.key==='ArrowDown')panY=clamp(panY-.05,-1.5,1.5);syncControls()}},{capture:true});
 function route(){active=!location.hash||location.hash==='#intro';ui.hidden=!active;document.querySelector('header').inert=active;if(active){document.body.dataset.screen='intro';document.title='Parallel Universe — The Still Room';for(const node of document.querySelectorAll('header,main,aside,footer,.zoom-control,#gallery-ui'))node.inert=true;soundscape.setRoom('intro');restoreTitle();textStart=-100;textAt=elapsed+20+Math.random()*55;flickerStart=shadowStart=-100;flickerAt=elapsed+10+Math.random()*25;shadowAt=elapsed+24+Math.random()*60;doorwayLights.reset(elapsed);pointers.clear();gesture=null;reset();currentAngle=currentX=currentY=0;currentZoom=1;document.querySelector('#gateway-enter').focus({preventScroll:true})}}
 addEventListener('hashchange',route);route();syncControls();
 return {get ready(){return ready},get active(){return active},snapshot(){return {active,angle,panX,panY,zoom,currentAngle,currentX,currentY,still,elapsed,flickerAt,shadowAt,textAt,brightness,loaded,profile,geometryParts:compositions[profile].userData.parts||0,chairAnimated:false,doorwayLights:doorwayLights.snapshot(),shadowOpacity:presence.material.opacity}},render(dt){
  if(document.hidden)return;elapsed+=dt;const ease=1-Math.exp(-5*dt);currentAngle+=(angle-currentAngle)*ease;currentX+=(panX-currentX)*ease;currentY+=(panY-currentY)*ease;currentZoom+=(zoom-currentZoom)*ease;
  if(elapsed>=flickerAt){flickerStart=elapsed;flickerDuration=.8+Math.random()*1.8;flickerStrength=.12+Math.random()*.18;flickerAt=elapsed+12+Math.random()*38}
  if(elapsed>=shadowAt){shadowStart=elapsed;shadowDuration=9+Math.random()*13;presence.position.x=(Math.random()<.5?-1:1)*(1.1+Math.random()*1.2);shadowAt=elapsed+shadowDuration+25+Math.random()*70}
  const f=(elapsed-flickerStart)/flickerDuration,s=(elapsed-shadowStart)/shadowDuration;brightness=still?1:1-(f>=0&&f<=1?Math.sin(f*Math.PI)**2*flickerStrength:0);light.intensity=28*brightness;
  presence.material.opacity=!still&&s>=0&&s<=1?Math.sin(s*Math.PI)**2*.22:0;presence.rotation.z=.07;presence.position.y=-.1+(!still?Math.sin(elapsed*.04)*.025:0);
  if(elapsed>=textAt){restoreTitle();textStart=elapsed;textDuration=2.2+Math.random()*2.5;const eligible=letters.filter(s=>s.dataset.original!==' ');textLetter=eligible[Math.floor(Math.random()*eligible.length)];textMode=Math.floor(Math.random()*3);textAt=elapsed+textDuration+38+Math.random()*105}
  const tp=(elapsed-textStart)/textDuration;restoreTitle();if(!still&&textLetter&&tp>=0&&tp<=1){const fade=Math.sin(tp*Math.PI)**2;textLetter.style.opacity=String(1-fade*.84);if(tp>.3&&tp<.68){if(textMode===1)textLetter.style.transform='rotate(180deg)';if(textMode===2)textLetter.textContent=({A:'\u039b',U:'\u2229',I:'\u22ee',E:'\u018e',R:'\u042f',L:'\u2143',N:'\u0418',V:'\u2228',P:'\u03a1',S:'\u01a7'})[textLetter.dataset.original]||'\u2223'}}
  const aspect=canvas.clientWidth/canvas.clientHeight;profile=innerWidth/innerHeight<.85?'mobile':'desktop';const portrait=profile==='mobile',w=portrait?4.3:8.4,h=portrait?7.2:5.2;
  doorwayLights.update(elapsed,dt,{still,profile});
  compositions.mobile.visible=portrait;compositions.desktop.visible=!portrait;
  light.position.y=h/2-.2;light.target.position.y=-h/2;
  const distance=Math.max((h+.95)/2/Math.tan(T.MathUtils.degToRad(18.5)),(w+1.05)/2/(Math.tan(T.MathUtils.degToRad(18.5))*aspect))+2.8;
  const r=Math.max(5,distance/currentZoom),yaw=currentAngle*T.MathUtils.degToRad(35);
  camera.aspect=aspect;camera.updateProjectionMatrix();camera.position.set(Math.sin(yaw)*r+currentX,currentY,Math.cos(yaw)*r);camera.lookAt(currentX,currentY,0);
  document.querySelector('#gateway-sound').textContent=soundscape.enabled?'Sound on':'Sound off';document.querySelector('#gateway-sound').setAttribute('aria-pressed',String(soundscape.enabled));renderer.render(scene,camera);
 }};
}
