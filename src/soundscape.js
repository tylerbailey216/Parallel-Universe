const clips={key:'mixkit-keys-moving-1558.wav',paper:'mixkit-paper-slide-1530.wav',slow:'mixkit-slow-creaking-floorboard-178.wav',fast:'mixkit-fast-creaking-floorboard-177.wav',metal:'mixkit-metal-tool-falling-820.wav',lock:'mixkit-gear-metallic-lock-sound-2858.wav',open:'mixkit-microwave-door-opens-1818.wav'};
const profiles={intro:['slow','fast','metal','open'],gallery:['slow'], 'still-room':['slow','fast'],'glass-garden':['slow','metal'],'last-lullaby':['slow','fast']};
const beds={intro:'assets/audio/gallery-hum.m4a',gallery:'assets/audio/gallery-hum.m4a','still-room':'assets/audio/still-clock.m4a','glass-garden':'assets/audio/garden-hum.m4a','last-lullaby':'assets/audio/nursery-pulse.m4a'};

export function createSoundscape({button,volumeInput,eventTarget=document,isHidden=()=>document.hidden,random=Math.random,now=()=>Date.now(),setTimer=setTimeout,clearTimer=clearTimeout,contextFactory=()=>new AudioContext()}={}){
 let context,master,enabled=false,room='gallery',timer=null,due=null,epoch=0,playing=null,lastPlayed=-Infinity,ambientCount=0,lastClip=null,lastOpened=-Infinity,volume=.35;
 let pickupVoice=null;
 const bank=new Map();let ready=Promise.resolve();
 const bedBank=new Map(),voices=new Set();let bedTimer=null,bedDue=null,bedReady=Promise.resolve(null),lastBed=null;
 try{const saved=Number(localStorage.getItem('parallel-audio-volume'));if(localStorage.getItem('parallel-audio-volume')!==null&&Number.isFinite(saved))volume=Math.max(0,Math.min(1,saved))}catch{}
 if(volumeInput)volumeInput.value=Math.round(volume*100);
 function cancel(){if(timer!==null)clearTimer(timer);timer=null;due=null}
 function cancelBed(){if(bedTimer!==null)clearTimer(bedTimer);bedTimer=null;bedDue=null}
 function stopBeds(fade=0,keepClock=false){for(const voice of [...voices]){if(keepClock&&voice.id==='still-room'&&!voice.stopping)continue;voice.stopping=true;if(fade){const t=context.currentTime,gain=voice.gain.gain;if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);else{const value=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(value||0,t)}gain.setTargetAtTime(0,t,.12);voice.source.stop(t+fade)}else{voice.source.stop();voices.delete(voice)}}}
 function stop(){if(pickupVoice){try{pickupVoice.stop()}catch{}pickupVoice=null}if(playing){try{playing.stop()}catch{}playing=null}}
 function blockingBed(){return [...voices].some(v=>v.id!=='still-room')}
 function duckClock(){for(const voice of voices){if(voice.id!=='still-room'||voice.stopping)continue;const t=context.currentTime,g=voice.gain.gain;g.cancelScheduledValues(t);g.setTargetAtTime(voice.level*.3,t,.04);g.setTargetAtTime(voice.level,t+2.5,.25)}}
 function available(){return enabled&&!isHidden()&&volume>0&&context?.state==='running'}
 async function load(name){
  if(!bank.has(name))bank.set(name,(async()=>{const response=await fetch(new URL('../'+clips[name],import.meta.url));if(!response.ok)throw Error('Sound unavailable');const buffer=await context.decodeAudioData(await response.arrayBuffer());let peak=0;for(let c=0;c<buffer.numberOfChannels;c++){const samples=buffer.getChannelData(c);for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]))}return {buffer,level:peak>.001?.6/peak:0}})().catch(()=>null));
  return bank.get(name);
 }
 async function play(name,pan,level=.35,priority=false){
  if(!available()||playing||(!priority&&(blockingBed()||now()-lastPlayed<30000)))return false;const ticket=epoch,data=await load(name);if(!data||ticket!==epoch||!available()||playing||(!priority&&blockingBed()))return false;
  const source=context.createBufferSource(),gain=context.createGain(),filter=context.createBiquadFilter(),panner=context.createStereoPanner();source.buffer=data.buffer;filter.type='lowpass';filter.frequency.value=priority?10000:2200;panner.pan.value=pan;
  const t=context.currentTime,duration=data.buffer.duration;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(Math.min(2,data.level)*level,t+Math.min(.25,duration/3));gain.gain.setValueAtTime(Math.min(2,data.level)*level,t+Math.max(.25,duration-.5));gain.gain.linearRampToValueAtTime(0,t+duration);
  source.connect(filter).connect(panner).connect(gain).connect(master);source.onended=()=>{if(playing===source)playing=null;source.disconnect();filter.disconnect();panner.disconnect();gain.disconnect()};playing=source;lastPlayed=now();lastClip=name;source.start();return true;
 }
 function schedule(){cancel();if(!enabled||isHidden()||volume===0||(room!=='intro'&&ambientCount>=3))return;const delay=45000+random()*45000;due=now()+delay;timer=setTimer(async()=>{timer=null;due=null;if(!available()){schedule();return}if(random()>.35){const list=profiles[room]||profiles.gallery,name=list[Math.floor(random()*list.length)];if(await play(name,random()>.5?.65:-.65))ambientCount++}schedule()},delay)}
 function priorityCue(name,level){
  if(!available())return Promise.resolve(false);
  // Progress feedback takes precedence over sparse ambience and its cooldown.
  epoch++;cancel();cancelBed();stop();stopBeds(.15,true);duckClock();schedule();scheduleBed(room==='still-room'?600:35000+random()*35000);
  return play(name,0,level,true);
 }
 async function pickup(name){
  if(!available())return false;const ticket=epoch,data=await load(name);
  if(!data||ticket!==epoch||!available())return false;
  if(pickupVoice){try{pickupVoice.stop()}catch{}}
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=data.buffer;
  gain.gain.value=Math.min(2,data.level)*.42;source.connect(gain).connect(master);pickupVoice=source;lastClip=name;
  source.onended=()=>{if(pickupVoice===source)pickupVoice=null;source.disconnect();gain.disconnect()};source.start();return true;
 }
 function completeChamber(){return priorityCue('lock',.55)}
 function openContainer(){if(!available()||now()-lastOpened<700)return Promise.resolve(false);lastOpened=now();return priorityCue('open',.35)}
 function loadBed(id){
  if(!bedBank.has(id))bedBank.set(id,(async()=>{const response=await fetch(new URL('../'+beds[id],import.meta.url));if(!response.ok)throw Error('Atmosphere unavailable');const buffer=await context.decodeAudioData(await response.arrayBuffer());let peak=0;for(let c=0;c<buffer.numberOfChannels;c++){const data=buffer.getChannelData(c);for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]))}return {buffer,level:peak>.001?Math.min(2,.6/peak):0}})().catch(()=>null));
  return bedBank.get(id);
 }
 function prepareBed(){if(enabled&&volume>0)bedReady=loadBed(beds[room]?room:'gallery')}
 function scheduleBed(delay=room==='still-room'?350:6000+random()*4000){
  cancelBed();if(!enabled||isHidden()||volume===0||[...voices].some(v=>v.id===room&&room==='still-room'&&!v.stopping))return;bedDue=now()+delay;const ticket=epoch;
  bedTimer=setTimer(async()=>{
   bedTimer=null;bedDue=null;if(ticket!==epoch)return;
   const clock=room==='still-room',quiet=clock?500:35000+random()*35000;
   if(!available()||playing||voices.size||(!clock&&random()<.2)){scheduleBed(quiet);return}
   const id=beds[room]?room:'gallery',data=await loadBed(id);
   if(ticket!==epoch||!available())return;
   if(!data||playing||voices.size){scheduleBed(quiet);return}
   const source=context.createBufferSource(),gain=context.createGain(),filter=context.createBiquadFilter();source.buffer=data.buffer;filter.type='lowpass';filter.frequency.value=id==='still-room'?7000:id==='glass-garden'?1100:850;
   const duration=Math.min(data.buffer.duration,42),fade=Math.min(8,duration/3),t=context.currentTime,level=data.level*(clock?.32:id==='last-lullaby'?.085:.11);
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+(clock?.3:fade));if(!clock){gain.gain.setValueAtTime(level,t+duration-fade);gain.gain.linearRampToValueAtTime(0,t+duration)}
   source.connect(filter).connect(gain).connect(master);const voice={source,gain,id,level};voices.add(voice);lastBed=id;
   source.onended=()=>{voices.delete(voice);source.disconnect();filter.disconnect();gain.disconnect()};if(clock){source.loop=true;source.start(t)}else{source.start(t,random()*Math.max(0,data.buffer.duration-duration),duration);scheduleBed(duration*1000+quiet)}
  },delay);
 }
 async function toggle(){
  enabled=!enabled;epoch++;button.textContent=enabled?'Sound on':'Sound off';button.setAttribute?.('aria-pressed',String(enabled));
  if(!enabled){cancel();cancelBed();stop();stopBeds();if(master)master.gain.setTargetAtTime(0,context.currentTime,.015);return}
  try{context??=contextFactory();master??=context.createGain();if(!master.connected){master.connect(context.destination);master.connected=true}await context.resume();if(!enabled)return;master.gain.setTargetAtTime(volume,context.currentTime,.1);ready=Promise.all(Object.keys(clips).map(load));prepareBed();schedule();scheduleBed()}catch{enabled=false;cancel();cancelBed();button.textContent='Sound off';button.setAttribute?.('aria-pressed','false')}
 }
 button.onclick=toggle;
 if(volumeInput)volumeInput.oninput=()=>{const previous=volume;volume=Math.max(0,Math.min(1,Number(volumeInput.value)/100));try{localStorage.setItem('parallel-audio-volume',String(volume))}catch{}if(master)master.gain.setTargetAtTime(enabled?volume:0,context.currentTime,.05);if(volume===0){epoch++;cancel();cancelBed();stop();stopBeds()}else if(previous===0){prepareBed();schedule();scheduleBed()} };
 eventTarget.addEventListener('visibilitychange',()=>{epoch++;cancel();cancelBed();stop();stopBeds();if(!isHidden()){schedule();scheduleBed()}});
 eventTarget.addEventListener('pointerdown',()=>{if(enabled&&context&&context.state!=='running')context.resume().then(()=>{if(timer===null)schedule();if(bedTimer===null&&!voices.size)scheduleBed()}).catch(()=>{})});
 return {get ready(){return ready},get bedReady(){return bedReady},get enabled(){return enabled},completeChamber,setRoom(id){room=id;epoch++;cancel();cancelBed();stop();stopBeds(.6);ambientCount=0;prepareBed();schedule();scheduleBed()},cue(name='lock'){if(name==='key'||name==='paper')return pickup(name);if(name==='open')return openContainer();if(name==='lock'||name==='unlock'||name==='completion')return completeChamber();if(clips[name])return play(name,0,.24);return Promise.resolve(false)},snapshot(){return {enabled,room,volume,due,bedDue,ambientCount,lastClip,lastBed,playing:!!playing,bedPlaying:voices.size>0,clockPlaying:[...voices].some(v=>v.id==='still-room'&&v.source.loop&&!v.stopping)}},dispose(){enabled=false;epoch++;cancel();cancelBed();stop();stopBeds()}};
}
