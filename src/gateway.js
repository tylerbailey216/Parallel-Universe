import * as T from '../assets/three.module.js';

export function createGateway(renderer,soundscape){
 const ui=document.querySelector('#gateway-ui'),canvas=renderer.domElement,scene=new T.Scene();scene.background=new T.Color('#060707');
 const camera=new T.PerspectiveCamera(37,1,.1,40),loader=new T.TextureLoader();let active=false,angle=0,panX=0,panY=0,zoom=1,currentAngle=0,currentX=0,currentY=0,currentZoom=1,elapsed=0,flickerAt=10+Math.random()*25,flickerStart=-100,flickerDuration=1,flickerStrength=.2,shadowAt=24+Math.random()*60,shadowStart=-100,shadowDuration=12,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pointers=new Map();let gesture;
 function texture(path){const t=loader.load(path);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
 const plateMaterial=new T.MeshBasicMaterial({map:texture('./assets/gateway-room.png')}),plate=new T.Mesh(new T.PlaneGeometry(14.66,8.25),plateMaterial);plate.position.z=-2;scene.add(plate);
 const chairMaterial=new T.MeshBasicMaterial({map:texture('./assets/gateway-chair.png'),transparent:true,depthWrite:false}),chair=new T.Mesh(new T.PlaneGeometry(1.13,1.72),chairMaterial);chair.position.set(0,-.52,.1);scene.add(chair);
 // A diffuse floor contact shadow anchors the foreground layer.
 function paintedTexture(draw){const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));return new T.CanvasTexture(c)}
 const contact=paintedTexture(x=>{const g=x.createRadialGradient(128,128,10,128,128,120);g.addColorStop(0,'#000b');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,256,256)});
 const floorShadow=new T.Mesh(new T.PlaneGeometry(1.8,.38),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}));floorShadow.position.set(.07,-1.39,.05);scene.add(floorShadow);
 const presenceTexture=paintedTexture(x=>{x.filter='blur(22px)';x.fillStyle='#000';x.beginPath();x.ellipse(128,62,20,30,0,0,Math.PI*2);x.fill();x.beginPath();x.ellipse(128,174,47,102,-.08,0,Math.PI*2);x.fill()});
 const presence=new T.Mesh(new T.PlaneGeometry(1.65,4.1),new T.MeshBasicMaterial({map:presenceTexture,transparent:true,opacity:0,depthWrite:false}));presence.position.set(-2.1,-.1,-1.8);scene.add(presence);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const title=document.querySelector('#gateway-title'),titleText=title.textContent,letters=[...titleText].map(char=>{const span=document.createElement('span');span.className='gateway-letter';span.textContent=char;span.dataset.original=char;return span});title.replaceChildren(...letters);title.setAttribute('aria-label',titleText);letters.forEach(span=>{span.setAttribute('aria-hidden','true');span.style.textAlign='center'});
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
  if(type==='pointermove'){pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...pointers.values()];if(p.length>1&&gesture.d){zoom=clamp(gesture.zoom*Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)/gesture.d,1,1.18)}else{const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;angle=clamp(gesture.angle+dx/500,-1,1);panX=clamp(gesture.panX-dx*.0012,-.32,.32);panY=clamp(gesture.panY+dy*.0012,-.22,.22)}syncControls()}
  else{pointers.delete(e.pointerId);if(pointers.size)begin();else gesture=null}
 },{capture:true});
 canvas.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();e.stopImmediatePropagation();zoom=clamp(zoom-e.deltaY*.00025,1,1.18)},{capture:true,passive:false});
 addEventListener('keydown',e=>{if(!active||e.target.matches('input'))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();if(e.key==='ArrowLeft')angle=clamp(angle-.2,-1,1);if(e.key==='ArrowRight')angle=clamp(angle+.2,-1,1);if(e.key==='ArrowUp')panY=clamp(panY+.05,-.22,.22);if(e.key==='ArrowDown')panY=clamp(panY-.05,-.22,.22);syncControls()}},{capture:true});
 function route(){active=!location.hash||location.hash==='#intro';ui.hidden=!active;document.querySelector('header').inert=active;if(active){document.body.dataset.screen='intro';document.title='Parallel Universe — The Still Room';for(const node of document.querySelectorAll('header,main,aside,footer,.zoom-control,#gallery-ui'))node.inert=true;soundscape.setRoom('intro');restoreTitle();textStart=-100;textAt=elapsed+20+Math.random()*55;flickerStart=shadowStart=-100;flickerAt=elapsed+10+Math.random()*25;shadowAt=elapsed+24+Math.random()*60;pointers.clear();gesture=null;reset();currentAngle=currentX=currentY=0;currentZoom=1;document.querySelector('#gateway-enter').focus({preventScroll:true})}}
 addEventListener('hashchange',route);route();syncControls();
 return {get active(){return active},snapshot(){return {active,angle,panX,panY,zoom,currentAngle,currentX,currentY,still,elapsed,flickerAt,shadowAt,textAt,brightness:plateMaterial.color.r,shadowOpacity:presence.material.opacity}},render(dt){
  if(document.hidden)return;elapsed+=dt;const ease=1-Math.exp(-5*dt);currentAngle+=(angle-currentAngle)*ease;currentX+=(panX-currentX)*ease;currentY+=(panY-currentY)*ease;currentZoom+=(zoom-currentZoom)*ease;
  if(elapsed>=flickerAt){flickerStart=elapsed;flickerDuration=.8+Math.random()*1.8;flickerStrength=.12+Math.random()*.18;flickerAt=elapsed+12+Math.random()*38}
  if(elapsed>=shadowAt){shadowStart=elapsed;shadowDuration=9+Math.random()*13;presence.position.x=(Math.random()<.5?-1:1)*(1.1+Math.random()*1.2);shadowAt=elapsed+shadowDuration+25+Math.random()*70}
  const f=(elapsed-flickerStart)/flickerDuration,s=(elapsed-shadowStart)/shadowDuration,brightness=still?1:1-(f>=0&&f<=1?Math.sin(f*Math.PI)**2*flickerStrength:0);plateMaterial.color.setScalar(brightness);chairMaterial.color.setScalar(brightness*.9);
  presence.material.opacity=!still&&s>=0&&s<=1?Math.sin(s*Math.PI)**2*.22:0;presence.rotation.z=.07;presence.position.y=-.1+(!still?Math.sin(elapsed*.04)*.025:0);
  if(elapsed>=textAt){restoreTitle();textStart=elapsed;textDuration=2.2+Math.random()*2.5;const eligible=letters.filter(s=>s.dataset.original!==' ');textLetter=eligible[Math.floor(Math.random()*eligible.length)];textMode=Math.floor(Math.random()*3);textAt=elapsed+textDuration+38+Math.random()*105}
  const tp=(elapsed-textStart)/textDuration;restoreTitle();if(!still&&textLetter&&tp>=0&&tp<=1){const fade=Math.sin(tp*Math.PI)**2;textLetter.style.opacity=String(1-fade*.84);if(tp>.3&&tp<.68){if(textMode===1)textLetter.style.transform='rotate(180deg)';if(textMode===2)textLetter.textContent=({A:'Λ',U:'∩',I:'⋮',E:'Ǝ',R:'Я',L:'⅃',N:'И',V:'∨',P:'Ρ',S:'Ƨ'})[textLetter.dataset.original]||'∣'}}
  const r=11.2/currentZoom,yaw=currentAngle*T.MathUtils.degToRad(3.5),drift=still?0:Math.sin(elapsed*.071)*.012;camera.aspect=canvas.clientWidth/canvas.clientHeight;camera.updateProjectionMatrix();camera.position.set(Math.sin(yaw)*r+currentX,.03+currentY+drift,-2+Math.cos(yaw)*r);camera.lookAt(currentX,currentY,-2);
  document.querySelector('#gateway-sound').textContent=soundscape.enabled?'Sound on':'Sound off';document.querySelector('#gateway-sound').setAttribute('aria-pressed',String(soundscape.enabled));renderer.render(scene,camera);
 }};
}
