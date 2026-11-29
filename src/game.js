import {createCrescent} from './crescent.js';
import * as T from '../assets/three.module.js';
import {surface,loadFurniture} from './room-detail.js';
import {carvedFrame} from './frame-art.js';
import {batchStatic} from './static-batch.js';
import {attachRound,chamberAccess} from './rounds.js';
import {createRoundUI} from './round-ui.js';
import {createGallery} from './gallery.js';
import {createGarden} from './garden.js';
import {createLullaby} from './lullaby.js';
import {createSoundscape} from './soundscape.js';
import {frameView} from './camera-view.js';
import {createBookcase} from './bookcase.js';
import {createMoth} from './moth.js';
import {createWorldLocks} from './world-locks.js';
import {loadPropDetails} from './prop-detail.js';
import {createGateway} from './gateway.js';
let roundUI,gallery,currentId='still-room',saveKey='parallel-universe-v2',completionTimer,activePuzzle=null;
const soundscape=createSoundscape({button:document.querySelector('#sound'),volumeInput:document.querySelector('#sound-volume')});
const worldLocks=createWorldLocks({onUnlock:event=>event.kind==='chamber'?soundscape.completeChamber():soundscape.cue('lock')});
document.querySelector('#audio-settings').onclick=()=>document.querySelector('#sound-settings').showModal();document.querySelector('#close-audio').onclick=()=>document.querySelector('#sound-settings').close();
const canvas=document.querySelector('#world');let scene=new T.Scene();scene.background=new T.Color('#111c18');scene.fog=new T.FogExp2('#111c18',.027);
const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4;
const camera=new T.PerspectiveCamera(37,1,.1,80);let room=new T.Group();scene.add(room);
const mat=(c,metal=0)=>new T.MeshStandardMaterial({color:c,roughness:metal?.35:.82,metalness:metal});
const wood=mat('#442b20'),dark=mat('#172c28'),gold=mat('#b48b41',.75),trim=mat('#6e613c',.5),cream=mat('#c0b694'),red=mat('#572e2b'),black=mat('#151c19');
wood.map=surface('wood');red.map=surface('velvet');red.roughness=.95;
const wallpaper=mat('#60725b');wallpaper.map=surface('wall');
function box(w,h,d,m,x,y,z,parent=room){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(r,m,x,y,z,parent=room){let o=new T.Mesh(new T.SphereGeometry(r,20,14),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function cyl(r1,r2,h,m,x,y,z,parent=room){let o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,24),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function ring(r,t,m,x,y,z,parent=room){let o=new T.Mesh(new T.TorusGeometry(r,t,8,40),m);o.position.set(x,y,z);parent.add(o);return o}
scene.add(new T.HemisphereLight('#b1c3a7','#281c10',2));let light=new T.SpotLight('#ffdca0',100,25,1,.65,1);light.position.set(-3,7,7);light.castShadow=true;light.shadow.mapSize.set(2048,2048);scene.add(light);scene.add(light.target);light.target.position.set(0,1,-1);let glow=new T.PointLight('#e6af5e',12,7);glow.position.set(-2,2.5,0);room.add(glow);
light.shadow.bias=-.00035;light.shadow.normalBias=.018;light.shadow.focus=.8;
// Gallery wall, panels, and the shadow of the monumental frame.
box(36,20,.3,dark,0,3,-3.8,scene);for(let x=-14;x<15;x+=3){box(.025,14,.06,trim,x,2,-3.6,scene);box(2.7,.025,.06,trim,x+1.5,-1,-3.6,scene)}
// The backing must sit BEHIND the complete wall thickness, never on its front face.
box(9.4,8.5,.2,black,0,1,-3.1).name='Room backing';box(7.8,.2,4.1,wood,0,-2.35,-.9);box(7.8,6.4,.15,wallpaper,0,.85,-2.8).name='Wallpaper back wall';box(.14,6.4,4,wallpaper,-3.9,.85,-.8);box(.14,6.4,4,wallpaper,3.9,.85,-.8);box(7.8,.14,4,mat('#35493c'),0,4,-.8);
for(let x=-3.7;x<3.9;x+=.43)box(.018,6,.02,trim,x,.8,-2.69);
for(let x=-3.8;x<3.8;x+=.5)box(.018,.012,4,trim,x,-2.24,-.8);
// Layered gilded frame with repeating beads and sculpted corner ornaments.
for(const [offset,width,depth] of [[0,.28,.5],[.23,.09,.62],[-.21,.08,.58],[.37,.06,.38]]){let w=8.6+offset*2,h=7+offset*2;box(w,width,depth,gold,0,1+h/2,1.36);box(w,width,depth,gold,0,1-h/2,1.36);box(width,h,depth,gold,-w/2,1,1.36);box(width,h,depth,gold,w/2,1,1.36)}
for(let x=-4.1;x<4.2;x+=.22){sphere(.055,gold,x,4.51,1.69);sphere(.055,gold,x,-2.51,1.69)}for(let y=-2.3;y<4.5;y+=.22){sphere(.055,gold,-4.31,y,1.69);sphere(.055,gold,4.31,y,1.69)}
// Carved acanthus scrolls: raised stems, tapered leaves, dark recesses.
const oldGold=mat('#75613a',.65),highlight=mat('#bd9e63',.65);
function scroll(cx,cy,sx,sy,scale=1){
 const points=[];
 for(let i=0;i<=48;i++){let t=i/48,a=t*Math.PI*3,r=.04+t*.43;points.push(new T.Vector3(cx+Math.cos(a)*r*sx*scale,cy+Math.sin(a)*r*sy*scale,1.76));}
 const stem=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),48,.025,6,false),highlight);room.add(stem);
 for(let i=14;i<45;i+=6){let v=points[i],leaf=sphere(.12,gold,v.x,v.y,1.75);leaf.scale.set(.43,1.5,.32);leaf.rotation.z=-i*.16*sx*sy;}
}
for(let x of [-4.2,4.2])for(let y of [-2.4,4.4]){
 const sx=-Math.sign(x),sy=y>1?-1:1;
 let base=box(.62,.62,.12,oldGold,x,y,1.65);base.rotation.z=Math.PI/4;
 scroll(x+sx*.27,y+sy*.25,sx,sy,.85);
 scroll(x+sx*.67,y,sx,-sy,.65);
 scroll(x,y+sy*.67,-sx,sy,.65);
 let jewel=sphere(.11,highlight,x,y,1.85);jewel.scale.z=.5;
}
for(let sign of [-1,1]){scroll(sign*.42,4.64,sign,1,.8);scroll(sign*.42,-2.64,sign,-1,.65);}
let crest=box(.21,.32,.11,highlight,0,4.94,1.73);crest.rotation.z=Math.PI/4;
carvedFrame(room,'gilt');
// Joined casework with supported, individually bound books.
const bookcase=createBookcase(room,{wood,trim,red,cream,dark,gold});
// Desk and upholstered chair.
const furnitureBefore=new Set(room.children);
box(3.6,.18,1.35,wood,-.6,-.65,-.8);for(let x of [-2.15,.95])for(let z of [-1.28,-.3]){cyl(.075,.12,1.5,wood,x,-1.48,z);sphere(.12,trim,x,-2.12,z)}box(3.2,.45,.85,wood,-.6,-.95,-.8);for(let x of [-1.4,.2])sphere(.065,gold,x,-.93,-.34);
box(1.1,.2,1,red,-.45,-1.25,.55);box(1.1,1.2,.15,red,-.45,-.55,1);for(let x of [-1,.1]){box(.07,2,.07,wood,x,-1.1,1);box(.07,.9,.07,wood,x,-1.8,.1)}
const fallbackFurniture=new T.Group();for(const child of [...room.children])if(!furnitureBefore.has(child))fallbackFurniture.add(child);room.add(fallbackFurniture);
const furnitureReady=loadFurniture(room,{'Walnut':wood,'Antique gilding':gold,'Oxblood velvet':red}).then(group=>{fallbackFurniture.visible=false;return group}).catch(error=>{console.warn(error.message);return fallbackFurniture});
// The hanging weight conceals the moth until the viewer peers around it.
box(.5,.7,.1,black,-3.38,2.7,-2.15);box(.30,.75,.18,trim,-3.06,2.7,.15);sphere(.07,gold,-3.06,3.14,.18);
for(let y=3.23;y<4;y+=.12)ring(.055,.012,gold,-3.06,y,.15);
ring(.09,.018,gold,-3.06,2.7,.255);box(.11,.012,.015,black,-3.06,2.7,.28);
// Wainscoting and cornice give the miniature its own architectural depth.
for(let y of [-1.25,3.72])box(7.7,.09,.12,trim,0,y,-2.62);
for(let x=-3.7;x<3.8;x+=.8){box(.055,.8,.08,wood,x,-1.75,-2.6);box(.68,.04,.08,wood,x+.37,-2.12,-2.6)}
// Oval portrait, mantle clock, lamp, rug, stacked letters.
const portraitFrame=sphere(.8,trim,-1.15,2.1,-2.55);portraitFrame.scale.set(.8,1.25,.08);
const portraitTexture=new T.TextureLoader().load('./assets/victorian-padlock-portrait.png');portraitTexture.colorSpace=T.SRGBColorSpace;portraitTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const completedPortraitTexture=new T.TextureLoader().load('./assets/victorian-padlock-portrait-complete.png');completedPortraitTexture.colorSpace=T.SRGBColorSpace;completedPortraitTexture.anisotropy=portraitTexture.anisotropy;
const portraitImage=new T.Mesh(new T.CircleGeometry(1,96),new T.MeshStandardMaterial({map:portraitTexture,roughness:1,metalness:0}));portraitImage.name='Static Victorian padlock portrait';portraitImage.position.set(-1.15,2.1,-2.34);portraitImage.scale.set(.54,.87,1);room.add(portraitImage);
const unease={lookedAway:false,changed:false};
const dustGeo=new T.BufferGeometry(),dustPositions=[];for(let i=0;i<55;i++)dustPositions.push(Math.sin(i*127.1)*3.5,Math.cos(i*61.7)*2.6+1,Math.sin(i*47.3)*1.3-.4);dustGeo.setAttribute('position',new T.Float32BufferAttribute(dustPositions,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:'#e4d0a2',size:.018,transparent:true,opacity:.24,depthWrite:false}));scene.add(dust);
cyl(.22,.3,.09,gold,-1.85,-.49,-.9);cyl(.035,.035,.8,gold,-1.85,-.05,-.9);cyl(.25,.47,.43,cream,-1.85,.45,-.9);sphere(.06,cream,-1.85,.75,-.9);
box(.8,.8,.24,wood,.55,-.15,-1.12);ring(.26,.03,gold,.55,-.08,-.97);let clock= new T.Mesh(new T.CircleGeometry(.25,32),cream);clock.position.set(.55,-.08,-.96);room.add(clock);box(.018,.19,.01,black,.55,0,-.94);let hand=box(.15,.018,.01,black,.62,-.08,-.94);
box(3.4,.025,2,red,-.4,-2.22,-.1);for(let x of [-1.9,1.1])box(.035,.03,1.8,gold,x,-2.20,-.1);for(let z of [-.95,.75])box(3,.03,.035,gold,-.4,-2.20,z);
for(let i=0;i<3;i++){let p=box(.6,.025,.4,cream,-.65+i*.03,-.52+i*.03,-.75);p.rotation.y=.2*i}
// Objects have real depth. Side keepsakes sit behind foreground architecture.
let items=[{name:'The brass key',icon:'⚿',hint:'A key rests where letters go unanswered.',p:[-1.3,-.4,-.25],kind:'key'},{name:'A crimson heart',icon:'♥',hint:'Peer from the left of the wooden pillar beside the books.',p:[3.18,-.65,-1.4],kind:'heart',side:-1},{name:'The wandering moth',icon:'✧',hint:'Peer from the right of the hanging brass weight, high on the left wall.',p:[-3.38,2.7,-1.9],kind:'moth',side:1},{name:'The iron key',icon:'⚿',hint:'A small iron key rests in the cupboard beneath the desk.',p:[-1.7,-1.9,-1],kind:'key'},{name:'The little moon',icon:'☾',hint:'A sliver of moon has settled on the upper shelf.',p:[2.63,2.65,-1.75],kind:'moon'}];
let saved;try{saved=JSON.parse(localStorage.getItem('parallel-universe-v2')||'[]')}catch{saved=[]}let found=new Set(Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&i>=0&&i<items.length):[]);let targets=[];
for(let [i,it] of items.entries()){let g=new T.Group();g.position.set(...it.p);room.add(g);it.group=g;g.userData.item=i;if(it.kind==='key'){const metal=i===3?mat('#77746c',.6,.65):gold;ring(.085,.025,metal,0,0,0,g);box(.035,.26,.04,metal,0,-.17,0,g);box(.1,.035,.04,metal,.03,-.27,0,g)}if(it.kind==='heart'){for(let x of [-.055,.055])sphere(.09,red,x,.035,0,g);let h=box(.15,.15,.1,red,0,-.055,0,g);h.rotation.z=Math.PI/4}if(it.kind==='moth')createMoth(g);if(it.kind==='eye'){sphere(.13,cream,0,0,0,g);sphere(.065,dark,0,0,.11,g);sphere(.03,black,0,0,.16,g)}if(it.kind==='moon'){createCrescent(g,gold)}sphere(.19,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,0,0,g).castShadow=false;g.traverse(o=>{if(o.isMesh){o.userData.item=i;targets.push(o)}})}
const list=document.querySelector('#objects'),message=document.querySelector('#message');
function update(){
 if(currentId==='still-room'&&activePuzzle){const completed=activePuzzle.round?.state.finished===true;portraitImage.material.map=completed?completedPortraitTexture:portraitTexture;portraitImage.userData.completed=completed;}
 const next=activePuzzle?.round?.next()??items.findIndex((_,i)=>!found.has(i));
 list.innerHTML=items.map((it,i)=>found.has(i)?`<li class="found" aria-label="Recorded: ${it.name}"><span class="icon">${it.icon}</span><span class="trace-label">${it.name}</span></li>`:`<li class="${i===next?'current':'unknown'}" aria-label="Trace ${i+1}${i===next?' current':' undiscovered'}"><span class="icon">${i+1}</span><span class="trace-label">${i===next?'Follow the current clue':'Undiscovered trace'}</span></li>`).join('');
 items.forEach((it,i)=>it.group.visible=!found.has(i));activePuzzle?.sync?.();document.querySelector('#count').textContent=`${found.size} / 5 TRACES`;
 gallery?.setProgress(found.size,currentId,activePuzzle?.round?.state.finished===true);
 document.querySelector('#hint').textContent=found.size<5?'Reveal a whisper':activePuzzle?.round?.state.finished?'Room unlocked':'Test the chamber';
 document.querySelector('#hint').hidden=found.size===5&&activePuzzle?.round?.state.finished!==true;
 document.querySelector('#threshold-button').hidden=found.size<5||activePuzzle?.round?.state.finished===true;
 try{localStorage.setItem(saveKey,JSON.stringify([...found]))}catch{}
}update();
hand.name='Clock minute hand';hand.userData.dynamic=true;batchStatic(room);
const hintSteps=new Map();
let angle=0,current=0,vertical=0,currentVertical=0,zoom=1,currentZoom=1,hintIndex=-1,hintUntil=0;
let panX=0,panY=0,currentPanX=0,currentPanY=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),slider=document.querySelector('#angle'),zoomSlider=document.querySelector('#zoom');
function setAngle(v){angle=clamp(Number(v),-1,1);slider.value=angle}
function setPan(x,y){const extent=clamp((zoom-1)/1.5,0,1);panX=clamp(x,-3.5*extent,3.5*extent);panY=clamp(y,-2.7*extent,2.7*extent)}
function setZoom(v){zoom=clamp(Number(v),1,2.5);setPan(panX,panY);zoomSlider.value=zoom;document.querySelector('#zoom-value').textContent=zoom.toFixed(1)+'×';canvas.dataset.navigation=zoom>1.05?'pan':'look';document.querySelector('.zoom-control > span').textContent=zoom>1.05?'DRAG TO PAN':'PEER CLOSER'}
slider.oninput=()=>setAngle(slider.value);zoomSlider.oninput=()=>setZoom(zoomSlider.value);
document.querySelector('#left').onclick=()=>setAngle(angle-.3);document.querySelector('#right').onclick=()=>setAngle(angle+.3);
let motion=false,baseline=null,motionTimer;
const motionButton=document.querySelector('#motion');
function stopMotion(){motion=false;baseline=null;clearTimeout(motionTimer);motionButton.textContent='Motion off';motionButton.setAttribute('aria-pressed','false')}
document.querySelector('#reset').onclick=()=>{setAngle(0);vertical=0;setZoom(1);setPan(0,0);baseline=null};
motionButton.onclick=async()=>{
 if(motion){stopMotion();return}
 if(!window.isSecureContext||!window.DeviceOrientationEvent){message.textContent='Motion is unavailable here. Swipe to look around.';return}
 try{
  if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted'){message.textContent='Motion permission was declined. Swipe controls are ready.';return}
  motion=true;baseline=null;motionButton.textContent='Motion on';motionButton.setAttribute('aria-pressed','true');message.textContent='Hold comfortably. Tilt gently to peer inside. Center view recalibrates.';
  motionTimer=setTimeout(()=>{if(!baseline){stopMotion();message.textContent='No motion sensor detected. Swipe to look around.'}},3000);
 }catch{stopMotion();message.textContent='Motion could not start. Swipe controls are ready.'}
};
addEventListener('deviceorientation',e=>{
 if(!motion||e.beta===null||e.gamma===null||document.hidden)return;
 const radians=(screen.orientation?.angle||0)*Math.PI/180;
 const x=e.gamma*Math.cos(radians)+e.beta*Math.sin(radians),y=e.beta*Math.cos(radians)-e.gamma*Math.sin(radians);
 if(!baseline){baseline={x,y,a:angle,v:vertical};clearTimeout(motionTimer)}
 setAngle(baseline.a+(x-baseline.x)/22);vertical=clamp(baseline.v+(y-baseline.y)/35,-1,1);
});
addEventListener('orientationchange',()=>{baseline=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMotion()});
addEventListener('keydown',e=>{if(gallery?.active||e.target.matches('input,button'))return;if(e.key==='ArrowLeft')setAngle(angle-.12);if(e.key==='ArrowRight')setAngle(angle+.12);if(e.key==='+'||e.key==='=')setZoom(zoom+.15);if(e.key==='-')setZoom(zoom-.15)});
const pointers=new Map();let gesture=null,gestureMoved=false;
function beginGesture(){const p=[...pointers.values()],rect=canvas.getBoundingClientRect();gesture={a:angle,v:vertical,z:zoom,px:panX,py:panY,x:p[0]?.x,y:p[0]?.y,cx:p.length>1?(p[0].x+p[1].x)/2:p[0]?.x,cy:p.length>1?(p[0].y+p[1].y)/2:p[0]?.y,d:p.length>1?Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y):0,worldPerPixel:2*(camera.position.z+.8)*Math.tan(T.MathUtils.degToRad(camera.fov/2))/Math.max(rect.height,1)}}
canvas.onpointerdown=e=>{if(gallery?.active)return;if(motion)stopMotion();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1)gestureMoved=false;else gestureMoved=true;beginGesture();canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...pointers.values()];
 if(p.length>1){gestureMoved=true;let d=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y);if(gesture.d>8)setZoom(gesture.z*d/gesture.d);setPan(gesture.px-((p[0].x+p[1].x)/2-gesture.cx)*gesture.worldPerPixel,gesture.py+((p[0].y+p[1].y)/2-gesture.cy)*gesture.worldPerPixel)}
 else{let dx=p[0].x-gesture.x,dy=p[0].y-gesture.y;if(Math.hypot(dx,dy)>(e.pointerType==='touch'?12:7))gestureMoved=true;if(gesture.z>1.05){setPan(gesture.px-dx*gesture.worldPerPixel,gesture.py+dy*gesture.worldPerPixel)}else{setAngle(gesture.a+dx/190);vertical=clamp(gesture.v+dy/220,-1,1)}}
};
const ray=new T.Raycaster();
canvas.onpointerup=e=>{
 if(!pointers.has(e.pointerId))return;
 if(!gestureMoved&&pointers.size===1){const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
 const hits=ray.intersectObjects(room.children,true),hit=hits.find(h=>h.object.visible&&h.object.parent.visible);
 if(hit?.object.userData.action){const result=activePuzzle?.interact?.(hit.object.userData.action);if(result){message.textContent=result.message;update();if(result.unlock||result.cue==='lock'){worldLocks.unlock({id:currentId+'/'+hit.object.userData.action,room:currentId,source:currentId,...result.unlock})}else if(result.cue)soundscape.cue(result.cue);if(result.completed)document.querySelector('#complete').showModal();else if(result.final)roundUI.openTest()}}
 else if(hit&&hit.object.userData.item!==undefined){let i=hit.object.userData.item;if(activePuzzle?.canCollect&&!activePuzzle.canCollect(i)){message.textContent=activePuzzle.blockedHint}else{found.add(i);const pickup=items[i].pickupSound||(/key/i.test(items[i].name)?'key':/paper|book|page|note|letter|money|bill/i.test(items[i].name)?'paper':null);if(pickup)soundscape.cue(pickup);update();message.textContent=activePuzzle?.onCollect?.(i)||`${items[i].name} remembers your touch.`}}
 else message.textContent='Nothing here… try looking a little further inside.';
 }
 pointers.delete(e.pointerId);if(pointers.size){gestureMoved=true;beginGesture()}else gesture=null;
};
function cancelPointer(e){pointers.delete(e.pointerId);gestureMoved=true;if(pointers.size)beginGesture();else gesture=null}
canvas.onpointercancel=cancelPointer;canvas.onlostpointercapture=cancelPointer;
canvas.addEventListener('wheel',e=>{if(gallery?.active)return;e.preventDefault();setZoom(zoom-e.deltaY*.0015)},{passive:false});
document.querySelector('#hint').onclick=()=>{
 hintIndex=activePuzzle.round.next();if(hintIndex<0){if(activePuzzle.round.state.finished)document.querySelector('#complete').showModal();else roundUI.openTest();return}
 const key=currentId+':'+hintIndex,step=(hintSteps.get(key)||0)+1;hintSteps.set(key,step);const item=items[hintIndex];
 message.textContent=step===1?activePuzzle.round.clue():activePuzzle.hintFor(hintIndex);
 if(step>=3){stopMotion();document.querySelector('#reset').click();setAngle(activePuzzle.round.focus().side);if(activePuzzle.canCollect(hintIndex))hintUntil=performance.now()+7000}
};
document.querySelector('#return-room').onclick=()=>{document.querySelector('#complete').close();message.textContent='This room remains unlocked. Your progress is saved.'};
document.querySelector('#again').onclick=()=>{clearTimeout(completionTimer);worldLocks.resetLocal(currentId);found.clear();if(currentId==='still-room'){unease.lookedAway=unease.changed=false;hand.rotation.z=0}activePuzzle.reset();update();document.querySelector('#complete').close();document.querySelector('#reset').click();hintIndex=-1;for(const key of hintSteps.keys())if(key.startsWith(currentId+':'))hintSteps.delete(key);message.textContent=activePuzzle.round.clue()};
const still={id:'still-room',title:'The Still Room',chapter:'THE FIRST THRESHOLD',intro:'Some things were never meant to leave the frame.',scene,room,items,found,saveKey};
const garden=createGarden(),lullaby=createLullaby(),puzzles={'still-room':still,'glass-garden':garden,'last-lullaby':lullaby};
const propDetailsReady=Promise.all(Object.values(puzzles).map(p=>loadPropDetails(p.room,p.id))).then(groups=>{gallery?.refreshPreview();return groups}).catch(error=>{console.warn(error.message);return []});
Object.values(puzzles).forEach(attachRound);
portraitImage.material.map=still.round.state.finished?completedPortraitTexture:portraitTexture;portraitImage.userData.completed=still.round.state.finished;
const canEnter=chamberAccess(puzzles);
roundUI=createRoundUI(()=>activePuzzle,newlyFinished=>{if(newlyFinished)worldLocks.unlock({id:currentId+'/threshold',room:currentId,source:currentId,kind:'chamber'});update();message.textContent='The latch gives way. The next chamber is open.';document.querySelector('#complete').showModal()});
function enterPuzzle(id){
 clearTimeout(completionTimer);stopMotion();pointers.clear();gesture=null;
 const puzzle=puzzles[id]||still;activePuzzle=puzzle;currentId=puzzle.id;soundscape.setRoom(currentId);({scene,room,items,found,saveKey}=puzzle);
 document.querySelector('main h1').textContent=puzzle.title;document.querySelector('main .chapter').textContent=puzzle.chapter;document.querySelector('main .intro').textContent=puzzle.intro;document.title='Parallel Universe — '+puzzle.title;
 document.querySelector('#complete h2').textContent=currentId==='still-room'?'You found them. But something found you.':currentId==='glass-garden'?'The garden is quiet. Its shadows are not.':'The music has stopped. The room is still listening.';
 document.querySelector('#complete p').textContent=puzzle.title+' has released its keepsakes.';
 document.querySelector('#next-frame').hidden=currentId==='last-lullaby';
 update();document.querySelector('#reset').click();current=currentVertical=currentPanX=currentPanY=0;currentZoom=1;hintIndex=-1;message.textContent=puzzle.round.clue();
}
gallery=createGallery(renderer,still.room,{gardenRoom:garden.room,lullabyRoom:lullaby.room,canEnter,onEnter:enterPuzzle,onLeave(){roundUI.close();soundscape.setRoom('gallery');clearTimeout(completionTimer);stopMotion();pointers.clear();gesture=null;const completion=document.querySelector('#complete');if(completion.open)completion.close();document.title='Parallel Universe — The Gallery';queueMicrotask(()=>gallery.refreshPreview())}});
for(const puzzle of Object.values(puzzles))gallery.setProgress(puzzle.found.size,puzzle.id,puzzle.round.state.finished);
const gateway=createGateway(renderer,soundscape);
furnitureReady.then(()=>gallery.refreshPreview());
function resize(){const rect=canvas.getBoundingClientRect();renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix()}
addEventListener('resize',resize);new ResizeObserver(resize).observe(canvas);resize();let lastTime=0;
function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-lastTime)/1000,.05);lastTime=t;if(gateway.active){gateway.render(dt);return}if(gallery.active){gallery.render(dt,t);return}const smooth=1-Math.exp(-9*dt);current+=(angle-current)*smooth;currentVertical+=(vertical-currentVertical)*smooth;currentZoom+=(zoom-currentZoom)*smooth;
 currentPanX+=(panX-currentPanX)*smooth;currentPanY+=(panY-currentPanY)*smooth;
 const view=frameView({angle:current,vertical:currentVertical,zoom:currentZoom,panX:currentPanX,panY:currentPanY,aspect:camera.aspect,mobile:innerWidth<800});
 camera.position.set(...view.eye);camera.lookAt(...view.target);
 if(currentId!=='still-room'){const event=activePuzzle.tick(current);if(event){update();message.textContent=event}}
 if(currentId==='still-room'&&found.size>0&&Math.abs(current)>.7)unease.lookedAway=true;
 if(currentId==='still-room'&&unease.lookedAway&&!unease.changed&&Math.abs(current)<.18){unease.changed=true;hand.rotation.z=-Math.PI/3}
 dust.position.y=Math.sin(t*.00012)*.08;
 items.forEach((it,i)=>it.group.scale.setScalar(i===hintIndex&&t<hintUntil?1.3+Math.sin(t*.007)*.2:1));glow.intensity=12+Math.sin(t*.003)*.8;renderer.render(scene,camera)}requestAnimationFrame(animate);
export { items, camera, renderer, furnitureReady, unease, room, garden, lullaby, puzzles, soundscape, bookcase, worldLocks, propDetailsReady, gateway };


