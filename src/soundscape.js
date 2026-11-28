const clips={slow:'mixkit-slow-creaking-floorboard-178.wav',fast:'mixkit-fast-creaking-floorboard-177.wav',metal:'mixkit-metal-tool-falling-820.wav',lock:'mixkit-old-medieval-door-lock-187.wav'};
const profiles={gallery:['slow'], 'still-room':['slow','fast'],'glass-garden':['slow','metal'],'last-lullaby':['slow','fast']};

export function createSoundscape({button,volumeInput,eventTarget=document,isHidden=()=>document.hidden,random=Math.random,now=()=>Date.now(),setTimer=setTimeout,clearTimer=clearTimeout,contextFactory=()=>new AudioContext()}={}){
 let context,master,enabled=false,room='gallery',timer=null,due=null,epoch=0,playing=null,lastPlayed=-Infinity,ambientCount=0,lastClip=null,volume=.35;
 const bank=new Map();let ready=Promise.resolve();
 try{const saved=Number(localStorage.getItem('parallel-audio-volume'));if(localStorage.getItem('parallel-audio-volume')!==null&&Number.isFinite(saved))volume=Math.max(0,Math.min(1,saved))}catch{}
 if(volumeInput)volumeInput.value=Math.round(volume*100);
 function cancel(){if(timer!==null)clearTimer(timer);timer=null;due=null}
 function stop(){if(playing){try{playing.stop()}catch{}playing=null}}
 function available(){return enabled&&!isHidden()&&volume>0&&context?.state==='running'}
 async function load(name){
  if(!bank.has(name))bank.set(name,(async()=>{const response=await fetch(new URL('../'+clips[name],import.meta.url));if(!response.ok)throw Error('Sound unavailable');const buffer=await context.decodeAudioData(await response.arrayBuffer());let peak=0;for(let c=0;c<buffer.numberOfChannels;c++){const samples=buffer.getChannelData(c);for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]))}return {buffer,level:peak>.001?.6/peak:0}})().catch(()=>null));
  return bank.get(name);
 }
 async function play(name,pan,level=.35){
  if(!available()||playing||now()-lastPlayed<30000)return false;const ticket=epoch,data=await load(name);if(!data||ticket!==epoch||!available()||playing)return false;
  const source=context.createBufferSource(),gain=context.createGain(),filter=context.createBiquadFilter(),panner=context.createStereoPanner();source.buffer=data.buffer;filter.type='lowpass';filter.frequency.value=2200;panner.pan.value=pan;
  const t=context.currentTime,duration=data.buffer.duration;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(Math.min(2,data.level)*level,t+Math.min(.25,duration/3));gain.gain.setValueAtTime(Math.min(2,data.level)*level,t+Math.max(.25,duration-.5));gain.gain.linearRampToValueAtTime(0,t+duration);
  source.connect(filter).connect(panner).connect(gain).connect(master);source.onended=()=>{if(playing===source)playing=null;source.disconnect();filter.disconnect();panner.disconnect();gain.disconnect()};playing=source;lastPlayed=now();lastClip=name;source.start();return true;
 }
 function schedule(){cancel();if(!enabled||isHidden()||ambientCount>=3)return;const delay=45000+random()*45000;due=now()+delay;timer=setTimer(async()=>{timer=null;due=null;if(!available()){schedule();return}if(random()>.35){const list=profiles[room]||profiles.gallery,name=list[Math.floor(random()*list.length)];if(await play(name,random()>.5?.65:-.65))ambientCount++}schedule()},delay)}
 async function toggle(){
  enabled=!enabled;epoch++;button.textContent=enabled?'Sound on':'Sound off';button.setAttribute?.('aria-pressed',String(enabled));
  if(!enabled){cancel();stop();if(master)master.gain.setTargetAtTime(0,context.currentTime,.015);return}
  try{context??=contextFactory();master??=context.createGain();if(!master.connected){master.connect(context.destination);master.connected=true}await context.resume();if(!enabled)return;master.gain.setTargetAtTime(volume,context.currentTime,.1);ready=Promise.all(Object.keys(clips).map(load));schedule()}catch{enabled=false;button.textContent='Sound off';button.setAttribute?.('aria-pressed','false')}
 }
 button.onclick=toggle;
 if(volumeInput)volumeInput.oninput=()=>{volume=Math.max(0,Math.min(1,Number(volumeInput.value)/100));try{localStorage.setItem('parallel-audio-volume',String(volume))}catch{}if(master)master.gain.setTargetAtTime(enabled?volume:0,context.currentTime,.05);if(volume===0){epoch++;stop()} };
 eventTarget.addEventListener('visibilitychange',()=>{epoch++;cancel();stop();if(!isHidden())schedule()});
 eventTarget.addEventListener('pointerdown',()=>{if(enabled&&context&&context.state!=='running')context.resume().catch(()=>{})});
 return {get ready(){return ready},get enabled(){return enabled},setRoom(id){room=id;epoch++;cancel();stop();ambientCount=0;schedule()},cue(name='lock'){if(clips[name])return play(name,0,.24);return Promise.resolve(false)},snapshot(){return {enabled,room,volume,due,ambientCount,lastClip,playing:!!playing}},dispose(){enabled=false;epoch++;cancel();stop()}};
}
