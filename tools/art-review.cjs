const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});
for(const viewport of [{width:405,height:720},{width:1440,height:1000}]){
 const p=await b.newPage({viewport});await p.addInitScript(()=>localStorage.setItem('parallel-chambers-unlocked-v1',JSON.stringify(['still-room','glass-garden','last-lullaby'])));const errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const route of ['gallery','still-room','glass-garden','last-lullaby']){
  await p.goto('http://127.0.0.1:8766/#'+route);await p.waitForTimeout(1400);
  await p.screenshot({path:`.cache/art-${route}-${viewport.width}.png`});
  if(route!=='gallery'){
   const details=await p.evaluate(async()=>{const groups=await(await import('/src/game.js')).propDetailsReady;return groups.map(g=>({parts:g.userData.sourceMeshCount,batches:g.children.length}))});if(details.length!==3||details.some(g=>g.parts<10||g.batches>4))throw Error('Crafted detail kit missing or unbatched');
   const stats=await p.evaluate(async()=>{const {room,renderer}=await import('/src/game.js');const frames=[];room.traverse(o=>{if(o.name.startsWith('Carved frame'))frames.push(o.name)});return {frames,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}});
   console.log(viewport.width,route,JSON.stringify(stats));if(stats.frames.length!==1)throw Error('Missing carved frame');if(stats.calls>220)throw Error('Room draw-call budget exceeded: '+stats.calls);
  }
 }
 if(errors.length)throw Error(errors.join('\n'));await p.close();
}await b.close();console.log('PASS: art scenes rendered on desktop and portrait without script errors');})().catch(e=>{console.error(e);process.exit(1)});
