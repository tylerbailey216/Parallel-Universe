const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:405,height:720}}),requests=[],errors=[];
 page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
 // Old unversioned scripts must never be used by the new HTML, even if a
 // browser/proxy still has a stale response for those URLs.
 await page.route(/\/src\/(game|gateway|doorway-lights)\.js$/,route=>route.fulfill({contentType:'text/javascript',body:"throw Error('Stale unversioned lighting module loaded')"}));
 const url=process.argv[2]||'http://127.0.0.1:8766/';
 for(let visit=0;visit<2;visit++){
  if(visit)await page.reload();else await page.goto(url);
  const result=await page.evaluate(async()=>{
   const {gateway}=await import('./src/game.js');await gateway.ready;
   const start=gateway.snapshot().elapsed;
   for(let i=0;i<80;i++){gateway.render(1);const s=gateway.snapshot();if(s.brightness!==1||s.ceilingIntensity!==28||s.doorwayLights.some(d=>d.on||d.changes))throw Error('A light changed during the initial quiet period')}
   let s=gateway.snapshot();gateway.render(Math.min(...s.doorwayLights.map(d=>d.nextAt))-s.elapsed+.001);
   const on=gateway.snapshot(),lit=on.doorwayLights.find(d=>d.on);
   gateway.render(.0001);const instant=gateway.snapshot().doorwayLights.find(d=>d.on);
   gateway.render(lit.nextAt-gateway.snapshot().elapsed+.001);const off=gateway.snapshot();
   return {elapsed:off.elapsed-start,on:lit.intensity,unchanged:instant.intensity===lit.intensity,off:off.doorwayLights.every(d=>d.intensity===0),ceiling:off.brightness,loaded:on.loaded};
  });
  assert(result.loaded&&result.on>0&&result.unchanged&&result.off);assert.equal(result.ceiling,1);
 }
 const modules=requests.filter(u=>/\/src\/(game|gateway|doorway-lights)\.js/.test(u));
 assert(modules.length>=3);assert(modules.every(u=>u.includes('?v=quiet-lights-20261129')));assert.deepEqual(errors,[]);
 await browser.close();console.log('PASS: fresh/reloaded versioned modules, 80 seconds of steady ceiling/quiet doors, immediate ON/OFF without fades');
})().catch(error=>{console.error(error);process.exit(1)});
