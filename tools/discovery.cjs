const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
  const p=await b.newPage({viewport});await p.goto('http://127.0.0.1:8766/#still-room');await p.evaluate(()=>localStorage.clear());await p.reload();
  const meshes=await p.evaluate(async()=>{let g=await (await import('/src/game.js')).furnitureReady;return {name:g.name,count:g.children.length,sourceCount:g.userData.sourceMeshCount}});
  if(meshes.name!=='Blender-crafted furniture'||meshes.sourceCount<20||meshes.count>5)throw Error('Blender furniture did not load or batch');
  async function angle(value){await p.locator('#angle').fill(String(value));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(800)}
  async function clickItem(i){let pt=await p.evaluate(async i=>{const {items,camera}=await import('/src/game.js'),{Vector3}=await import('/assets/three.module.js'),v=items[i].group.getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}},i);await p.mouse.click(pt.x,pt.y)}
  await angle(0);
  for(let i of [1,2]){await clickItem(i);if(await p.locator('#objects li').nth(i).evaluate(el=>el.classList.contains('found')))throw Error('Object '+i+' was not occluded at center '+viewport.width)}
  await clickItem(0);if(!await p.locator('#objects li').nth(0).evaluate(el=>el.classList.contains('found')))throw Error('Key unreachable');
  if(await p.evaluate(async()=>(await import('/src/game.js')).unease.changed))throw Error('Portrait changed before looking away');
  await angle(-1);await angle(0);
  if(!await p.evaluate(async()=>(await import('/src/game.js')).unease.changed))throw Error('Look-away moment failed');
  await angle(-1);await clickItem(1);if(!await p.locator('#objects li').nth(1).evaluate(el=>el.classList.contains('found')))throw Error('Heart not revealed');
  await angle(1);await clickItem(2);if(!await p.locator('#objects li').nth(2).evaluate(el=>el.classList.contains('found')))throw Error('Moth not revealed');
  await p.reload();await p.waitForTimeout(700);if(await p.locator('#objects li.found').count()!==3)throw Error('Progress did not persist');
  await p.close();
 }
 await b.close();console.log('PASS: Blender meshes loaded; heart/moth blocked at center and revealed by angle; look-away change; saved progress on desktop and portrait');
})().catch(e=>{console.error(e);process.exit(1)});
