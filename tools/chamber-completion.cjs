const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});
for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
 const p=await b.newPage({viewport});await p.addInitScript(()=>{
  for(const key of ['parallel-universe-v2','parallel-garden-v1','parallel-lullaby-v1'])localStorage.setItem(key,'[0,1,2,3,4]');
  localStorage.setItem('parallel-chambers-unlocked-v1','["still-room","glass-garden","last-lullaby"]');
  for(const id of ['still-room','glass-garden','last-lullaby'])if(!localStorage.getItem('parallel-chain-v1-'+id))localStorage.setItem('parallel-chain-v1-'+id,'{"opened":[1,2,3,4],"finished":false}');
 });
 for(const id of ['still-room','glass-garden','last-lullaby']){
  await p.goto('http://127.0.0.1:8766/#'+id);await p.waitForTimeout(700);
  if(await p.locator('#sound').textContent()==='Sound off')await p.locator('#sound').click();
  await p.evaluate(async()=>{const {soundscape}=await import('/src/game.js');await soundscape.ready;window.completionCalls=0;if(!window.completionInstrumented){window.completionInstrumented=true;const real=soundscape.completeChamber;soundscape.completeChamber=()=>{window.completionCalls++;return real()}}await soundscape.cue('lock')});
  if(id==='still-room')assert.equal(await p.evaluate(async()=>(await import('/src/game.js')).room.getObjectByName('Static Victorian padlock portrait').userData.completed),false,'Five finds must not change portrait');
  await p.locator('#threshold-button').click();await p.locator('#memory-code').fill('11111');await p.locator('#memory-form button').click();assert.equal(await p.evaluate(()=>window.completionCalls),0,'Wrong answer sounded unlock');
  const answer=await p.evaluate(async id=>(await import('/src/game.js')).puzzles[id].round.config.answer,id);await p.locator('#memory-code').fill(answer);await p.locator('#memory-form button').click();await p.locator('#complete').waitFor({state:'visible'});
  await p.waitForFunction(async()=>(await import('/src/game.js')).soundscape.snapshot().lastClip==='completion');assert.equal(await p.evaluate(()=>window.completionCalls),1);
  if(id==='still-room'){
   assert.equal(await p.evaluate(async()=>(await import('/src/game.js')).room.getObjectByName('Static Victorian padlock portrait').userData.completed),true);
   await p.locator('#complete-gallery').click();await p.waitForURL('**/#gallery');await p.goto('http://127.0.0.1:8766/#still-room');await p.waitForFunction(()=>document.body.dataset.screen==='room');await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>window.completionCalls),1,'Revisit replayed sound');
   await p.reload();await p.waitForTimeout(700);assert.equal(await p.evaluate(async()=>(await import('/src/game.js')).room.getObjectByName('Static Victorian padlock portrait').userData.completed),true,'Completed portrait lost after reload');
   await p.locator('#zoom').fill('2.4');await p.locator('#zoom').dispatchEvent('input');await p.waitForTimeout(800);await p.screenshot({path:`.cache/completed-portrait-${viewport.width}.png`});
   await p.locator('#hint').click();await p.locator('#again').click();assert.equal(await p.evaluate(async()=>(await import('/src/game.js')).room.getObjectByName('Static Victorian padlock portrait').userData.completed),false,'Replay did not restore original');
  }
  if(await p.locator('#complete').isVisible()){await p.locator('#complete-gallery').click();await p.waitForURL('**/#gallery')}
 }
 // Sound off and zero volume also suppress the priority feedback.
 await p.evaluate(async()=>{const {soundscape}=await import('/src/game.js');if(soundscape.enabled)await document.querySelector('#sound').onclick();if(await soundscape.completeChamber())throw Error('Muted completion played');await document.querySelector('#sound').onclick();document.querySelector('#sound-volume').value=0;document.querySelector('#sound-volume').oninput();if(await soundscape.completeChamber())throw Error('Zero-volume completion played')});
 await p.close();console.log('PASS: chamber completion sound, priority, mute, portrait persistence and replay at',viewport.width);
}await b.close()})().catch(e=>{console.error(e);process.exit(1)});
