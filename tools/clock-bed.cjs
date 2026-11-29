const assert=require('node:assert/strict');
(async()=>{
 const {createSoundscape}=await import('../src/soundscape.js');let next=0,time=0,hidden=false;const timers=new Map(),sources=[],events={};
 const param=()=>({value:0,setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
 const node=()=>({connect(n){return n},disconnect(){},gain:param(),frequency:param(),pan:param()});
 const context={state:'running',currentTime:0,destination:{},async resume(){},createGain:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource(){const s={...node(),start(...args){this.args=args},stop(){this.stopped=true;this.onended?.()}};sources.push(s);return s},async decodeAudioData(){return {duration:23,numberOfChannels:1,getChannelData:()=>new Float32Array([.8,-.6])}}};
 const oldFetch=global.fetch;global.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});
 const button={setAttribute(){}},volumeInput={value:35};const audio=createSoundscape({button,volumeInput,contextFactory:()=>context,eventTarget:{addEventListener(n,f){events[n]=f}},isHidden:()=>hidden,random:()=>0,now:()=>time,setTimer(fn,delay){const id=++next;timers.set(id,{fn,at:time+delay});return id},clearTimer(id){timers.delete(id)}});
 const fire=async()=>{const due=audio.snapshot().bedDue,[id,timer]=[...timers].find(([,t])=>t.at===due);timers.delete(id);time=due;await timer.fn()};
 audio.setRoom('still-room');assert.equal(sources.length,0);await button.onclick();await audio.ready;await audio.bedReady;
 assert(audio.snapshot().bedDue<=500);await fire();const clock=sources.find(s=>s.loop);assert(clock);assert.equal(clock.args.length,1,'Clock must loop without a duration cutoff');assert.equal(audio.snapshot().bedDue,null);assert(audio.snapshot().clockPlaying,'Clock must not randomly skip');
 assert.equal(await audio.cue('metal'),true,'Sparse cues should coexist with the clock');assert.equal(await audio.cue('key'),true);assert(!clock.stopped);
 await audio.cue('lock');assert(!clock.stopped,'Lock feedback must duck, not stop the clock');assert(audio.snapshot().clockPlaying);
 volumeInput.value=0;volumeInput.oninput();assert(clock.stopped&&!audio.snapshot().clockPlaying);
 volumeInput.value=35;volumeInput.oninput();await fire();assert(audio.snapshot().clockPlaying);
 hidden=true;events.visibilitychange();assert(!audio.snapshot().clockPlaying);hidden=false;events.visibilitychange();await fire();assert(audio.snapshot().clockPlaying);
 audio.setRoom('gallery');assert(!audio.snapshot().clockPlaying);audio.dispose();global.fetch=oldFetch;
 console.log('PASS: prompt continuous clock, no random skip, pickup/ambient coexistence, lock ducking, mute/zero/hide/resume and room exit');
})().catch(e=>{console.error(e);process.exit(1)});
