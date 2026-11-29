const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});
for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
 const p=await browser.newPage({viewport,hasTouch:viewport.width<800});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8766/#gallery');await p.evaluate(()=>localStorage.clear());await p.reload();
 await p.locator('#gallery-next').click();if(!await p.locator('#enter-frame').isDisabled())throw Error('Second chamber unlocked early');await p.goto('http://127.0.0.1:8766/#last-lullaby');await p.waitForURL('**/#gallery');await p.goto('http://127.0.0.1:8766/#still-room');const furniture=await p.evaluate(async()=>{const g=await(await import('/src/game.js')).furnitureReady;return {source:g.userData.sourceMeshCount,meshes:g.children.length}});if(furniture.source<20||furniture.meshes>5)throw Error('Blender furniture failed to load/batch');
 async function angle(a){await p.locator('#angle').fill(String(a));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(550)}
 async function tap(selector){const point=await p.evaluate(async selector=>{const {items,room,camera}=await import('/src/game.js'),{Vector3}=await import('/assets/three.module.js'),object=typeof selector==='number'?items[selector].group:room.getObjectByName(selector);if(!object)throw Error('Missing '+selector);const v=object.getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}},selector);if(viewport.width<800)await p.touchscreen.tap(point.x,point.y);else await p.mouse.click(point.x,point.y)}
 async function collect(i){for(const a of [0,-1,1,-.5,.5]){await angle(a);await tap(i);if(await p.locator('#objects li').nth(i).evaluate(el=>el.classList.contains('found')))return}throw Error('Unreachable trace '+i+' '+p.url()+': '+await p.locator('#message').textContent())}
 const ids=['still-room','glass-garden','last-lullaby'];
 for(const [n,id] of ids.entries()){
  await p.waitForTimeout(600);
  for(let i=0;i<5;i++){
   const stage=await p.evaluate(async({id,i})=>{const {puzzles}=await import('/src/game.js'),p=puzzles[id];return {step:p.round.config.steps[i],future:p.items.filter((_,j)=>j>i).some(it=>it.group.visible),can:p.canCollect(i)}},{id,i});if(stage.future)throw Error('Future trace exposed');
   if(i===0){const text=await p.locator('#objects').textContent();if(text.includes('moon')||text.includes('feather'))throw Error('Checklist leaked future object names')}
   if(stage.step?.native){
    await angle(0);
    if(id==='glass-garden'){await tap('Garden tag 0');if(!(await p.locator('#message').textContent()).includes('order'))throw Error('Wrong tag feedback missing');for(const tag of [2,1,0])await tap('Garden tag '+tag)}
    else{await tap('Nursery music box');await angle(1);await angle(0)}
   }else if(stage.step){let opened=false;for(const a of [0,stage.step.side||0,-.5,.5,-1,1]){await angle(a);await tap(stage.step.label);opened=await p.evaluate(async({id,i})=>(await import('/src/game.js')).puzzles[id].round.state.opened.has(i),{id,i});if(opened)break}if(!opened)throw Error('Mechanism unreachable '+stage.step.label)}
   if(i===1){await p.reload();await p.waitForTimeout(650)}
   if(stage.step?.side){await angle(0);await tap(i);if(await p.locator('#objects li').nth(i).evaluate(el=>el.classList.contains('found')))throw Error('Side-view trace exposed at center '+id+' '+i)}
   await collect(i);console.log(viewport.width,id,'trace',i+1);
   if(i===0){await p.locator('#journal-button').click();if(await p.locator('#journal-entries li').count()!==1)throw Error('Journal lost first find');await p.locator('#close-journal').click();await p.screenshot({path:`.cache/linked-${id}-${viewport.width}.png`})}
  }
  if(await p.locator('#complete').isVisible())throw Error('Five finds bypassed chamber test');await p.locator('#threshold-button').click();await p.screenshot({path:`.cache/linked-test-${id}-${viewport.width}.png`});await p.locator('#memory-code').fill('11111');await p.locator('#memory-form button').click();if(!await p.locator('#final-test').isVisible())throw Error('Wrong answer completed chamber');
  const answer=await p.evaluate(async id=>(await import('/src/game.js')).puzzles[id].round.config.answer,id);await p.locator('#memory-code').fill(answer);await p.locator('#memory-form button').click();await p.locator('#complete').waitFor({state:'visible'});await p.screenshot({path:`.cache/linked-complete-${id}-${viewport.width}.png`});
  if(n<2){await p.locator('#next-frame').click();await p.waitForURL('**/#'+ids[n+1])}
 }
 await p.locator('#complete-gallery').click();await p.waitForURL('**/#gallery');if(await p.locator('#gallery-progress').textContent()!=='3 / 3 FRAMES REMEMBER')throw Error('Final tests not counted');await p.reload();await p.waitForTimeout(400);if(await p.locator('#gallery-progress').textContent()!=='3 / 3 FRAMES REMEMBER')throw Error('Completion did not persist');
 if(errors.length)throw Error(errors.join('\n'));await p.close();
}
// Old completed/partial saves migrate without resetting progress or established access.
const p=await browser.newPage();await p.goto('http://127.0.0.1:8766');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('parallel-universe-v2','[0,1,2,3,4]');localStorage.setItem('parallel-garden-v1','[2,4]')});await p.reload();await p.goto('http://127.0.0.1:8766/#glass-garden');await p.waitForURL('**/#glass-garden');const migration=await p.evaluate(async()=>{const {puzzles}=await import('/src/game.js');return {complete:puzzles['still-room'].round.state.finished,found:[...puzzles['glass-garden'].found],next:puzzles['glass-garden'].round.next()}});if(!migration.complete||migration.found.join()!=='2,4'||migration.next!==0)throw Error('Legacy migration lost progress '+JSON.stringify(migration));
await browser.close();console.log('PASS: desktop/touch linked discoveries, actual 3D mechanisms, native puzzles, saves, journal, five-mark tests, chamber gating, ending and legacy migration');})().catch(e=>{console.error(e);process.exit(1)});
