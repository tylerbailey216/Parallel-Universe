import * as T from '../assets/three.module.js';
import {inscription} from './inscriptions.js';
import {carvedFrame} from './frame-art.js';
import {surface} from './room-detail.js';

export function createGarden(){
 const scene=new T.Scene();scene.background=new T.Color('#18342e');scene.fog=new T.FogExp2('#b0c4a1',.014);const room=new T.Group();scene.add(room);
 const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:metalness?.4:.85});
 const sage=mat('#638879'),mint=mat('#9fb4a0',.6),gold=mat('#bc9d53',.7),soil=mat('#302f22'),terra=mat('#9c6550'),stone=mat('#a8ad91'),leaf=mat('#41694c'),pale=mat('#b6c594'),dark=mat('#193b31');
 stone.map=surface('plaster');terra.map=surface('plaster');sage.map=surface('plaster');mint.roughness=.52;
 carvedFrame(room,'botanical');
 function box(w,h,d,m,x,y,z,parent=room){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function ball(r,m,x,y,z,parent=room){const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
 function cylinder(r1,r2,h,m,x,y,z,parent=room){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,20),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function tube(points,m,r=.025,parent=room){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),o=new T.Mesh(new T.TubeGeometry(c,24,r,6,false),m);parent.add(o);return o}
 scene.add(new T.HemisphereLight('#e1ebd5','#33483e',1.45));const sunlight=new T.SpotLight('#fff0d2',90,28,.9,.7,1);sunlight.position.set(-4,7,7);sunlight.target.position.set(0,0,-1);sunlight.castShadow=true;sunlight.shadow.mapSize.set(2048,2048);sunlight.shadow.bias=-.0002;sunlight.shadow.normalBias=.025;scene.add(sunlight,sunlight.target);
 box(35,20,.2,mat('#284b3e'),0,2,-3.6);box(9.4,8.5,.2,dark,0,1,-3.1);
 const wall=box(7.8,6.4,.15,mat('#b6c7a4'),0,.85,-2.8);wall.name='Garden back wall';
 box(7.8,.18,4.2,stone,0,-2.35,-.85);for(let x=-3.5;x<4;x+=.7)for(let z=-2.4;z<1.3;z+=.7){const tile=box(.66,.02,.66,(Math.round(x*10+z*10)%2===0)?sage:stone,x,-2.24,z);tile.receiveShadow=true}
 for(let x of [-3.9,3.9]){box(.13,6.4,4,sage,x,.85,-.8);for(let z=-2.5;z<1;z+=.8)box(.05,6,.05,mint,x,.85,z)}
 for(let x=-3.6;x<4;x+=1.2){box(.06,6.1,.10,mint,x,.85,-2.66);tube([[x-.56,2.65,-2.63],[x-.4,3.4,-2.63],[x,3.7,-2.63],[x+.4,3.4,-2.63],[x+.56,2.65,-2.63]],mint,.035)}
 for(let y of [-1.3,.4,2.2])box(7.7,.05,.10,mint,0,y,-2.65);
 for(const [offset,t,depth] of [[0,.22,.45],[.22,.07,.5],[-.19,.06,.48],[.34,.045,.3]]){let w=8.6+offset*2,h=7+offset*2;for(let y of [1-h/2,1+h/2])box(w,t,depth,mint,0,y,1.36);for(let x of [-w/2,w/2])box(t,h,depth,mint,x,1,1.36)}
 for(let x of [-4.2,4.2])for(let y of [-2.4,4.4]){const sx=-Math.sign(x),sy=-Math.sign(y-1);tube([[x+sx*.65,y,1.67],[x+sx*.32,y+sy*.05,1.75],[x+sx*.18,y+sy*.35,1.75],[x,y+sy*.65,1.67]],gold,.035);for(let j=0;j<4;j++){let o=ball(.12,mint,x+sx*(.1+j*.13),y+sy*(.5-j*.12),1.72);o.scale.set(.6,1.6,.25);o.rotation.z=sx*sy*.7}}
 function plant(x,y,z,height,seed=0){cylinder(.32,.23,.48,terra,x,y+.24,z);cylinder(.28,.28,.025,soil,x,y+.49,z);tube([[x,y+.45,z],[x-.1,y+height*.65,z],[x+.07,y+height,z]],leaf,.025);for(let j=0;j<5;j++){const s=j%2?1:-1,yy=y+.65+j*height*.13,o=ball(.22,j%2?leaf:pale,x+s*(.16+j*.025),yy,z);o.scale.set(1.4,.42,.6);o.rotation.z=s*.45+seed*.1}}
 box(4.2,.14,1.1,sage,-.8,-.65,-1.05);for(let x of [-2.65,1.05])for(let z of [-1.4,-.7])box(.09,1.5,.09,mint,x,-1.47,z);
 for(let j=0;j<5;j++)plant(-2.35+j*.8,-.57,-1.1,.8+(j%3)*.25,j);
 plant(-3,-2.2,-1.7,2.2);plant(3.25,-2.2,-1.7,2.7);
 // A foreground planter and suspended botanical label conceal keepsakes in real depth.
 cylinder(.19,.17,.72,terra,2.54,-1.82,.2);cylinder(.18,.18,.025,soil,2.54,-1.45,.2);tube([[2.54,-1.45,.2],[2.6,-.8,.2],[2.4,-.25,.2]],leaf);
 box(.32,.7,.14,mint,-2.70,2.5,.2);for(let y=2.9;y<4;y+=.13)tube([[-2.73,y,.2],[-2.70,y+.08,.2],[-2.67,y,.2]],gold,.012);
 box(1.25,.10,.65,mint,2.05,2.55,-1.9);box(.06,.55,.55,sage,1.5,2.23,-2.0);box(.06,.55,.55,sage,2.6,2.23,-2.0);
 // Dry fountain: stone bowl and a thin mirror of water, separated from its rim.
 cylinder(.65,.55,.2,stone,-.1,-2.08,.3);cylinder(.49,.49,.015,mat('#4c7c70',.45),-.1,-1.97,.3);cylinder(.12,.2,.5,stone,-.1,-1.74,.3);ball(.18,stone,-.1,-1.43,.3);
 const shadow=new T.Group();room.add(shadow);const shadowMat=new T.MeshBasicMaterial({color:'#49604b',transparent:true,opacity:.34,depthWrite:false});
 for(let j=0;j<5;j++){const shape=new T.Mesh(new T.CircleGeometry(.3,16),shadowMat);shape.scale.set(1.3,.5,1);shape.position.set(-1.4+j*.5,1+j*.2,-2.711);shape.rotation.z=.4;shadow.add(shape)}
 const unease={lookedAway:false,changed:false};
 // The specimen opens by reading the plaque, then touching the matching tags.
 const clue=inscription('☀   ❧   ☾',1.9,.56);clue.position.set(-.65,2.85,-2.45);clue.name='Garden inscription';room.add(clue);
 const symbols=['☾','❧','☀'],tagGroups=[];
 for(let i=0;i<3;i++){const g=new T.Group();g.position.set(-1.1+i*1.1,1.55,-1.95);g.name='Garden tag '+i;room.add(g);box(.52,.48,.12,mint,0,0,0,g);const label=inscription(symbols[i],.43,.38);label.position.z=.07;g.add(label);g.traverse(o=>{if(o.isMesh)o.userData.action='garden-tag-'+i});tagGroups.push(g)}
 const cloche=ball(.25,new T.MeshStandardMaterial({color:'#dcebd2',transparent:true,opacity:.3,roughness:.2,metalness:.15,depthWrite:false}),2.05,2.83,-1.65);cloche.scale.set(1,1.3,1);cloche.userData.action='sealed-seed';
 let sequence=0,opened=false;try{opened=JSON.parse(localStorage.getItem('parallel-garden-mechanism-v1')||'false')===true}catch{}
 function saveMechanism(){try{localStorage.setItem('parallel-garden-mechanism-v1',JSON.stringify(opened))}catch{}}
 const items=[
  {name:'The amber beetle',icon:'✦',hint:'An amber visitor waits on the front edge of the planting bench.',p:[-.8,-.43,-.48],kind:'beetle'},
  {name:'A silver snail',icon:'◌',hint:'Look from the left, behind the narrow terracotta planter.',p:[2.8,-1.85,-1.8],kind:'snail',side:-1},
  {name:'The glass feather',icon:'❧',hint:'Look from the right of the hanging botanical label.',p:[-3,2.5,-1.9],kind:'feather',side:1},
  {name:'A clockwork seed',icon:'◈',hint:'A seed that never grows rests on the high shelf.',p:[2.05,2.76,-1.65],kind:'seed'},
  {name:'The fallen star',icon:'☆',hint:'The fountain has lost its reflection. Search the tiles beside it.',p:[1.12,-2.04,.6],kind:'star'}
 ];
 for(const [i,it] of items.entries()){let g=new T.Group();g.position.set(...it.p);it.group=g;room.add(g);
  if(it.kind==='beetle'){for(let x of [-.065,.065])ball(.10,gold,x,0,0,g).scale.set(.7,1.25,.55);ball(.045,dark,0,.13,0,g);for(let y of [-.08,0,.08])box(.30,.018,.02,gold,0,y,-.02,g)}
  if(it.kind==='snail'){ball(.13,mint,0,.03,0,g);tube([[.01,.1,.12],[-.08,.06,.12],[-.07,-.03,.12],[.03,-.04,.12],[.04,.03,.12],[0,.05,.12]],gold,.013,g);box(.3,.07,.12,mint,.06,-.1,0,g)}
  if(it.kind==='feather'){tube([[0,-.19,0],[.02,0,0],[.04,.2,0]],mint,.015,g);for(let j=0;j<5;j++){let o=ball(.09,pale,0,-.1+j*.06,0,g);o.scale.set(.9,1.4,.25);o.rotation.z=-.4}}
  if(it.kind==='seed'){ball(.12,gold,0,0,0,g).scale.set(.7,1.4,.7);box(.015,.23,.02,dark,0,0,.09,g);for(let y of [-.06,.02,.09])box(.13,.013,.02,mint,0,y,.09,g)}
  if(it.kind==='star'){const shape=new T.Shape();for(let j=0;j<10;j++){let a=j*Math.PI/5+Math.PI/2,r=j%2?.075:.17;let x=Math.cos(a)*r,y=Math.sin(a)*r;j?shape.lineTo(x,y):shape.moveTo(x,y)}shape.closePath();const o=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false}),gold);g.add(o)}
  const target=ball(.19,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,0,0,g);target.castShadow=false;g.traverse(o=>{if(o.isMesh)o.userData.item=i});
 }
 let saved;try{saved=JSON.parse(localStorage.getItem('parallel-garden-v1')||'[]')}catch{saved=[]}const found=new Set(Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&i>=0&&i<items.length):[]);
 if(found.has(3))opened=true;cloche.visible=!opened;items.forEach((item,i)=>item.group.visible=!found.has(i));
 return {id:'glass-garden',title:'The Glass Garden',chapter:'THE SECOND THRESHOLD',intro:'The light is warm. The shadows disagree.',saveKey:'parallel-garden-v1',scene,room,items,found,unease,
  tick(angle){if(found.size&&Math.abs(angle)>.7)unease.lookedAway=true;if(unease.lookedAway&&Math.abs(angle)<.18){unease.changed=true;shadow.position.x=.65;shadow.rotation.z=.13}},
  canCollect(i){return i!==3||opened},blockedHint:'The seed is sealed under glass. Read the three symbols above the planting bench.',
  interact(action){if(action==='sealed-seed')return {message:opened?'The specimen glass is open.':'The seed waits under glass. The plaque above the bench remembers the order.'};if(!action.startsWith('garden-tag-'))return null;const index=Number(action.slice(-1));if(opened)return {message:'The three tags have already released the specimen.'};const order=[2,1,0];if(index!==order[sequence]){sequence=0;tagGroups.forEach(g=>g.scale.setScalar(1));return {message:'The order slips away. Read the plaque from left to right.'}}sequence++;tagGroups[index].scale.setScalar(1.08);if(sequence===3){opened=true;cloche.visible=false;saveMechanism();return {message:'The specimen cover lifts. The clockwork seed is within reach.',cue:'lock'}}return {message:sequence===1?'The first tag settles. Two symbols remain.':'The second tag settles. One symbol remains.'}},
  hintFor(i){return i===3&&!opened?'The plaque reads sun, leaf, moon. Touch the three botanical tags in that order.':items[i].hint},
  reset(){unease.lookedAway=unease.changed=false;shadow.position.x=0;shadow.rotation.z=0;sequence=0;opened=false;cloche.visible=true;tagGroups.forEach(g=>g.scale.setScalar(1));saveMechanism()}
 };
}
