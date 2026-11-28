const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 for(const viewport of [{width:1440,height:1000},{width:405,height:720}]){
  const p=await b.newPage({viewport});let errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8766/#still-room');
  await p.evaluate(async()=>{await (await import('/src/game.js')).furnitureReady});
  const camera=()=>p.evaluate(async()=>{const {camera}=await import('/src/game.js');return {x:camera.position.x,y:camera.position.y,z:camera.position.z}});
  await p.locator('#angle').fill('1');await p.locator('#angle').dispatchEvent('input');await p.locator('#zoom').fill('2.5');await p.locator('#zoom').dispatchEvent('input');await p.waitForTimeout(900);
  const c=await p.locator('canvas').boundingBox(),x=c.x+c.width*.6,y=c.y+c.height*.5;
  async function drag(dx,dy){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:12});await p.mouse.up();await p.waitForTimeout(700)}
  const before=await camera();await drag(-80,45);const after=await camera();
  if(after.x-before.x<.3||after.y-before.y<.2)throw Error('Zoomed camera did not pan both axes at the viewing-angle limit');
  if(await p.locator('#angle').inputValue()!=='1')throw Error('Panning changed peek angle');
  await drag(130,-70);const reverse=await camera();if(reverse.x>=after.x||reverse.y>=after.y)throw Error('Pan did not reverse');
  await p.locator('#reset').click();await p.waitForTimeout(900);let reset=await camera();if(Math.abs(reset.x)>.02||Math.abs(reset.y-(viewport.width<800?2.1:2))>.02)throw Error('Reset did not clear pan');
  const result=await p.evaluate(async()=>{
   const {room}=await import('/src/game.js'),{Box3,Vector3,Raycaster}=await import('/assets/three.module.js');
   const backing=room.getObjectByName('Room backing'),wall=room.getObjectByName('Wallpaper back wall'),a=new Box3().setFromObject(backing),w=new Box3().setFromObject(wall);
   if(a.max.z>=w.min.z)throw Error('Backing intersects wallpaper slab');
   for(const x of [-3,-1,0,1,3])for(const y of [-1,1,3])for(const side of [-3,0,3]){
    const origin=new Vector3(side,2,8),target=new Vector3(x,y,w.max.z),ray=new Raycaster(origin,target.clone().sub(origin).normalize()),hits=ray.intersectObjects([backing,wall]);
    if(hits[0]?.object!==wall)throw Error('Backing leaks through wallpaper');
   }
   return {gap:w.min.z-a.max.z};
  });
  await p.locator('#zoom').fill('2');await p.locator('#zoom').dispatchEvent('input');await p.waitForTimeout(700);await p.screenshot({path:'.cache/fixed-wall-'+viewport.width+'.png'});
  if(errors.length)throw Error(errors.join('\n'));console.log(viewport.width+'px: pan/reverse/reset passed, wallpaper backing gap '+result.gap.toFixed(3));await p.close();
 }
 await b.close();console.log('PASS: zoomed pan at angle limit; non-overlapping wall surfaces and ray visibility across viewpoints');
})().catch(e=>{console.error(e);process.exit(1)});
