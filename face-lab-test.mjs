import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const page=await browser.newPage({viewport:{width:1440,height:1100}});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
try{
 await page.goto('http://127.0.0.1:8765/face-lab.html');
 await page.waitForFunction(()=>typeof ready!=='undefined'&&ready,{},{timeout:20000});
 assert.match(await page.title(),/Face Lab/);
 const neutral=await page.evaluate(()=>{
  const g=document.getElementById('studio').getContext('2d'),ref=document.createElement('canvas');ref.width=1536;ref.height=864;
  const r=ref.getContext('2d');r.drawImage(image,0,0,1536,864);const a=g.getImageData(0,0,1536,864).data,b=r.getImageData(0,0,1536,864).data;let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])changed++;
  return {changed,dimensions:[image.naturalWidth,image.naturalHeight],faces:actors.map(a=>a.base.outer.length)};
 });
 assert.equal(neutral.changed,0,'neutral image differs');
 assert.deepEqual(neutral.dimensions,[1536,864]);
 assert.deepEqual(neutral.faces,[20,20]);
 await page.screenshot({path:'face-lab-neutral.png',fullPage:true});
 await page.selectOption('#actor','1');assert.equal(await page.inputValue('#actor'),'1');
 await page.selectOption('#pose','aa');await page.locator('#play').click();assert.match(await page.locator('#status').innerText(),/keine fotorealistischen/);
 await page.locator('#reset').click();assert.equal(await page.inputValue('#pose'),'neutral');
 // Synthetic same-source reference for exercising the morph renderer, NOT visual proof of lip-sync.
 const morph=await page.evaluate(()=>{
  const a=actors[0],base=a.base,c=cvs();ctx(c).drawImage(a.source,0,0);
  const target={outer:base.outer.map((p,i)=>[p[0],p[1]+(i===0||i===10?0:i<10?-2:4)]),inner:base.inner.map((p,i)=>[p[0],p[1]+(i===0||i===10?0:i<10?-2:4)])};
  a.poses.set('aa',{canvas:c,geo:target,fit:0});a.pick='aa';a.amount=.75;render();
  const layer=ctx(a.output).getImageData(0,0,S,S).data,full=document.getElementById('studio').getContext('2d').getImageData(0,0,1536,864).data;
  const ref=document.createElement('canvas');ref.width=1536;ref.height=864;const rr=ref.getContext('2d');rr.drawImage(image,0,0);const orig=rr.getImageData(0,0,1536,864).data;const alphaCanvas=document.createElement('canvas');alphaCanvas.width=alphaCanvas.height=220;const ag=alphaCanvas.getContext('2d');ag.drawImage(a.output,0,0,220,220);const alpha=ag.getImageData(0,0,220,220).data;let inside=0,outside=0,outsideMask=0;
  for(let i=3;i<layer.length;i+=4)if(layer[i])inside++;
  for(let y=0;y<864;y++)for(let x=0;x<1536;x++){const inCrop=x>=a.crop.x&&x<a.crop.x+220&&y>=a.crop.y&&y<a.crop.y+220;const i=(y*1536+x)*4;const changed=full[i]!==orig[i]||full[i+1]!==orig[i+1]||full[i+2]!==orig[i+2]||full[i+3]!==orig[i+3];if(!inCrop&&changed)outside++;if(changed&&(!inCrop||alpha[((y-a.crop.y)*220+x-a.crop.x)*4+3]===0))outsideMask++}
  a.poses.clear();a.pick='neutral';a.amount=0;render();return {inside,outside,outsideMask,mesh:a.base.outer.length};
 });
 assert.ok(morph.inside>0,'empty mesh overlay');assert.equal(morph.outside,0,'outside crop changed');assert.equal(morph.outsideMask,0,'outside alpha mask changed');
 // Optional detector check: network access and WASM support vary by runner.
 await page.locator('#detect').click();
 await page.waitForFunction(()=>document.getElementById('detect').disabled===false,{},{timeout:150000});
 const detection=await page.locator('#status').innerText();
 const measured=await page.evaluate(()=>actors.map(a=>({method:a.base.method,points:a.base.mesh?.length||0,outer:a.base.outer,inner:a.base.inner,eyes:a.base.eyes,anchors:a.base.anchors,matrix:a.base.matrix||null})));
 await fs.writeFile('face-landmarks-result.json',JSON.stringify({detection,measured},null,2));
 await page.screenshot({path:'face-lab-landmarks.png',fullPage:true});
 console.log('NEUTRAL',JSON.stringify(neutral),'MORPH',JSON.stringify(morph));
 console.log('DETECTION',detection);
 console.log('MEASURED',JSON.stringify(measured));
 const adapterResult=await page.evaluate(async()=>{let ac,a,b,x,y;try{ac=new AudioContext();await ac.resume();x=ac.createOscillator();y=ac.createOscillator();a=await connectVisemeAdapter(ac,x,()=>{});b=await connectVisemeAdapter(ac,y,()=>{});return {initialized:true,independent:a.node!==b.node,method:'two synthetic sources; no speech accuracy test'}}catch(e){return {initialized:false,error:e.message}}finally{a?.disconnect();b?.disconnect();await ac?.close().catch(()=>{})}});
 console.log('HEAD_AUDIO_ADAPTER',JSON.stringify(adapterResult));
 console.log('Browser errors:',JSON.stringify(errors));
 assert.equal(errors.length,0,'unexpected browser errors');
 // Small actual screenshot of both landmark closeups, printed as base64 for inspection without private data.
 for(const [id,side] of [['0','LEFT'],['1','RIGHT']]){await page.selectOption('#actor',id);const panel=await page.locator('#before').screenshot({type:'jpeg',quality:65});console.log('FACE_LAB_'+side+'_BASE64 '+panel.toString('base64'));}
}finally{await browser.close()}
