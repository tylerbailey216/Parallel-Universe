const assert=require('node:assert/strict');
(async()=>{
 const {createWorldLocks}=await import('../src/world-locks.js'),data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};let sounds=0,events=[];
 const locks=createWorldLocks({storage,onUnlock:()=>sounds++});locks.subscribe(e=>events.push(e));
 assert.equal(locks.unlock({id:'still/clock',room:'still-room'}),true);assert.equal(locks.unlock({id:'still/clock',room:'still-room'}),false);assert.equal(sounds,1);
 locks.unlock({id:'archive/desk-return',source:'sealed-archive',room:'still-room',clue:'The desk has kept a second answer.'});assert.equal(sounds,2);assert.equal(events[1].room,'still-room');
 const restored=createWorldLocks({storage,onUnlock:()=>sounds++});assert(restored.isUnlocked('archive/desk-return'));assert.equal(sounds,2,'Loading saves must be silent');assert.equal(restored.forRoom('still-room').length,2);
 restored.resetLocal('still-room');assert(!restored.isUnlocked('still/clock'));assert(restored.isUnlocked('archive/desk-return'),'Local replay revoked a remote unlock');restored.resetLocal('sealed-archive');assert(restored.isUnlocked('archive/desk-return'));
 assert.equal(restored.unlock({id:'still/clock',room:'still-room'}),true);assert.equal(sounds,3,'Replay must allow local lock audio again');
 console.log('PASS: local/remote unlock persistence, one event per lock, silent loads and replay isolation');
})().catch(e=>{console.error(e);process.exit(1)});
