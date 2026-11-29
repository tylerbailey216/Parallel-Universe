const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 for(const width of [1440,405]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.goto('http://127.0.0.1:8766/#still-room');
  const result=await page.evaluate(async()=>{
   const T=await import('/assets/three.module.js');
   const {createCrescent}=await import('/src/crescent.js');
   const {items,lullaby,renderer}=await import('/src/game.js');
   const moons=[items[4],lullaby.items[4]].map(item=>{
    const mesh=item.group.getObjectByName('Carved crescent moon');
    mesh.geometry.computeBoundingBox();
    return {type:mesh.geometry.type,size:mesh.geometry.boundingBox.getSize(new T.Vector3()).toArray()};
   });
   const scene=new T.Scene();scene.background=new T.Color('#17221d');
   scene.add(new T.HemisphereLight('#fff1cf','#17221d',3));
   const light=new T.DirectionalLight('#ffe0a1',4);light.position.set(-2,3,4);scene.add(light);
   for(const [i,angle] of [-.61,0,.61].entries()){
    const group=new T.Group();group.position.x=(i-1)*.5;group.rotation.y=angle;scene.add(group);
    createCrescent(group,new T.MeshStandardMaterial({color:'#b48b41',metalness:.75,roughness:.35}));
   }
   const camera=new T.PerspectiveCamera(37,innerWidth/innerHeight,.01,10);camera.position.z=innerWidth<500?4.8:1.8;
   const review=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});review.setSize(innerWidth,innerHeight);review.domElement.id='crescent-review';document.body.appendChild(review.domElement);window.crescentReview=()=>review.render(scene,camera);
   return moons;
  });
  for(const moon of result){assert.equal(moon.type,'ExtrudeGeometry');assert.ok(moon.size[0]>.2&&moon.size[0]<.3);assert.ok(moon.size[2]>.04&&moon.size[2]<.06)}
  await page.evaluate(()=>{document.querySelectorAll('body > :not(#crescent-review):not(script)').forEach(el=>el.style.display='none');window.crescentReview()});
  await page.locator('#crescent-review').screenshot({path:`.cache/crescent-${width}.png`});
  await page.close();
 }
 await browser.close();console.log('PASS: both collectible moons use solid beveled crescents; desktop/phone review images saved');
})().catch(error=>{console.error(error);process.exit(1)});
