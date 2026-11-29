const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});
const cases=[
 {room:'still-room',found:[0,1],opened:[1],targets:['Clock body'],id:'chain-open-2'},
 {room:'still-room',found:[0,1,2,3],opened:[1,2,3],targets:['Portrait padlock'],id:'chain-open-4'},
 {room:'glass-garden',found:[0,1,2],opened:[1,2],targets:['Garden tag 2','Garden tag 1','Garden tag 0'],id:'garden-tag-0'},
 {room:'last-lullaby',found:[0,1,2,3],opened:[1,2,3],targets:['Nursery music box'],id:'wind-music-box'}];
for(const viewport of [{width:1440,height:1000},{width:405,height:720}])for(const c of cases){
 const p=await b.newPage({viewport,hasTouch:viewport.width<800}),requests=[];p.on('request',r=>requests.push(r.url()));
 await p.addInitScript(c=>{const keys={'still-room':'parallel-universe-v2','glass-garden':'parallel-garden-v1','last-lullaby':'parallel-lullaby-v1'};localStorage.setItem(keys[c.room],JSON.stringify(c.found));localStorage.setItem('parallel-chain-v1-'+c.room,JSON.stringify({opened:c.opened,finished:false}));localStorage.setItem('parallel-chambers-unlocked-v1',JSON.stringify(Object.keys(keys)))},c);
 await p.goto('http://127.0.0.1:8766/#'+c.room);await p.evaluate(async()=>{await import('/src/game.js')});await p.locator('#sound').click();await p.evaluate(async()=>{const {soundscape,worldLocks,propDetailsReady}=await import('/src/game.js');await soundscape.ready;await propDetailsReady;window.unlockEvents=[];worldLocks.subscribe(e=>window.unlockEvents.push(e))});
 async function tap(name){const point=await p.evaluate(async name=>{const {room,camera}=await import('/src/game.js'),{Vector3}=await import('/assets/three.module.js'),v=room.getObjectByName(name).getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}},name);if(viewport.width<800)await p.touchscreen.tap(point.x,point.y);else await p.mouse.click(point.x,point.y)}
 for(const a of [0,-.5,.5,-1,1]){await p.locator('#angle').fill(String(a));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(650);for(const name of c.targets)await tap(name);if(await p.evaluate(async id=>(await import('/src/game.js')).worldLocks.isUnlocked(id),c.room+'/'+c.id))break}
 await p.waitForFunction(async()=>(await import('/src/game.js')).soundscape.snapshot().lastClip==='lock');assert.equal(await p.evaluate(()=>window.unlockEvents.length),1);for(const name of c.targets)await tap(name);assert.equal(await p.evaluate(()=>window.unlockEvents.length),1,'Repeated inspection replayed unlock');
 await p.waitForFunction(async()=>(await import('/src/game.js')).soundscape.snapshot().lastClip==='open');assert(requests.some(u=>u.endsWith('mixkit-microwave-door-opens-1818.wav')));
 const later=await p.evaluate(async c=>{const {puzzles}=await import('/src/game.js');if(c.id.startsWith('chain-open-')){puzzles[c.room].found.add(Number(c.id.slice(-1)));return puzzles[c.room].interact(c.id).cue}return 'open'},c);assert.equal(later,'open','An earlier unlocked mechanism stopped being inspectable');
 assert(requests.some(u=>u.endsWith('mixkit-gear-metallic-lock-sound-2858.wav')));assert(!requests.some(u=>u.endsWith('mixkit-old-medieval-door-lock-187.wav')));
 const url=p.url();await p.evaluate(async()=>{const {worldLocks}=await import('/src/game.js');worldLocks.unlock({id:'future/test-remote',source:'future-room',room:'still-room',clue:'The desk has kept another answer.'})});assert.equal(p.url(),url,'Remote unlock revealed destination by navigating');
 await p.close();console.log('PASS: metallic default, once-only local/remote feedback',viewport.width,c.targets[0]);
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
