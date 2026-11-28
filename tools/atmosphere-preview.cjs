const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true}),p=await b.newPage({viewport:{width:405,height:720}});
for(const room of ['glass-garden','last-lullaby']){await p.goto('http://127.0.0.1:8766/#'+room);await p.waitForTimeout(900);await p.locator('#zoom').fill('1.7');await p.locator('#zoom').dispatchEvent('input');await p.waitForTimeout(700);await p.screenshot({path:'.cache/atmosphere-'+room+'.png'})}
await p.locator('#audio-settings').click();await p.screenshot({path:'.cache/audio-settings.png'});await b.close();console.log('Captured room mechanisms and sound settings');})().catch(e=>{console.error(e);process.exit(1)});
