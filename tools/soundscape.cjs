const assert=require('node:assert/strict');
(async()=>{
 const {createSoundscape}=await import('../src/soundscape.js');let clock=0,hidden=false,next=0,starts=0,stops=0;const timers=new Map(),listeners={};
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}}),node=()=>({connect(n){return n},disconnect(){},gain:param(),frequency:param(),pan:param()});
 const context={state:'running',currentTime:0,destination:{},async resume(){},createGain:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource(){return {...node(),start(){starts++},stop(){stops++;this.onended?.()}}},async decodeAudioData(){return {numberOfChannels:1,duration:3,getChannelData(){return new Float32Array([-.8,.8,.4,-.2])}}}};
 const oldFetch=global.fetch;global.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});
 const button={setAttribute(){},textContent:''},volumeInput={value:''};const audio=createSoundscape({button,volumeInput,eventTarget:{addEventListener(name,fn){listeners[name]=fn}},isHidden:()=>hidden,random:()=>.8,now:()=>clock,setTimer(fn,delay){let id=++next;timers.set(id,{fn,delay});return id},clearTimer(id){timers.delete(id)},contextFactory:()=>context});
 assert.equal(audio.enabled,false);assert.equal(timers.size,0);assert.equal(starts,0);
 await button.onclick();await audio.ready;assert.equal(audio.enabled,true);assert.equal(starts,0,'Enabling should begin with silence');assert(audio.snapshot().due>=45000&&audio.snapshot().due<=90000);
 async function fire(){const target=audio.snapshot().due;const [id,timer]=[...timers.entries()].find(([,t])=>t.delay>=45000);timers.delete(id);clock=target;await timer.fn()}
 await fire();assert.equal(starts,1);assert.equal(audio.snapshot().ambientCount,1);assert(audio.snapshot().due-clock>=45000);
 assert.equal(await audio.cue('metal'),false,'Ambient effects must not overlap');assert.equal(await audio.cue('lock'),true,'Unlock must take priority over ambience');assert.equal(audio.snapshot().lastClip,'lock');
 await button.onclick();assert.equal(audio.enabled,false);assert.equal(timers.size,0);assert(stops>0);assert.equal(audio.snapshot().playing,false);
 await button.onclick();hidden=true;listeners.visibilitychange();assert.equal(timers.size,0);assert.equal(audio.snapshot().playing,false);hidden=false;listeners.visibilitychange();assert(audio.snapshot().due-clock>=45000);
 volumeInput.value='0';volumeInput.oninput();assert.equal(timers.size,0);assert.equal(starts,2,'Zero volume must suppress playback');
 volumeInput.value='35';volumeInput.oninput();audio.setRoom('glass-garden');await fire();assert.equal(starts,3);assert.equal(audio.snapshot().lastClip,'metal');
 audio.setRoom('last-lullaby');assert.equal(audio.snapshot().playing,false);assert.equal(audio.snapshot().ambientCount,0);
 audio.dispose();assert.equal(timers.size,0);assert.equal(audio.enabled,false);global.fetch=oldFetch;console.log('PASS: silent start, long gaps, low-volume scheduling, no overlap, mute/hidden/zero-volume/route cancellation and room-specific clips');
})().catch(e=>{console.error(e);process.exit(1)});
