import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const page=await browser.newPage({viewport:{width:1440,height:960}});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
try{
 await page.goto('http://127.0.0.1:8765/studio-1.0-rc.html');
 await page.waitForFunction(()=>typeof textureReady!=='undefined'&&textureReady&&prepared,{},{timeout:20000});
 await page.locator('#blinkEnabled').uncheck();
 await page.locator('#headAudioEnabled').uncheck();
 const visual=await page.evaluate(()=>{
  const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const full=cv(1536,864),fg=full.getContext('2d',{willReadFrequently:true});fg.drawImage(image,0,0);const orig=fg.getImageData(0,0,1536,864).data;
  const keys=['neutral','PP','aa','E','O','U','FF','SS','CH','L','KG','relaxed'];
  const contact=cv(1200,820),g=contact.getContext('2d');g.fillStyle='#141820';g.fillRect(0,0,1200,820);g.font='14px sans-serif';let outside=0,neutralDiff=0,activePixels=[0,0],maxFrameMs=0,frames=0;
  const transitions=cv(1200,600),tg=transitions.getContext('2d');tg.fillStyle='#141820';tg.fillRect(0,0,1200,600);tg.font='13px sans-serif';
  function paint(i,weights){const a=textureFace.actors[i];a.weights=weights;out.clearRect(0,0,1536,864);const t=performance.now();textureFace.draw(out,i);maxFrameMs=Math.max(maxFrameMs,performance.now()-t);frames++;fg.drawImage(image,0,0);fg.drawImage(canvas,0,0);return {a,fg}}
  for(let i=0;i<2;i++){
   for(let j=0;j<keys.length;j++){
    const k=keys[j],{a}=paint(i,{[k]:1});const data=fg.getImageData(0,0,1536,864).data,alpha=out.getImageData(0,0,1536,864).data;
    let changed=0;for(let p=0;p<data.length;p+=4)if(data[p]!==orig[p]||data[p+1]!==orig[p+1]||data[p+2]!==orig[p+2]||data[p+3]!==orig[p+3]){changed++;if(alpha[p+3]===0)outside++}
    if(k==='neutral')neutralDiff+=changed;else activePixels[i]+=changed;
    const x=(j%6)*200,y=(i*2+Math.floor(j/6))*205;const sx=a.crop.x+a.box.x/2-18,sy=a.crop.y+a.box.y/2-20;
    g.drawImage(full,sx,sy,a.box.w/2+36,a.box.h/2+40,x+2,y+2,196,182);g.fillStyle='#fff';g.fillText((i?'R ':'L ')+k,x+9,y+198);
   }
   const pairs=[['neutral','aa'],['PP','aa'],['aa','E'],['E','O'],['O','U'],['O','PP']];
   for(let j=0;j<pairs.length;j++)for(let q=0;q<5;q++){
    const [x,y]=pairs[j],t=q/4,{a}=paint(i,{[x]:1-t,[y]:t});
    const px=(j%3)*400+q*80,py=(i*2+Math.floor(j/3))*150;
    tg.drawImage(full,a.crop.x+a.box.x/2-4,a.crop.y+a.box.y/2-8,a.box.w/2+8,a.box.h/2+16,px+1,py+4,78,112);tg.fillStyle='#fff';if(q===0)tg.fillText(x+' → '+y,px+3,py+135);
   }
  }
  textureFace.reset();out.clearRect(0,0,1536,864);
  const started=performance.now();for(let i=0;i<2;i++)for(let n=0;n<60;n++){const a=textureFace.actors[i];a.weights={aa:1-n%24/24,E:n%24/24};textureFace.draw(out,i)}const elapsed=performance.now()-started;
  textureFace.reset();out.clearRect(0,0,1536,864);
  return {neutralDiff,outside,activePixels,maxFrameMs,frames,cachedAndUncachedDrawMs:elapsed/120,counts:textureFace.actors.map(a=>Object.keys(a.poses).length),contact:contact.toDataURL('image/jpeg',.77),transitions:transitions.toDataURL('image/jpeg',.79)}
 });
 assert.deepEqual(visual.counts,[12,12]);assert.equal(visual.neutralDiff,0);assert.equal(visual.outside,0);assert.ok(visual.activePixels.every(x=>x>1000));
 console.log('VISUAL_STATS '+JSON.stringify({...visual,contact:undefined,transitions:undefined}));
 for(const k of ['contact','transitions']){await fs.writeFile(k+'.jpg',Buffer.from(visual[k].split(',')[1],'base64'));console.log(k.toUpperCase()+'_BASE64 '+visual[k].split(',')[1])}
 await page.locator('#testLeft').click();await page.waitForTimeout(380);
 const left=await page.evaluate(()=>textureFace.actors.map(a=>a.weights.neutral||0));assert.ok(left[0]<.95&&left[1]>.99,'independent left demo');
 await page.waitForTimeout(3300);await page.locator('#testRight').click();await page.waitForTimeout(380);
 const right=await page.evaluate(()=>textureFace.actors.map(a=>a.weights.neutral||0));assert.ok(right[0]>.99&&right[1]<.95,'independent right demo');
 await page.locator('#testBoth').click();await page.waitForTimeout(380);const both=await page.evaluate(()=>textureFace.actors.map(a=>a.weights.neutral||0));assert.ok(both.every(x=>x<.95),'dual demo');
 await page.screenshot({path:'studio-desktop.png',fullPage:true});
 await page.selectOption('#faceMode','legacy');await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>textureMode),'legacy');await page.selectOption('#faceMode','texture');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(100);const mobile=await page.evaluate(()=>({preview:document.querySelector('main').getBoundingClientRect().top,panel:$('panel').getBoundingClientRect().top,width:document.documentElement.scrollWidth}));assert.ok(mobile.preview<mobile.panel&&mobile.width<=390);await page.screenshot({path:'studio-mobile.png',fullPage:true});
 // Real audio from two independently synthesized German speech files, not hardware microphones.
 await page.setViewportSize({width:1440,height:960});
 await page.locator('#headAudioEnabled').check();
 const speech=await page.evaluate(async()=>{
  await stop();ctx=new AudioContext();await ctx.resume();actualMode='dual';const ac=ctx,files=['speech-left.wav','speech-right.wav'],media=files.map(f=>new Audio(f));media.forEach(m=>{m.loop=true;m.volume=1});const nodes=media.map(m=>ac.createMediaElementSource(m));analysers=nodes.map(n=>an(n));
  const mute=ac.createGain();mute.gain.value=0;for(const n of nodes)n.connect(mute);mute.connect(ac.destination);timer=setInterval(processAudio,40);
  await textureAudio.connect(ac,analysers);const report={adapter:textureAudio.status,initialized:textureAudio.nodes.length,independent:textureAudio.nodes.length===2&&textureAudio.nodes[0].node!==textureAudio.nodes[1].node,modelKeys:[new Set(),new Set()],active:[0,0],maxLevel:[0,0],swapped:false};
  await media[0].play();for(let i=0;i<28;i++){await new Promise(r=>setTimeout(r,85));for(let j=0;j<2;j++){const v=renderData[j];if(v?.allow)report.active[j]++;report.maxLevel[j]=Math.max(report.maxLevel[j],v?.level||0);for(const [k,w] of Object.entries(textureAudio.weights[j]||{}))if(w>.06)report.modelKeys[j].add(k)}}
  const left=report.active.slice();media[0].pause();await new Promise(r=>setTimeout(r,300));await media[1].play();report.active=[0,0];for(let i=0;i<28;i++){await new Promise(r=>setTimeout(r,85));for(let j=0;j<2;j++){const v=renderData[j];if(v?.allow)report.active[j]++;for(const [k,w] of Object.entries(textureAudio.weights[j]||{}))if(w>.06)report.modelKeys[j].add(k)}}
  const right=report.active.slice();swapped=true;await new Promise(r=>setTimeout(r,350));report.swapped=renderData[0]?.level>renderData[1]?.level;swapped=false;
  await media[0].play();let dual=0;for(let i=0;i<22;i++){await new Promise(r=>setTimeout(r,85));if(renderData.every(v=>v.allow))dual++}
  media.forEach(m=>m.pause());await stop();return {...report,left,right,dual,modelKeys:report.modelKeys.map(s=>[...s])}
 });
 console.log('GERMAN_SPEECH '+JSON.stringify(speech));assert.ok(speech.left[0]>speech.left[1]&&speech.right[1]>speech.right[0],'German file signals independent');assert.ok(speech.dual>0,'overlap detected');
 console.log('BROWSER_ERRORS '+JSON.stringify(errors));assert.equal(errors.length,0);
 console.log('STUDIO_TESTS_COMPLETE');
}finally{await browser.close()}