const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});
for(const viewport of [{width:1087,height:607},{width:405,height:720}]){
 const p=await browser.newPage({viewport});await p.addInitScript(()=>localStorage.setItem('parallel-universe-v2','[0]'));const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8766/#still-room');await p.waitForTimeout(1200);
 const before=await p.evaluate(async()=>{const {room,items}=await import('/src/game.js'),portrait=room.getObjectByName('Static Victorian padlock portrait'),lock=room.getObjectByName('Portrait padlock');if(!portrait.material.map.image?.complete)throw Error('Portrait texture missing');if(lock.children.some(c=>c.material.opacity!==0))throw Error('Extra socket obscures painted keyhole');return {image:portrait.material.map.uuid,matrix:portrait.matrix.toArray(),key:items[3].name}});assert.equal(before.key,'The iron key');
 for(const a of [1,0,-1,0]){await p.locator('#angle').fill(String(a));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(600)}
 const after=await p.evaluate(async()=>{const {room,unease}=await import('/src/game.js'),portrait=room.getObjectByName('Static Victorian padlock portrait');return {image:portrait.material.map.uuid,matrix:portrait.matrix.toArray(),changed:unease.changed}});assert.equal(after.image,before.image);assert.deepEqual(after.matrix,before.matrix);assert.equal(after.changed,false);
 await p.locator('#zoom').fill('2.4');await p.locator('#zoom').dispatchEvent('input');await p.waitForTimeout(1000);await p.screenshot({path:`.cache/padlock-portrait-${viewport.width}.png`});assert.deepEqual(errors,[]);await p.close();
}await browser.close();console.log('PASS: static portrait texture, painted lock target, iron key and no look-away effect on desktop/portrait');})().catch(e=>{console.error(e);process.exit(1)});
