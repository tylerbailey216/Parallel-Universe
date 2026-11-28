const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
  const p=await b.newPage({viewport,hasTouch:viewport.width<800});let errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8766/#glass-garden');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1000);
  if(await p.locator('main h1').textContent()!=='The Glass Garden')throw Error('Wrong room title');
  await p.screenshot({path:'.cache/garden-'+viewport.width+'.png'});
  async function angle(a){await p.locator('#angle').fill(String(a));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(800)}
  async function clickItem(i){const pt=await p.evaluate(async i=>{const {items,camera}=await import('/src/game.js'),{Vector3}=await import('/assets/three.module.js'),v=items[i].group.getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}},i);viewport.width<800?await p.touchscreen.tap(pt.x,pt.y):await p.mouse.click(pt.x,pt.y)}
  async function clickNamed(name){const pt=await p.evaluate(async name=>{const {room,camera}=await import('/src/game.js'),{Vector3}=await import('/assets/three.module.js'),v=room.getObjectByName(name).getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}},name);if(viewport.width<800)await p.touchscreen.tap(pt.x,pt.y);else await p.mouse.click(pt.x,pt.y)}
  for(let i of [1,2]){await clickItem(i);if(await p.locator('#objects li').nth(i).evaluate(e=>e.classList.contains('found')))throw Error('Garden item '+i+' not occluded at center')}
  for(let i=0;i<5;i++){if(i===3){await angle(0);for(const tag of [2,1,0])await clickNamed('Garden tag '+tag)}let found=false;for(let a of [0,-1,1,-.5,.5]){await angle(a);await clickItem(i);if(await p.locator('#objects li').nth(i).evaluate(e=>e.classList.contains('found'))){found=true;break}}if(!found)throw Error('Unreachable garden item '+i)}
  if(!await p.evaluate(async()=>(await import('/src/game.js')).garden.unease.changed))throw Error('Garden shadow moment did not trigger');
  await p.locator('#complete-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(500);if(await p.locator('#gallery-progress').textContent()!=='1 / 3 FRAMES REMEMBER')throw Error('Garden completion missing');
  await p.locator('.gallery-dot').first().click();await p.locator('#enter-frame').click();await p.waitForURL('**/#still-room');await p.waitForTimeout(700);if(await p.locator('#objects li.found').count())throw Error('Garden progress contaminated still room');
  await p.locator('#back-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(400);await p.locator('.gallery-dot').nth(1).click();await p.locator('#enter-frame').click();await p.waitForURL('**/#glass-garden');await p.waitForTimeout(700);if(await p.locator('#objects li.found').count()!==5)throw Error('Garden progress lost on room switch');
  await p.reload();await p.waitForTimeout(700);if(await p.locator('#objects li.found').count()!==5)throw Error('Garden save not restored');
  await p.evaluate(()=>{localStorage.setItem('parallel-universe-v2','[0,1,2,3,4]')});await p.goto('http://127.0.0.1:8766/#gallery');await p.reload();await p.waitForTimeout(700);if(await p.locator('#gallery-progress').textContent()!=='2 / 3 FRAMES REMEMBER')throw Error('Combined gallery progress failed');
  await p.locator('.gallery-dot').nth(1).click();await p.locator('#enter-frame').click();await p.waitForURL('**/#glass-garden');await p.waitForTimeout(600);await p.locator('#hint').click();await p.locator('#again').click();if(await p.locator('#objects li.found').count())throw Error('Garden replay failed');
  if(await p.evaluate(async()=>(await import('/src/game.js')).garden.unease.changed))throw Error('Replay did not reset shadows');
  await p.locator('#back-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(400);if(await p.locator('#gallery-progress').textContent()!=='1 / 3 FRAMES REMEMBER')throw Error('Garden replay cleared the other room');
  if(errors.length)throw Error(errors.join('\n'));await p.close();
 }
 await b.close();console.log('PASS: garden desktop/touch collection, two angle reveals, completion, independent room saves, switching, reload and combined gallery progress');
})().catch(e=>{console.error(e);process.exit(1)});
