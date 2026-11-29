import * as T from '../assets/three.module.js';

// Independent doorway waits, with shared quiet spacing to prevent clusters.
// Neither side follows ceiling flicker, sound cues or a repeating timeline.
export function createDoorwayLights(scene,{random=Math.random}={}){
 const range=(low,high)=>low+random()*(high-low);
 const doors=[-1,1].map(side=>{
  const material=new T.MeshStandardMaterial({color:'#131612',emissive:side<0?'#d1bd91':'#acbfc2',emissiveIntensity:0,roughness:1});
  const panel=new T.Mesh(new T.BoxGeometry(.012,2.30,1.08),material);panel.name=side<0?'Left doorway light':'Right doorway light';scene.add(panel);
  const light=new T.PointLight(side<0?'#ddd0ad':'#c0ced0',0,3.2,2);scene.add(light);
  return {side,panel,light,on:false,nextAt:range(90,210),level:0,strength:0,changes:0};
 });
 let paused=false,quietUntil=0;
 function reset(time=0){for(const door of doors){door.on=false;door.level=0;door.nextAt=time+range(90,210);door.light.intensity=0;door.panel.material.emissiveIntensity=0}paused=false;quietUntil=time}
 function update(time,dt,{still=false,profile='desktop'}={}){
  const w=profile==='mobile'?4.3:8.4,h=profile==='mobile'?7.2:5.2;
  for(const door of doors){
   door.panel.position.set(door.side*(w/2-.15),-h/2+1.2,-1);
   door.light.position.set(door.side*(w/2-.48),-h/2+1.15,-.95);
   if(still){door.on=false;door.level=0;door.light.intensity=0;door.panel.material.emissiveIntensity=0;continue}
   if(paused){door.nextAt=time+range(90,210);quietUntil=time}
   if(time>=door.nextAt&&(door.on||(time>=quietUntil&&!doors.some(d=>d.on)))){
    door.on=!door.on;door.changes++;
    if(door.on)door.strength=range(.55,1);
    // A single abrupt glimpse, followed by a long shared silence.
    // The other doorway cannot answer immediately and form a sequence.
    door.nextAt=time+(door.on?range(.35,1.2):range(120,300));
    if(door.on)quietUntil=door.nextAt+range(90,240);
   }
   door.level=door.on?door.strength:0;
   door.light.intensity=door.level*9;
   door.panel.material.emissiveIntensity=door.level*.65;
  }
  paused=still;
 }
 return {reset,update,snapshot(){return doors.map(d=>({side:d.side<0?'left':'right',on:d.on,nextAt:d.nextAt,level:d.level,intensity:d.light.intensity,changes:d.changes}))}};
}
