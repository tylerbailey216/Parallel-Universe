import {createCrescent} from './crescent.js';
import * as T from '../assets/three.module.js';
import {inscription} from './inscriptions.js';
import {carvedFrame} from './frame-art.js';
import {surface} from './room-detail.js';
import {batchStatic} from './static-batch.js';

export function createLullaby(){
 const scene=new T.Scene();scene.background=new T.Color('#1d263b');scene.fog=new T.FogExp2('#24304a',.02);const room=new T.Group();scene.add(room);
 const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:metalness?.4:.85});
 const ivory=mat('#c6bea9'),rose=mat('#a88671',.65),wood=mat('#715249'),blue=mat('#596782'),velvet=mat('#796c87'),night=mat('#283b58'),gold=mat('#c5af78',.6),black=mat('#202436');
 wood.map=surface('wood');velvet.map=surface('velvet');velvet.roughness=.96;blue.map=surface('plaster');ivory.map=surface('plaster');
 carvedFrame(room,'lunar');
 function box(w,h,d,m,x,y,z,parent=room){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function ball(r,m,x,y,z,parent=room){const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
 function tube(points,m,r=.025,parent=room){const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),28,r,6,false),m);parent.add(o);return o}
 function ring(r,t,m,x,y,z,parent=room){const o=new T.Mesh(new T.TorusGeometry(r,t,8,32),m);o.position.set(x,y,z);parent.add(o);return o}
 scene.add(new T.HemisphereLight('#b8cbe6','#3c3348',1.55));const moonlight=new T.SpotLight('#d4e5ff',85,28,.95,.7,1);moonlight.position.set(-4,7,7);moonlight.target.position.set(0,0,-1);moonlight.castShadow=true;moonlight.shadow.mapSize.set(2048,2048);moonlight.shadow.bias=-.0002;moonlight.shadow.normalBias=.025;scene.add(moonlight,moonlight.target);
 const lamp=new T.PointLight('#ffd5a0',7,8);lamp.position.set(1.5,.6,-.6);room.add(lamp);
 box(35,20,.2,mat('#253148'),0,2,-3.6);box(9.4,8.5,.2,black,0,1,-3.1).name='Nursery backing';box(7.8,6.4,.15,blue,0,.85,-2.8).name='Nursery back wall';box(7.8,.18,4.2,wood,0,-2.35,-.85);
 for(const x of [-3.9,3.9])box(.13,6.4,4,blue,x,.85,-.8);box(7.8,.13,4,night,0,4,-.8);
 for(let x=-3.7;x<4;x+=.5)box(.016,.012,4,rose,x,-2.25,-.85);
 for(let y of [-1.3,3.7])box(7.7,.07,.10,ivory,0,y,-2.65);for(let x=-3.7;x<4;x+=.75)box(.04,.8,.06,ivory,x,-1.78,-2.65);
 for(const [offset,t,depth] of [[0,.23,.45],[.22,.07,.5],[-.19,.06,.48],[.34,.045,.3]]){let w=8.6+offset*2,h=7+offset*2;for(let y of [1-h/2,1+h/2])box(w,t,depth,rose,0,y,1.36);for(let x of [-w/2,w/2])box(t,h,depth,rose,x,1,1.36)}
 for(let x of [-4.2,4.2])for(let y of [-2.4,4.4]){const sx=-Math.sign(x),sy=-Math.sign(y-1);tube([[x+sx*.6,y,1.7],[x+sx*.16,y+sy*.12,1.76],[x+sx*.12,y+sy*.6,1.7]],gold,.035);for(let j=0;j<3;j++)ring(.1+j*.035,.017,rose,x+sx*.18,y+sy*.18,1.75)}
 for(let x=-4;x<4.1;x+=.22)for(let y of [-2.5,4.5])ball(.045,gold,x,y,1.65);
 // A moonlit window and weighted curtains. Every overlay is ahead of the wall.
 box(2.55,2.75,.10,ivory,-.8,2,-2.61);box(2.37,2.57,.05,night,-.8,2,-2.53);box(.045,2.55,.07,ivory,-.8,2,-2.46);box(2.35,.045,.07,ivory,-.8,2,-2.46);
 const moon=ball(.35,ivory,-.28,2.65,-2.43);moon.scale.z=.13;ball(.31,night,-.13,2.76,-2.38).scale.z=.15;
 for(const x of [-2.45,.8])for(let j=0;j<4;j++){const curtain=box(.17,3.15,.13,velvet,x+j*.15,2,-2.27);curtain.rotation.z=(j%2?.02:-.02)}
 box(.30,2.2,.16,velvet,-2.7,2.95,.2);tube([[-2.7,4,.2],[-2.7,4.15,-1],[-2.7,4,-2.3]],rose,.035);
 // Empty crib, padded mattress, spindles and a stitched rug.
 box(2.9,.18,1.45,ivory,-.9,-1.5,-.55);box(2.7,.13,1.25,velvet,-.9,-1.34,-.55);
 for(const x of [-2.36,.56])for(let z of [-1.25,.2]){box(.085,1.9,.085,ivory,x,-1.25,z);ball(.10,gold,x,-.25,z)}
 for(const z of [-1.25,.2]){for(let x=-2.2;x<.5;x+=.22)box(.035,.83,.035,ivory,x,-.93,z);box(2.9,.075,.075,ivory,-.9,-.5,z)}
 for(const x of [-2.36,.56]){for(let z=-1.1;z<.2;z+=.22)box(.035,.83,.035,ivory,x,-.93,z);box(.075,.075,1.45,ivory,x,-.5,-.55)}
 box(3.8,.025,2.15,velvet,-.55,-2.22,-.05);for(let x of [-2.3,1.2])box(.025,.01,1.9,gold,x,-2.20,-.05);
 // Toy chest, lamp, and narrow cabinet stile concealing a porcelain button.
 box(1.6,1.1,.95,wood,1.9,-1.62,-1);box(1.7,.12,1.05,rose,1.9,-1.0,-1);ring(.065,.018,gold,1.9,-1.5,-.5);
 box(.6,.08,.5,gold,1.65,-.9,-1);box(.035,.72,.035,gold,1.65,-.5,-1);const shade=ball(.34,ivory,1.65,-.05,-1);shade.scale.set(1,.65,1);
 box(1.3,4.2,.14,wood,3.05,-.1,-2.25);box(.30,4.3,.32,ivory,2.70,-.05,.25);box(1.3,.12,2.5,rose,3.05,2.1,-1);box(.4,.14,.4,rose,2.70,-2.15,.25);
 // A quiet hanging mobile. Its bird changes direction only after a look away.
 const mobile=new T.Group();mobile.name='Nursery mobile';mobile.position.set(.25,2.8,-1);room.add(mobile);tube([[0,.95,0],[0,.2,0]],gold,.012,mobile);tube([[-.6,0,0],[0,.2,0],[.6,0,0]],rose,.025,mobile);
 for(let j=0;j<3;j++){tube([[j*.5-.5,.03,0],[j*.5-.5,-.35-(j%2)*.12,0]],gold,.01,mobile);ball(.09,ivory,j*.5-.5,-.43-(j%2)*.12,0,mobile).scale.set(1.5,.7,.25)}
 box(.08,.035,.025,gold,-.34,-.43,0,mobile);tube([[-.52,-.4,.03],[-.6,-.26,.03],[-.42,-.37,.03]],ivory,.025,mobile);
 const unease={lookedAway:false,changed:false};
 const musicBox=new T.Group();musicBox.name='Nursery music box';musicBox.position.set(2.05,-.72,-.37);room.add(musicBox);box(.67,.28,.48,rose,0,0,0,musicBox);const lid=new T.Group();lid.position.set(0,.14,-.24);musicBox.add(lid);box(.72,.055,.52,gold,0,0,.24,lid);const emblem=inscription('☾',.30,.19,'#d8c594','#615063');emblem.position.set(0,0,.25);musicBox.add(emblem);musicBox.traverse(o=>{if(o.isMesh)o.userData.action='wind-music-box'});
 let mechanism={opened:false,revealed:false};try{const saved=JSON.parse(localStorage.getItem('parallel-lullaby-mechanism-v1')||'{}');mechanism.opened=saved.opened===true;mechanism.revealed=saved.revealed===true&&mechanism.opened}catch{}
 function saveMechanism(){try{localStorage.setItem('parallel-lullaby-mechanism-v1',JSON.stringify(mechanism))}catch{}}
 const items=[
  {name:'The music-box key',icon:'⚿',hint:'The key rests on the left edge of the toy chest, near the lamp.',p:[1.15,-.82,-.4],kind:'key'},
  {name:'A porcelain button',icon:'◉',hint:'Peer from the left of the tall ivory cabinet post.',p:[2.95,-1.7,-1.6],kind:'button',side:-1},
  {name:'The paper bird',icon:'❧',hint:'Peer from the right of the curtain hanging near the left wall.',p:[-3,2.5,-1.9],kind:'bird',side:1},
  {name:'A tiny slipper',icon:'♧',hint:'Someone left a slipper on the rug beside the crib.',p:[-1.8,-2.04,.55],kind:'shoe'},
  {name:'The unwinding moon',icon:'☾',hint:'The folded bird says: wind the box, look away, then return.',p:[2.05,-.49,-.37],kind:'moon'}
 ];
 for(const [i,it] of items.entries()){const g=new T.Group();g.position.set(...it.p);it.group=g;room.add(g);
  if(it.kind==='key'){ring(.08,.025,gold,0,.04,0,g);box(.028,.23,.035,gold,0,-.12,0,g);box(.1,.03,.035,gold,.03,-.21,0,g)}
  if(it.kind==='button'){ball(.13,ivory,0,0,0,g).scale.z=.35;for(let x of [-.035,.035])for(let y of [-.035,.035])ball(.016,black,x,y,.05,g)}
  if(it.kind==='bird'){ball(.085,ivory,0,0,0,g).scale.set(1.5,.6,.4);for(let s of [-1,1]){let wing=box(.15,.11,.025,ivory,s*.10,.065,0,g);wing.rotation.z=s*.6}box(.045,.025,.02,gold,.15,0,0,g)}
  if(it.kind==='shoe'){ball(.12,rose,0,0,0,g).scale.set(1.7,.65,.8);ball(.065,black,-.06,.055,0,g).scale.set(1,.2,.7)}
  if(it.kind==='moon'){createCrescent(g,gold)}
  const target=ball(.19,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,0,0,g);target.castShadow=false;g.traverse(o=>{if(o.isMesh)o.userData.item=i});
 }
 let saved;try{saved=JSON.parse(localStorage.getItem('parallel-lullaby-v1')||'[]')}catch{saved=[]}const found=new Set(Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&i>=0&&i<items.length):[]);if(found.has(4)){mechanism.opened=true;mechanism.revealed=true}if(mechanism.revealed){unease.changed=true;mobile.rotation.y=Math.PI}lid.rotation.x=mechanism.opened?-.9:0;
 function sync(){items.forEach((it,i)=>it.group.visible=!found.has(i)&&(i!==4||mechanism.revealed))}sync();
 batchStatic(room);
 return {id:'last-lullaby',title:'The Last Lullaby',chapter:'THE THIRD THRESHOLD',intro:'The cradle is empty. Something is still listening.',saveKey:'parallel-lullaby-v1',scene,room,items,found,unease,
  sync,onCollect(i){if(i===0)return 'The key fits the moon-marked music box. A folded bird may know its tune.';if(i===2)return 'The folded bird reads: wind the moon-marked box, look away, then return.'},canCollect(i){return i!==4||mechanism.revealed},blockedHint:'The moon is still inside the closed music box.',
  interact(action){if(action!=='wind-music-box')return null;if(!found.has(0))return {message:'The music box has a small keyhole. Find its winding key.'};if(!found.has(2))return {message:'The key fits, but the tune is missing. The folded paper bird carries the instructions.'};if(mechanism.opened)return {cue:'open',message:mechanism.revealed?'The unwinding moon rests inside the open box.':'The box is wound. Look away from the mobile, then look back.'};mechanism.opened=true;unease.lookedAway=false;lid.rotation.x=-.9;saveMechanism();return {message:'The bird’s instructions read: look away, then return. The box is wound.',cue:'lock'}},
  hintFor(i){if(i===4){if(!found.has(0))return 'Find the music-box key on the chest first.';if(!found.has(2))return 'The paper bird carries the winding instructions. Peer behind the left curtain.';if(!mechanism.opened)return 'Touch the small moon-marked music box on the chest to wind it.';if(!mechanism.revealed)return 'Peer far to one side, away from the mobile, then return to the center.'}return items[i].hint},
  tick(angle){if(mechanism.opened&&Math.abs(angle)>.7)unease.lookedAway=true;if(mechanism.opened&&unease.lookedAway&&Math.abs(angle)<.18&&!mechanism.revealed){unease.changed=true;mobile.rotation.y=Math.PI;mechanism.revealed=true;sync();saveMechanism();return 'The mobile faces the other way. A loose moon waits inside the music box.'}},
  reset(){unease.lookedAway=unease.changed=false;mobile.rotation.y=0;mechanism={opened:false,revealed:false};lid.rotation.x=0;saveMechanism();sync()}
 };
}
