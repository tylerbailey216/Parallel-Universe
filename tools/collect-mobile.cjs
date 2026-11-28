const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 const p=await b.newPage({viewport:{width:405,height:720},hasTouch:true,isMobile:true});
 await p.goto('http://127.0.0.1:8766/#still-room');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(700);
 for(let i=0;i<5;i++){
  let collected=false;
  for(let angle of [0,-1,1,-.5,.5]){
   await p.locator('#angle').fill(String(angle));await p.locator('#angle').dispatchEvent('input');await p.waitForTimeout(700);
   const point=await p.evaluate(async i=>{
    const {items,camera}=await import('/src/game.js');const {Vector3}=await import('/assets/three.module.js');
    const v=items[i].group.getWorldPosition(new Vector3()).project(camera),r=document.querySelector('canvas').getBoundingClientRect();
    return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2};
   },i);
   await p.touchscreen.tap(point.x,point.y);
   if(await p.locator('#objects li').nth(i).evaluate(e=>e.classList.contains('found'))){collected=true;break}
  }
  if(!collected)throw Error('Unreachable mobile object '+i);
 }
 await p.waitForTimeout(800);if(!await p.locator('#complete').isVisible())throw Error('Missing mobile completion');
 await p.locator('#again').tap();if(await p.locator('#count').textContent()!=='0 / 5 FOUND')throw Error('Mobile restart failed');
 await b.close();console.log('PASS: all five objects collectible with touch at 9:16, completion and restart');
})().catch(e=>{console.error(e);process.exit(1)});
