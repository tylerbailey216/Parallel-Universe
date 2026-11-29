const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const cases=[
  {id:'still-room',key:'parallel-universe-v2',found:[],opened:[],item:0,sound:'key'},
  {id:'still-room',key:'parallel-universe-v2',found:[0],opened:[1],item:1,sound:'paper'},
  {id:'still-room',key:'parallel-universe-v2',found:[0,1,2],opened:[1,2,3],item:3,sound:'key'},
  {id:'last-lullaby',key:'parallel-lullaby-v1',found:[],opened:[],item:0,sound:'key'},
  {id:'last-lullaby',key:'parallel-lullaby-v1',found:[0,1],opened:[1,2],item:2,sound:'paper'}
 ];
 for(const c of cases){
  const page=await browser.newPage({viewport:{width:405,height:720},hasTouch:true});
  await page.addInitScript(c=>{localStorage.setItem(c.key,JSON.stringify(c.found));localStorage.setItem('parallel-chain-v1-'+c.id,JSON.stringify({opened:c.opened}));localStorage.setItem('parallel-chambers-unlocked-v1','["still-room","glass-garden","last-lullaby"]')},c);
  await page.goto('http://127.0.0.1:8766/#'+c.id);await page.evaluate(async()=>await import('/src/game.js'));
  await page.locator('#sound').click();await page.evaluate(async()=>await(await import('/src/game.js')).soundscape.ready);
  for(const angle of [0,-1,1,-.5,.5]){
   await page.locator('#angle').fill(String(angle));await page.locator('#angle').dispatchEvent('input');await page.waitForTimeout(700);
   const pos=await page.evaluate(async c=>{const {puzzles,camera}=await import('/src/game.js'),T=await import('/assets/three.module.js'),v=puzzles[c.id].items[c.item].group.getWorldPosition(new T.Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return [r.left+(v.x+1)*r.width/2,r.top+(1-v.y)*r.height/2]},c);
   await page.touchscreen.tap(...pos);
   if(await page.evaluate(async c=>(await import('/src/game.js')).puzzles[c.id].found.has(c.item),c))break;
  }
  await page.waitForFunction(async sound=>(await import('/src/game.js')).soundscape.snapshot().lastClip===sound,c.sound);
  await page.locator('#sound').click();assert.equal(await page.evaluate(async()=>(await import('/src/game.js')).soundscape.cue('key')),false);
  await page.close();console.log('PASS: actual touch pickup feedback',c.id,c.item,c.sound);
 }
 for(const offset of [-.24,0,.24]){
  const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true});
  await page.addInitScript(()=>{localStorage.setItem('parallel-universe-v2','[0,1]');localStorage.setItem('parallel-chain-v1-still-room','{"opened":[1]}')});
  await page.goto('http://127.0.0.1:8766/#still-room');await page.evaluate(async()=>{const g=await import('/src/game.js');await g.furnitureReady;await g.propDetailsReady});await page.waitForTimeout(700);
  const point=await page.evaluate(async offset=>{const {room,camera}=await import('/src/game.js'),T=await import('/assets/three.module.js'),target=room.getObjectByName('Clock case touch target'),v=target.localToWorld(new T.Vector3(offset,.12,.20)).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return [r.left+(v.x+1)*r.width/2,r.top+(1-v.y)*r.height/2]},offset);
  await page.touchscreen.tap(...point);assert.equal(await page.evaluate(async()=>(await import('/src/game.js')).puzzles['still-room'].round.state.opened.has(2)),true);
  await page.close();console.log('PASS: clock case touch registration',offset);
 }
 await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
