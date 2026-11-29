const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 for(const viewport of [{width:1087,height:607},{width:1440,height:1000},{width:405,height:720}]){
  const p=await browser.newPage({viewport});
  await p.addInitScript(()=>localStorage.setItem('parallel-chambers-unlocked-v1',JSON.stringify(['still-room','glass-garden','last-lullaby'])));
  await p.goto('http://127.0.0.1:8766/#still-room');await p.waitForTimeout(900);
  const geometry=await p.evaluate(async()=>{
   const {frameView,MAX_PEEK_DEGREES}=await import('/src/camera-view.js');
   for(const aspect of [.5625,1.8])for(const zoom of [1,2.5])for(const panX of [-2,0,2]){
    const a=frameView({angle:-1,zoom,aspect,panX}),b=frameView({angle:1,zoom,aspect,panX});
    if(Math.abs(a.eye[0]+b.eye[0]-2*panX)>1e-9||a.eye[2]!==b.eye[2]||JSON.stringify(a.target)!==JSON.stringify(b.target)||a.eye[2]<2.1)throw Error('Unbalanced or intersecting orbit');
   }
   const {bookcase,puzzles}=await import('/src/game.js');let shadowHits=0;
   for(const puzzle of Object.values(puzzles))puzzle.room?.traverse(o=>{if(o.isMesh&&o.castShadow&&o.material.opacity===0)shadowHits++});
   const books=bookcase.userData.books;
   if(books.some((b,i)=>b.back<=bookcase.userData.backFront||Math.abs(b.base-Math.abs(Math.sin(b.lean))*b.width/2-bookcase.userData.shelfTops[Math.floor(i/7)])>1e-8))throw Error('Books intersect backing or float above shelves');
   return {count:books.length,shadowHits,degrees:MAX_PEEK_DEGREES};
  });assert.equal(geometry.count,28);assert.equal(geometry.shadowHits,0);assert.equal(geometry.degrees,35);
  if(viewport.width>=800){const gap=await p.evaluate(()=>document.querySelector('aside').getBoundingClientRect().left-document.querySelector('canvas').getBoundingClientRect().right);assert.ok(gap>=0,'Journal overlaps room');}
  for(const zoom of [1,2.4]){
   await p.locator('#zoom').fill(String(zoom));await p.locator('#zoom').dispatchEvent('input');const poses=[];
   for(const angle of [-1,0,1]){
    await p.locator('#angle').fill(String(angle));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(1200);
    poses.push(await p.evaluate(async()=>{const {camera}=await import('/src/game.js');return camera.position.toArray()}));
    await p.screenshot({path:`.cache/refined-${viewport.width}-${zoom}-${angle}.png`});
   }
   assert.ok(Math.abs(poses[0][0]+poses[2][0])<.03,'Actual eye positions do not mirror');assert.ok(Math.abs(poses[0][2]-poses[2][2])<.03,'Actual peek depth differs');
  }
  await p.close();console.log('PASS: mirrored camera, supported books and clear journal at',viewport.width);
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
