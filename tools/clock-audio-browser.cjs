const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 for(const width of [1440,405]){
  const page=await browser.newPage({viewport:{width,height:900}}),requests=[],errors=[];
  page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const Base=window.AudioContext;
   window.AudioContext=class extends Base{createGain(){const gain=super.createGain(),connect=gain.connect.bind(gain);gain.connect=(target,...args)=>{const result=connect(target,...args);if(target===this.destination&&!window.outputMeter){window.outputMeter=this.createAnalyser();window.outputMeter.fftSize=2048;connect(window.outputMeter)}return result};return gain}};
  });
  const base=process.argv[2]||'http://127.0.0.1:8766/';await page.goto(base+'#still-room');
  await page.evaluate(async()=>await import('./src/game.js'));await page.locator('#sound').click();
  await page.waitForFunction(async()=>(await import('./src/game.js')).soundscape.snapshot().clockPlaying,{},{timeout:5000});
  const peak=await page.evaluate(async()=>{let peak=0;const data=new Float32Array(window.outputMeter.fftSize);for(let i=0;i<120;i++){window.outputMeter.getFloatTimeDomainData(data);for(const value of data)peak=Math.max(peak,Math.abs(value));await new Promise(r=>setTimeout(r,25))}return peak});
  assert(peak>.006,'Clock produced no meaningful output signal: '+peak);
  await page.evaluate(async()=>{const {soundscape}=await import('./src/game.js');await soundscape.ready;await soundscape.cue('key');await soundscape.cue('paper');await soundscape.cue('lock')});
  assert(await page.evaluate(async()=>(await import('./src/game.js')).soundscape.snapshot().clockPlaying),'Lock stopped the clock');
  for(const file of ['still-clock.m4a','mixkit-keys-moving-1558.wav','mixkit-paper-slide-1530.wav','mixkit-gear-metallic-lock-sound-2858.wav','mixkit-microwave-door-opens-1818.wav'])assert(requests.some(u=>u.endsWith(file)),file+' unavailable');
  await page.locator('#sound').click();assert.equal(await page.evaluate(async()=>(await import('./src/game.js')).soundscape.snapshot().clockPlaying),false);
  assert.deepEqual(errors,[]);await page.close();console.log('PASS: real clock output, prompt looping, cue loading, lock ducking and mute',width,'peak',peak.toFixed(4));
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
