import * as T from '../assets/three.module.js';
import {inscription} from './inscriptions.js';

const rounds={
 'still-room':{
  marks:[2,5,1,4,3],tone:'#45372c',intro:'A folded slip lies on the desk. Something brass is caught beneath its edge.',
  clues:["The key's bow bears 2. Its teeth match the narrow drawer below the desk.","The letter bears 5: ‘The clock keeps a wing behind its silence. Press the winding socket below its dial, then look from the side.’","The moth's wings bear 1. A matching wing is scratched into the cupboard beneath the desk.","The iron key bears 4. The woman in the portrait holds a padlock. Its keyhole matches the key.","The moon bears 3. Five traces are complete. The frame's lower latch is waiting."],
  steps:[null,{label:'Desk drawer',at:[.25,-.85,.13],target:[.25,-.83,-.03],hint:'The key opens the small drawer on the front of the desk.'},{label:'Clock body',at:[.55,-.44,-.975],target:[-3.38,2.7,-1.9],hint:'Press the small winding socket on the wooden clock body below its dial, then peer from the right behind the hanging weight.',side:1},{label:'Under-desk cupboard',at:[-1.7,-1.9,-.68],target:[-1.7,-1.9,-1],hint:'Touch the small wing-marked cupboard beneath the left side of the desk.'},{label:'Portrait padlock',at:[-1.1424,1.7416,-2.31],target:[2.63,2.65,-1.75],hint:'Use the iron key on the padlock held by the woman in the oval portrait.'}],
  test:'Arrange the marks: what opens, what can be read, what flies, what unlocks the painted padlock, then what belongs to the sky.',answer:'25143',help:'Read the marks beside the brass key, letter, moth, iron key and moon, in that order.'
 },
 'glass-garden':{
  marks:[3,1,5,2,4],tone:'#536951',intro:'One visitor rests where the gardener last worked. Its wings are folded, but its shell remembers a mark.',
  clues:["The beetle's shell bears 3. Its crescent fits the small terracotta compartment by the right-hand planter.","The snail's shell bears 1. A spiral fastens the hanging botanical label on the left.","The feather bears 5. Its ribs repeat the specimen plaque: sun, leaf, moon. The tags release what is under glass.","The seed bears 2. Its teeth belong to the small inspection plate beside the dry fountain.","The star bears 4. The garden has given up five traces. Now put its borrowed life in order."],
  steps:[null,{label:'Terracotta compartment',at:[2.8,-1.85,-1.50],target:[2.8,-1.85,-1.8],hint:'Peer from the left and open the terracotta compartment behind the narrow right-hand planter.',side:-1},{label:'Spiral label clasp',at:[-2.70,2.5,.32],target:[-3,2.5,-1.9],hint:'Touch the spiral clasp on the hanging label, then peer from the right.',side:1},{native:true,hint:'Read the plaque: touch sun, leaf, then moon on the three botanical tags.'},{label:'Fountain inspection plate',at:[1.12,-2.04,.85],target:[1.12,-2.04,.6],hint:'The seed opens the low inspection plate on the tiles beside the fountain.'}],
  test:'The garden pretends to live. Arrange the marks: the seed first, then the crawling shell, the winged visitor, the feather, and the fallen light.',answer:'21354',help:'Use the marks beside seed, snail, beetle, feather and star. Every entry is kept in your journal.'
 },
 'last-lullaby':{
  marks:[4,2,1,5,3],tone:'#5d5061',intro:'The tune has no beginning. Look along the left edge of the toy chest for the small thing that might wind it.',
  clues:["The winding key bears 4. Before it can play, it must open the narrow cabinet beside the chest.","The button bears 2. Its four holes fit the fastening on the left curtain.","The folded bird bears 1: ‘A sleeper left a step beneath the crib. Press the crib's left finial.’","The slipper bears 5. Its stitched instruction reads: wind the moon-marked box, look away, then return.","The moon bears 3. The nursery has left five traces. Its final answer must be read backward."],
  steps:[null,{label:'Nursery cabinet',at:[2.95,-1.7,-1.30],target:[2.95,-1.7,-1.6],hint:'Peer from the left and use the key on the narrow cabinet behind the ivory post.',side:-1},{label:'Curtain fastening',at:[-2.7,2.3,.32],target:[-3,2.5,-1.9],hint:'Fit the button to the small fastening on the left hanging curtain, then peer from the right.',side:1},{label:'Crib finial',at:[-2.36,-.25,.32],target:[-1.8,-2.04,.55],hint:'Touch the round finial on the front-left crib post. It releases a tray near the floor.'},{native:true,hint:'Wind the moon-marked music box on the chest, look far to a side, then return to center.'}],
  test:'The nursery answers backward. Arrange the marks: the moon, the sleeper’s step, the folded messenger, the fastening, and finally the winding key.',answer:'35124',help:'Read the journal marks in this order: moon, slipper, bird, button, key.'
 }
};

export function attachRound(puzzle){
 const config=rounds[puzzle.id],key='parallel-chain-v1-'+puzzle.id,original={};for(const name of ['sync','canCollect','interact','hintFor','onCollect','reset'])original[name]=puzzle[name]?.bind(puzzle);
 let saved=null;try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 const state={opened:new Set(Array.isArray(saved?.opened)?saved.opened.filter(i=>Number.isInteger(i)&&i>0&&i<5):[]),finished:saved?.finished===true&&puzzle.found.size===5};
 // Existing completed chambers remain completed; partial finds retain their clues.
 if(!saved&&puzzle.found.size===5)state.finished=true;
 const root=new T.Group();root.name='Linked chamber mechanisms';puzzle.room.add(root);const covers=new Map(),controls=new Map();
 const material=new T.MeshStandardMaterial({color:config.tone,roughness:.8,metalness:.16});const inset=new T.MeshStandardMaterial({color:'#2d332e',roughness:.9});
 function box(w,h,d,x,y,z,m,parent=root){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function actionBox(label,p,action,w=.54,h=.36){const group=new T.Group();group.name=label;group.position.set(...p);root.add(group);const round=/Clock|Portrait|clasp|fastening|finial/.test(label);group.userData.slide=!round;
  if(label==='Portrait padlock'){const hit=new T.Mesh(new T.SphereGeometry(.13,12,8),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));group.add(hit)}else if(round){const clock=label==='Clock body',small=clock;const rim=new T.Mesh(new T.TorusGeometry(small ? .045 : .10,small ? .008 : .018,6,20),material);group.add(rim);box(small ? .016 : .028,small ? .037 : .07,small ? .012 : .02,0,0,small ? .012 : .025,inset,group);const hit=new T.Mesh(clock?new T.BoxGeometry(.84,.84,.36):new T.SphereGeometry(.20,10,8),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));if(clock){hit.position.set(0,.29,.04);hit.name='Clock case touch target'}group.add(hit)}else{box(w,h,.09,0,0,0,material,group);box(.13,.035,.055,0,-.04,.07,inset,group)}
  group.traverse(o=>{if(o.isMesh)o.userData.action=action});return group}
 if(puzzle.id==='still-room'){
  const note=puzzle.items[1];note.name='The unanswered letter';note.icon='✉';note.group.clear();note.group.position.set(...config.steps[1].target);note.p=[...config.steps[1].target];delete note.side;
  const paper=inscription('V',.30,.22,'#706751','#b7b09a');paper.position.z=.05;paper.userData.item=1;note.group.add(paper);const hit=new T.Mesh(new T.SphereGeometry(.19,10,8),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.userData.item=1;note.group.add(hit);
 }
 // Lower contrast, without shrinking hit targets or hiding information in darkness.
 for(const item of puzzle.items)item.group.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.material=o.material.clone();o.material.color.lerp(new T.Color(config.tone),.28);o.material.metalness=Math.min(o.material.metalness||0,.35);o.material.roughness=Math.max(o.material.roughness||0,.65)}});
 for(let i=1;i<5;i++){
  const step=config.steps[i];if(step.native)continue;
  controls.set(i,actionBox(step.label,step.at,'chain-open-'+i));
  const p=puzzle.items[i].group.position,cover=box(.48,.34,.07,p.x,p.y,p.z+.22,material);cover.name='Concealed trace '+i;cover.userData.action='chain-open-'+i;covers.set(i,cover);
 }
 const latch=actionBox('Frame memory latch',[0,-2.56,1.99],'chain-final',1.15,.27);const face=inscription('· · · · ·',1.03,.20,'#c9b78e','#3c4138');face.position.z=.07;face.userData.action='chain-final';latch.add(face);
 const first=puzzle.items[0].group.position;const slip=box(.28,.13,.015,first.x+.08,first.y+.09,first.z+.08,material);slip.name='Fold covering first trace';
 function persist(){try{localStorage.setItem(key,JSON.stringify({opened:[...state.opened],finished:state.finished}))}catch{}}
 function next(){return puzzle.items.findIndex((_,i)=>!puzzle.found.has(i))}
 function unlocked(i){return i===0||puzzle.found.has(i)||state.opened.has(i)||config.steps[i]?.native}
 function clue(){const i=next();return i<0?(state.finished?'The frame has opened. You may continue, or revisit its traces.':'Five traces are gathered. Test their meaning at the frame’s lower latch.'):i===0?config.intro:config.clues[i-1]}
 function sync(){original.sync?.();const current=next();puzzle.items.forEach((it,i)=>{it.group.visible=i===current&&unlocked(i)&&original.canCollect?.(i)!==false});for(const [i,cover]of covers)cover.visible=!puzzle.found.has(i)&&!unlocked(i);for(const [i,control]of controls){control.position.copy(new T.Vector3(...config.steps[i].at));if(control.userData.slide&&(state.opened.has(i)||puzzle.found.has(i)))control.position.x+=.55}slip.visible=current===0;latch.rotation.y=state.finished?-.55:0}
 puzzle.sync=sync;
 puzzle.canCollect=i=>i===next()&&unlocked(i)&&original.canCollect?.(i)!==false;
 puzzle.blockedHint='Follow the current journal clue. The remaining traces are still concealed.';
 puzzle.onCollect=i=>{original.onCollect?.(i);persist();sync();return config.clues[i]+(next()!==(i===4?-1:i+1)?' '+clue():'')};
 puzzle.hintFor=i=>{const step=config.steps[i];if(step?.native)return original.hintFor?.(i)||step.hint;if(i===0)return puzzle.items[i].hint;if(!unlocked(i))return step.hint;return i===1&&puzzle.id==='still-room'?'The drawer has opened. Take the letter from its recess.':puzzle.items[i].hint};
 puzzle.interact=action=>{
  if(action==='chain-final'&&state.finished)return {message:'The threshold is already unlocked. Your progress is saved.',cue:'open',completed:true};
  if(action==='chain-final')return {message:puzzle.found.size<5?'The latch has five empty memories. Follow the remaining traces first.':clue(),final:puzzle.found.size===5};
  if(action.startsWith('chain-open-')){const i=Number(action.slice(-1));if(state.opened.has(i)||puzzle.found.has(i))return {message:config.steps[i].label+' is already unlocked. '+puzzle.hintFor(i),cue:'open'};if(i!==next())return {message:clue()};state.opened.add(i);persist();sync();return {message:config.steps[i].label+' opens. '+puzzle.hintFor(i),cue:'lock'}}
  if((action.startsWith('garden-tag-')||action==='sealed-seed')&&next()!==3&&!puzzle.found.has(3))return {message:clue()};
  if(action==='wind-music-box'&&next()!==4&&!puzzle.found.has(4))return {message:clue()};
  return original.interact?.(action);
 };
 puzzle.reset=()=>{original.reset?.();state.opened.clear();state.finished=false;persist();sync()};
 puzzle.round={config,state,next,clue,focus(){const i=next(),step=config.steps[i];return {side:step?.side||puzzle.items[i]?.side||0}},journal(){return puzzle.items.flatMap((item,i)=>puzzle.found.has(i)?[{name:item.name,mark:config.marks[i],text:config.clues[i]}]:[])},submit(value){if(puzzle.found.size<5||value!==config.answer)return false;state.finished=true;persist();sync();return true}};
 sync();persist();return puzzle;
}

export function chamberAccess(puzzles){
 const ids=Object.keys(rounds);let saved;try{saved=JSON.parse(localStorage.getItem('parallel-chambers-unlocked-v1')||'[]')}catch{saved=[]}const opened=new Set(['still-room',...(Array.isArray(saved)?saved.filter(id=>ids.includes(id)):[])]);
 return id=>{ids.forEach((room,i)=>{if(puzzles[room].found.size>0)opened.add(room);if(puzzles[room].round.state.finished&&ids[i+1])opened.add(ids[i+1])});try{localStorage.setItem('parallel-chambers-unlocked-v1',JSON.stringify([...opened]))}catch{}return opened.has(id)};
}
