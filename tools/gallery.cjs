const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
  const p=await b.newPage({viewport});let errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8766');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
  if(await p.locator('body').getAttribute('data-screen')!=='gallery')throw Error('Gallery is not default');if(await p.locator('#hint').isVisible())throw Error('Room controls leaked');
  await p.screenshot({path:'.cache/gallery-'+viewport.width+'.png'});
  await p.locator('#gallery-next').click();if(await p.locator('#gallery-room-title').textContent()!=='The Glass Garden')throw Error('Gallery navigation failed');
  await p.locator('#enter-frame').click();await p.waitForURL('**/#glass-garden');await p.waitForTimeout(500);if(await p.locator('main h1').textContent()!=='The Glass Garden')throw Error('Garden did not open');await p.locator('#back-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(500);
  await p.locator('.gallery-dot').nth(2).click();await p.locator('#enter-frame').click();await p.waitForURL('**/#last-lullaby');await p.waitForTimeout(500);if(await p.locator('main h1').textContent()!=='The Last Lullaby')throw Error('Nursery did not open');await p.locator('#back-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(500);
  await p.locator('.gallery-dot').first().click();
  const stage=await p.locator('canvas').boundingBox();await p.mouse.move(stage.x+stage.width*.65,stage.y+stage.height*.5);await p.mouse.down();await p.mouse.move(stage.x+stage.width*.25,stage.y+stage.height*.5,{steps:8});await p.mouse.up();if(await p.locator('#gallery-room-title').textContent()!=='The Glass Garden')throw Error('Gallery swipe failed');
  await p.locator('.gallery-dot').first().click();await p.locator('#enter-frame').click();await p.waitForURL('**/#still-room');await p.waitForTimeout(600);if(!await p.locator('#zoom').isVisible())throw Error('Puzzle controls not restored');
  // Collect one object, return and re-enter: room progress must survive navigation.
  async function clickItem(i){let pt=await p.evaluate(async i=>{let {items,camera,furnitureReady}=await import('/src/game.js');await furnitureReady;let {Vector3}=await import('/assets/three.module.js'),v=items[i].group.getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}},i);await p.mouse.click(pt.x,pt.y)}
  await clickItem(0);if(await p.locator('#objects li.found').count()!==1)throw Error('Room input failed');
  await p.locator('#back-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(500);if(await p.locator('#gallery-progress').textContent()!=='0 / 3 FRAMES REMEMBER')throw Error('Partial completion marked complete');
  await p.locator('#enter-frame').click();await p.waitForURL('**/#still-room');await p.waitForTimeout(600);if(await p.locator('#objects li.found').count()!==1)throw Error('Return lost progress');
  for(let i=1;i<5;i++){let ok=false;for(let a of [0,-1,1]){await p.locator('#angle').fill(String(a));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(700);await clickItem(i);if(await p.locator('#objects li').nth(i).evaluate(e=>e.classList.contains('found'))){ok=true;break}}if(!ok)throw Error('Unreachable item '+i)}
  await p.locator('#complete-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(600);if(await p.locator('#gallery-progress').textContent()!=='1 / 3 FRAMES REMEMBER')throw Error('Completed frame did not change');
  await p.reload();await p.waitForTimeout(700);if(await p.locator('#enter-frame').textContent()!=='Revisit the frame')throw Error('Completion not persisted');
  await p.screenshot({path:'.cache/gallery-completed-'+viewport.width+'.png'});
  if(errors.length)throw Error(errors.join('\n'));await p.close();
 }
 await b.close();console.log('PASS: desktop/portrait gallery, all three room entries, room return, partial/completed progress, persistence and full puzzle');
})().catch(e=>{console.error(e);process.exit(1)});
