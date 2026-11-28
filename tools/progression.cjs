const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});
 for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
  const p=await browser.newPage({viewport,hasTouch:viewport.width<800});let errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8766/#still-room');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(900);
  async function tap(point){if(viewport.width<800)await p.touchscreen.tap(point.x,point.y);else await p.mouse.click(point.x,point.y)}
  async function point(selector){return p.evaluate(async selector=>{const {items,room,camera}=await import('/src/game.js'),{Vector3}=await import('/assets/three.module.js'),object=typeof selector==='number'?items[selector].group:room.getObjectByName(selector),v=object.getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}},selector)}
  async function angle(a){await p.locator('#angle').fill(String(a));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(650)}
  async function collect(i){let ok=false;for(const a of [0,-1,1,-.5,.5]){await angle(a);await tap(await point(i));if(await p.locator('#objects li').nth(i).evaluate(e=>e.classList.contains('found'))){ok=true;break}}if(!ok)throw Error('Unreachable item '+i+' at '+p.url())}
  for(let i=0;i<5;i++)await collect(i);await p.locator('#next-frame').click();await p.waitForURL('**/#glass-garden');await p.waitForTimeout(700);
  // A closed specimen cannot be collected, even if the player guesses its location.
  await tap(await point(3));if(await p.locator('#objects li').nth(3).evaluate(e=>e.classList.contains('found')))throw Error('Sealed seed collected');
  await angle(0);await tap(await point('Garden tag 0'));if(!(await p.locator('#message').textContent()).includes('order'))throw Error('Wrong sequence gave no readable feedback');
  for(const i of [2,1,0])await tap(await point('Garden tag '+i));if(!(await p.locator('#message').textContent()).includes('cover lifts'))throw Error('Symbol sequence did not release specimen');
  await p.reload();await p.waitForTimeout(700);for(let i=0;i<5;i++)await collect(i);
  await p.locator('#next-frame').click();await p.waitForURL('**/#last-lullaby');await p.waitForTimeout(700);
  await tap(await point('Nursery music box'));if(!(await p.locator('#message').textContent()).includes('key'))throw Error('Missing-key feedback absent');
  await collect(0);await angle(0);await tap(await point('Nursery music box'));if(!(await p.locator('#message').textContent()).includes('folded'))throw Error('Instructions were not required');
  for(const i of [1,2,3])await collect(i);await angle(0);await tap(await point('Nursery music box'));if(!(await p.locator('#message').textContent()).includes('box is wound'))throw Error('Music box did not wind');
  if(await p.evaluate(async()=>(await import('/src/game.js')).items[4].group.visible))throw Error('Moon revealed before looking away');
  await p.reload();await p.waitForTimeout(700);await angle(1);await angle(0);if(!await p.evaluate(async()=>(await import('/src/game.js')).items[4].group.visible))throw Error('Moon not revealed after persisted sequence');await collect(4);
  await p.locator('#complete-gallery').click();await p.waitForURL('**/#gallery');await p.waitForTimeout(500);if(await p.locator('#gallery-progress').textContent()!=='3 / 3 FRAMES REMEMBER')throw Error('Progression did not complete all frames');
  await p.screenshot({path:'.cache/progression-'+viewport.width+'.png'});
  // Real browser audio decoding and responsive settings, with sound still opt-in.
  await p.locator('#sound').click();await p.waitForTimeout(400);const decoded=await p.evaluate(async()=>{const clips=await (await import('/src/game.js')).soundscape.ready;return clips.length===4&&clips.every(clip=>clip&&clip.buffer.duration>0&&Number.isFinite(clip.level))});if(!decoded)throw Error('A real audio reference failed to decode');if(await p.locator('#sound').textContent()!=='Sound on')throw Error('Audio failed to enable');
  await p.locator('#audio-settings').click();if(!await p.locator('#sound-volume').isVisible())throw Error('Sound settings missing');await p.locator('#sound-volume').fill('20');await p.locator('#sound-volume').dispatchEvent('input');await p.locator('#close-audio').click();await p.locator('#sound').click();
  const state=await p.evaluate(async()=>(await import('/src/game.js')).soundscape.snapshot());if(state.enabled||state.playing||state.due!==null)throw Error('Mute left audio active');
  if(viewport.width<800){await p.setViewportSize({width:360,height:640});await p.goto('http://127.0.0.1:8766/#still-room');await p.waitForTimeout(300);if(!await p.evaluate(()=>document.querySelector('.brand').getBoundingClientRect().right<=document.querySelector('.header-controls').getBoundingClientRect().left))throw Error('Phone header overlaps');await p.locator('#audio-settings').click();const dialog=await p.locator('#sound-settings').boundingBox();if(dialog.y<0||dialog.y+dialog.height>640)throw Error('Audio settings offscreen');await p.locator('#close-audio').click()}
  if(errors.length)throw Error(errors.join('\n'));await p.close();
 }await browser.close();console.log('PASS: full desktop/touch difficulty curve, clue order, nursery dependency chain, mid-sequence saves, next-room flow, all-three ending and audio settings');
})().catch(e=>{console.error(e);process.exit(1)});
