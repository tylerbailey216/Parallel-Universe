const assert=require('node:assert/strict');
(async()=>{
 const T=await import('../assets/three.module.js'),{createDoorwayLights}=await import('../src/doorway-lights.js');
 const values=[.1,.8,.4,.2,.7,.3];let i=0;
 const scene=new T.Scene(),lights=createDoorwayLights(scene,{random:()=>values[i++%values.length]});
 let s=lights.snapshot();assert(s[0].nextAt<s[1].nextAt);assert(s.every(d=>d.nextAt>=90));
 const first=s[0].nextAt+.01;lights.update(first,.5);s=lights.snapshot();
 assert(s[0].on&&!s[1].on,'Doorways must be able to change independently');assert(s[0].intensity>0&&s[1].intensity===0);const level=s[0].level;lights.update(first+.001,.001);assert.equal(lights.snapshot()[0].level,level,'Switch-on must have no fade');
 const off=s[0].nextAt+.01;lights.update(off,.5);assert.equal(lights.snapshot()[0].on,false);assert.equal(lights.snapshot()[0].intensity,0,'Switch-off must be immediate');lights.update(s[1].nextAt+.01,.01);assert(lights.snapshot().every(d=>!d.on),'A second doorway must not answer during the shared quiet period');
 lights.update(100,.5,{still:true,profile:'mobile'});assert(lights.snapshot().every(d=>!d.on&&d.intensity===0));
 lights.update(101,.5,{still:false,profile:'mobile'});assert(lights.snapshot().every(d=>!d.on&&d.nextAt>101),'Resuming effects must schedule fresh waits');
 const left=scene.getObjectByName('Left doorway light');assert.equal(left.position.x,-(4.3/2-.15));
 lights.reset(200);assert(lights.snapshot().every(d=>!d.on&&d.level===0&&d.nextAt>200));
 console.log('PASS: independent doorway schedules, on/off cycles, still/resume, portrait placement and entrance reset');
})().catch(e=>{console.error(e);process.exit(1)});
