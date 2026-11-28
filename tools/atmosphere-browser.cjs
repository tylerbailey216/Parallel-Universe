const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});
for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
 const p=await browser.newPage({viewport});const requests=[],errors=[];p.on('request',r=>{if(r.url().includes('/assets/audio/'))requests.push(r.url())});p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:8766/#gallery');await p.evaluate(async()=>{await (await import('/src/game.js')).furnitureReady});if(requests.length)throw Error('Atmosphere loaded before opt-in');
 // Use the real audio engine with a manual timer driver, avoiding minute-long test waits.
 await p.evaluate(async()=>{
  const {createSoundscape}=await import('/src/soundscape.js');const timers=new Map();let clock=0,next=0;const button=document.createElement('button');button.id='audio-test-enable';button.textContent='Enable test audio';document.body.append(button);
  const volume={value:35},audio=createSoundscape({button,volumeInput:volume,eventTarget:document,random:()=>.8,now:()=>clock,setTimer(fn,delay){const id=++next;timers.set(id,{fn,at:clock+delay});return id},clearTimer(id){timers.delete(id)}});
  button.style.cssText='position:fixed;left:10px;top:75px;z-index:1000';
  window.audioTest={audio,button,volume,async fireBed(){await audio.bedReady;const due=audio.snapshot().bedDue;const [id,timer]=[...timers].find(([,t])=>t.at===due);timers.delete(id);clock=due;await timer.fn()},timers};const toggle=button.onclick;button.onclick=()=>window.audioTest.start=toggle();
 });
 await p.locator('#audio-test-enable').click();await p.evaluate(()=>window.audioTest.start);
 for(const room of ['gallery','still-room','glass-garden','last-lullaby']){
  const duration=await p.evaluate(async room=>{const t=window.audioTest;t.audio.setRoom(room);const data=await t.audio.bedReady;if(!data)throw Error('Decode failed for '+room);await t.fireBed();return data.buffer.duration},room);
  await p.waitForTimeout(100);const state=await p.evaluate(()=>window.audioTest.audio.snapshot());if(!state.bedPlaying||state.lastBed!==room)throw Error('Wrong atmosphere '+JSON.stringify(state));if(duration<16)throw Error('Truncated bed');
  await p.evaluate(()=>{window.audioTest.volume.value=0;window.audioTest.volume.oninput()});await p.waitForTimeout(100);const muted=await p.evaluate(()=>window.audioTest.audio.snapshot());if(muted.bedPlaying||muted.bedDue!==null)throw Error('Zero volume left a bed active');
  await p.evaluate(()=>{window.audioTest.volume.value=35;window.audioTest.volume.oninput()});console.log(viewport.width,room,duration.toFixed(2)+'s decoded and played');
 }
 await p.evaluate(async()=>{await window.audioTest.button.onclick();window.audioTest.audio.dispose();document.querySelector('#audio-test-enable').remove()});
 if(new Set(requests).size!==4)throw Error('Expected four lazy-loaded beds');
 if(errors.length)throw Error(errors.join('\n'));await p.locator('#audio-settings').click();await p.locator('#sound-settings').waitFor({state:'visible'});await p.screenshot({path:`.cache/atmosphere-settings-${viewport.width}.png`});const dialog=await p.locator('#sound-settings').boundingBox();if(!dialog||dialog.y<0||dialog.y+dialog.height>viewport.height)throw Error('Sound settings clipped');
 if(errors.length)throw Error(errors.join('\n'));await p.close();
}
const p=await browser.newPage({viewport:{width:405,height:720}});await p.addInitScript(()=>Math.random=()=>.8);await p.goto('http://127.0.0.1:8766/#still-room');await p.locator('#sound').click();
await p.waitForFunction(async()=>{const {soundscape}=await import('/src/game.js');return soundscape.snapshot().bedPlaying},{},{timeout:18000});
await p.locator('#back-gallery').click();await p.waitForTimeout(750);const changed=await p.evaluate(async()=>(await import('/src/game.js')).soundscape.snapshot());if(changed.room!=='gallery'||changed.bedPlaying)throw Error('Room-change fade failed');
await p.locator('#sound').click();await p.waitForTimeout(100);const muted=await p.evaluate(async()=>(await import('/src/game.js')).soundscape.snapshot());if(muted.enabled||muted.bedDue!==null||muted.bedPlaying)throw Error('Game mute failed');
await browser.close();console.log('PASS: real AAC decode/playback, opt-in lazy loading, room selection, volume cancellation, settings and actual game start/room fade/mute on desktop/portrait');})().catch(e=>{console.error(e);process.exit(1)});
