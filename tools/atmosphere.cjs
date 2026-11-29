const assert=require('node:assert/strict');
(async()=>{
 const {createSoundscape}=await import('../src/soundscape.js');let clock=0,hidden=false,next=0;const timers=new Map(),events={},sources=[],ramps=[],requests=[];
 const param=()=>({setValueAtTime(v,t){ramps.push(['set',v,t])},linearRampToValueAtTime(v,t){ramps.push(['ramp',v,t])},setTargetAtTime(){},cancelScheduledValues(){}});
 const node=()=>({connect(n){return n},disconnect(){},gain:param(),frequency:{value:0},pan:{value:0}});
 const context={state:'running',currentTime:0,destination:{},resume:async()=>{},createGain:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource(){const s={...node(),start(t,o,d){this.duration=d;this.started=true},stop(){this.stopped=true;this.onended?.()}};sources.push(s);return s},async decodeAudioData(){return {numberOfChannels:1,duration:50,getChannelData:()=>new Float32Array([.8,-.6])}}};
 const oldFetch=global.fetch;global.fetch=async url=>{requests.push(String(url));return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}};
 const button={setAttribute(){}},volumeInput={value:35};const audio=createSoundscape({button,volumeInput,eventTarget:{addEventListener(n,f){events[n]=f}},isHidden:()=>hidden,random:()=>.8,now:()=>clock,setTimer(fn,delay){const id=++next;timers.set(id,{fn,at:clock+delay});return id},clearTimer(id){timers.delete(id)},contextFactory:()=>context});
 async function fireBed(){const due=audio.snapshot().bedDue;assert(due!==null);const [id,timer]=[...timers].find(([,t])=>t.at===due);timers.delete(id);clock=due;await timer.fn()}
 assert.equal(requests.length,0);await button.onclick();await audio.bedReady;assert.equal(sources.length,0);assert.equal(requests.filter(r=>r.endsWith('.m4a')).length,1,'Only current bed loads');
 assert(audio.snapshot().bedDue>=6000&&audio.snapshot().bedDue<=10000);await fireBed();assert.equal(audio.snapshot().lastBed,'gallery');assert(audio.snapshot().bedPlaying);assert.equal(sources[0].duration,42);assert(ramps.some(r=>r[0]==='ramp'&&r[1]===0&&r[2]===42));assert(ramps.some(r=>r[0]==='ramp'&&r[1]>0&&r[1]<.1&&r[2]===8));assert.equal(await audio.cue('metal'),false,'Short effects must not overlap beds');
 assert(audio.snapshot().bedDue-clock>=77000);sources[0].onended();await fireBed();assert(audio.snapshot().bedPlaying);hidden=true;events.visibilitychange();assert.equal(timers.size,0);assert(!audio.snapshot().bedPlaying);
 hidden=false;events.visibilitychange();audio.setRoom('glass-garden');await audio.bedReady;await fireBed();assert.equal(audio.snapshot().lastBed,'glass-garden');
 audio.setRoom('last-lullaby');await audio.bedReady;await fireBed();assert.equal(audio.snapshot().lastBed,'last-lullaby');volumeInput.value=0;volumeInput.oninput();assert.equal(timers.size,0);assert(!audio.snapshot().bedPlaying);
 volumeInput.value=35;volumeInput.oninput();assert(audio.snapshot().bedDue!==null);await button.onclick();assert.equal(timers.size,0);assert(!audio.snapshot().bedPlaying);
 // A decode finishing after a route change must not start the old room's bed.
 let release;context.decodeAudioData=()=>new Promise(resolve=>{release=resolve});audio.setRoom('still-room');await button.onclick();const pending=fireBed();await new Promise(r=>setImmediate(r));audio.setRoom('gallery');release({numberOfChannels:1,duration:50,getChannelData:()=>new Float32Array([.8])});await pending;assert(!audio.snapshot().bedPlaying);
 audio.dispose();global.fetch=oldFetch;console.log('PASS: lazy opt-in beds, quiet gains, long fades, silence gaps, room changes, no overlaps, hide/mute/zero cancellation and stale decode suppression');
})().catch(e=>{console.error(e);process.exit(1)});
