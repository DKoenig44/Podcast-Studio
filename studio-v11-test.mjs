import {chromium} from 'playwright';
import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const page=await browser.newPage({viewport:{width:1440,height:960}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
try{
 await page.goto('http://127.0.0.1:8765/studio-1.1-rc.html');
 await page.waitForFunction(()=>typeof textureReady!=='undefined'&&textureReady&&prepared,{},{timeout:20000});
 await page.locator('#blinkEnabled').uncheck();await page.locator('#headAudioEnabled').uncheck();
 const result=await page.evaluate(()=>{
  const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const f=cv(1536,864),fg=f.getContext('2d',{willReadFrequently:true});fg.drawImage(image,0,0);const orig=fg.getImageData(0,0,1536,864).data;
  const keys=['PP','aa','E','O','U','FF','SS','CH','L','KG','relaxed'];
  const contacts=[],atlas={schema:1,actors:[]};let outside=0,neutralDiff=0,maxMs=0,sumMs=0,n=0,maxDrift=0,counts=[],opening=[];
  function gap(g){const ax=window.PodcastTextureFace.axis(g),p=g.inner.map(ax.local);let d=0;for(let j=1;j<10;j++)d=Math.max(d,p[20-j][1]-p[j][1]);return d}
  function diff(){const d=fg.getImageData(0,0,1536,864).data,alpha=out.getImageData(0,0,1536,864).data;let changed=0;for(let j=0;j<d.length;j+=4)if(d[j]!==orig[j]||d[j+1]!==orig[j+1]||d[j+2]!==orig[j+2]||d[j+3]!==orig[j+3]){changed++;if(alpha[j+3]===0)outside++}return changed}
  textureFace.reset();out.clearRect(0,0,1536,864);textureFace.draw(out,0);textureFace.draw(out,1);fg.drawImage(image,0,0);fg.drawImage(canvas,0,0);neutralDiff=diff();
  for(let i=0;i<2;i++){
   const a=textureFace.actors[i],contact=cv(800,keys.length*155),cg=contact.getContext('2d');cg.fillStyle='#141820';cg.fillRect(0,0,contact.width,contact.height);cg.font='13px sans-serif';const levels={},images={};
   let count=0;const anchor=window.PodcastTextureFace.axis(a.base).mid,reference=gap(a.poses.aa.geo),measure=[];
   for(let j=0;j<keys.length;j++){
    const k=keys[j];levels[k]=[];images[k]=[];
    for(let q=1;q<=4;q++){
     const intensity=q/4*textureFace.intensities[i],geo=window.PodcastTextureFace.stageGeo(a,k,intensity),ax=window.PodcastTextureFace.axis(geo);
     maxDrift=Math.max(maxDrift,Math.hypot(ax.mid[0]-anchor[0],ax.mid[1]-anchor[1])/2);
     const t=performance.now(),layer=textureFace.renderGrade(i,k,intensity),ms=performance.now()-t;maxMs=Math.max(maxMs,ms);sumMs+=ms;n++;
     out.clearRect(0,0,1536,864);out.drawImage(layer,a.crop.x+a.box.x/2,a.crop.y+a.box.y/2,a.box.w/2,a.box.h/2);fg.drawImage(image,0,0);fg.drawImage(canvas,0,0);diff();
     const x=(q-1)*200,y=j*155,sw=a.box.w/2+16,sh=a.box.h/2+18,dw=130*sw/sh;cg.drawImage(f,a.crop.x+a.box.x/2-8,a.crop.y+a.box.y/2-9,sw,sh,x+(200-dw)/2,y+2,dw,130);cg.fillStyle='#fff';cg.fillText(k+' '+q,x+8,y+148);
     levels[k].push({intensity,geo});images[k].push(layer.toDataURL('image/webp',.90));count++;
     if(k==='aa')measure.push({level:q,gap:gap(geo)/2,oldGap:reference/2,ratio:gap(geo)/reference})
    }
   }
   counts.push(count);opening.push(measure);contacts.push(contact.toDataURL('image/jpeg',.80));atlas.actors.push({levels,images,base:a.base,box:a.box,crop:a.crop});
  }
  // Continuity stress test: deliberately exchange the ranking of three phonemes.
  textureFace.reset();const legacy=new window.PodcastTextureFace.Renderer(window.PODCAST_VISEME_ATLAS);legacy.actors=textureFace.actors.map(a=>({...a,weights:{neutral:1}}));const traces=[],transition=cv(1200,440),tg=transition.getContext('2d');tg.fillStyle='#141820';tg.fillRect(0,0,1200,440);tg.font='13px sans-serif';
  let jumps=[0,0],drift=[0,0],oldDrift=[0,0],oldJumps=[0,0],last=[null,null],oldLast=[null,null];
  for(let j=0;j<180;j++){
   const phase=j/180*6*Math.PI,w={viseme_aa:.33+.18*Math.sin(phase),viseme_E:.33+.18*Math.sin(phase+2.1),viseme_O:.33+.18*Math.sin(phase+4.2)};
   for(let i=0;i<2;i++){
    const a=textureFace.actors[i],model=w,p={name:'Sprachtest',j:.52,r:.4,w:.4,p:0,d:.2};
    textureFace.target(i,p,true,model,1,16.67);const g=a.current,ax=window.PodcastTextureFace.axis(g),base=window.PodcastTextureFace.axis(a.base).mid;
    if(last[i])jumps[i]=Math.max(jumps[i],window.PodcastTextureFace.shapeDistance(last[i],g)/2);last[i]=g;drift[i]=Math.max(drift[i],Math.hypot(ax.mid[0]-base[0],ax.mid[1]-base[1])/2);
    legacy.target(i,p,true,w,1,16.67);const [kx,ky,t]=legacy.posePair(legacy.actors[i]),old=window.PodcastTextureFace.geometry(a.poses[kx].geo,a.poses[ky].geo,t);
    const oa=window.PodcastTextureFace.axis(old);oldDrift[i]=Math.max(oldDrift[i],Math.hypot(oa.mid[0]-base[0],oa.mid[1]-base[1])/2);if(oldLast[i])oldJumps[i]=Math.max(oldJumps[i],window.PodcastTextureFace.shapeDistance(oldLast[i],old)/2);oldLast[i]=old;
    if(j%15===0){out.clearRect(0,0,1536,864);textureFace.draw(out,i);fg.drawImage(image,0,0);fg.drawImage(canvas,0,0);const x=j/15*100,y=i*220,sw=a.box.w/2+16,sh=a.box.h/2+24,dh=98*sh/sw;tg.drawImage(f,a.crop.x+a.box.x/2-8,a.crop.y+a.box.y/2-12,sw,sh,x+1,y+35,98,dh);tg.fillStyle='#fff';tg.fillText(String(j),x+4,y+211)}
   }
  }
  const elapsedStart=performance.now();for(let j=0;j<120;j++){out.clearRect(0,0,1536,864);for(let i=0;i<2;i++){textureFace.target(i,{name:'test',j:.5,r:Math.sin(j/9)*.3+.5,w:.4,p:0,d:.2},true,null,1,16.67);textureFace.draw(out,i)}}const dualMs=(performance.now()-elapsedStart)/120;
  textureFace.reset();out.clearRect(0,0,1536,864);return {counts,opening,neutralDiff,outside,maxDrift,maxMs,meanMs:sumMs/n,dualMs,jumps,drift,oldDrift,oldJumps,contacts,transitions:transition.toDataURL('image/jpeg',.80),atlas,extra:textureFace.actors.map(a=>Object.keys(a.extra).length)};
 });
 assert.deepEqual(result.counts,[44,44]);assert.deepEqual(result.extra,[12,12]);assert.equal(result.neutralDiff,0);assert.equal(result.outside,0);assert.ok(result.maxDrift<1e-6);assert.ok(result.drift.every(x=>x<.02));assert.ok(result.jumps.every(x=>x<=1.1));assert.ok(result.opening[0][3].ratio<=.80&&result.opening[1][3].ratio<=.60);
 const stats={...result,contacts:undefined,transitions:undefined,atlas:undefined};console.log('NATURAL_STATS '+JSON.stringify(stats));
 for(let i=0;i<2;i++){const data=result.contacts[i].split(',')[1];await fs.writeFile('v11-poses-'+i+'.jpg',Buffer.from(data,'base64'));console.log('V11_POSES_'+i+' '+data)}
 const tr=result.transitions.split(',')[1];await fs.writeFile('v11-transitions.jpg',Buffer.from(tr,'base64'));console.log('V11_TRANSITIONS '+tr);
 await fs.writeFile('v11-stages.json',JSON.stringify(result.atlas));const payload=Buffer.from(JSON.stringify(result.atlas)).toString('base64');for(let i=0;i<payload.length;i+=16000)console.log('V11_STAGE_CHUNK '+String(i/16000)+' '+payload.slice(i,i+16000));
 await page.locator('#testLeft').click();await page.waitForTimeout(500);let a=await page.evaluate(()=>textureFace.actors.map(x=>x.active));assert.ok(a[0]>.1&&a[1]<.01);
 await page.waitForTimeout(3300);await page.locator('#testRight').click();await page.waitForTimeout(500);a=await page.evaluate(()=>textureFace.actors.map(x=>x.active));assert.ok(a[1]>.1&&a[0]<.01);
 await page.locator('#testBoth').click();await page.waitForTimeout(500);a=await page.evaluate(()=>textureFace.actors.map(x=>x.active));assert.ok(a.every(x=>x>.1));
 await page.selectOption('#faceMode','rc');assert.equal(await page.evaluate(()=>textureFace.oldMode),true);await page.selectOption('#faceMode','texture');
 await page.locator('#rightGain').fill('0.35');assert.equal(await page.evaluate(()=>textureFace.intensities[1]),.35);await page.locator('#rightGain').fill('0.55');await page.selectOption('#naturalProfile','dezent');assert.equal(await page.evaluate(()=>textureFace.profile),'dezent');await page.selectOption('#naturalProfile','natuerlich');
 await page.screenshot({path:'v11-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150);const mobile=await page.evaluate(()=>({preview:document.querySelector('main').getBoundingClientRect().top,panel:$('panel').getBoundingClientRect().top,width:document.documentElement.scrollWidth}));assert.ok(mobile.preview<mobile.panel&&mobile.width<=390);await page.screenshot({path:'v11-mobile.png',fullPage:true});
 await page.setViewportSize({width:1440,height:960});await page.locator('#headAudioEnabled').check();
 const speech=await page.evaluate(async()=>{
  await stop();ctx=new AudioContext();await ctx.resume();actualMode='dual';const ac=ctx,media=['speech-left.wav','speech-right.wav'].map(f=>new Audio(f));media.forEach(m=>{m.loop=true;m.volume=1});const nodes=media.map(m=>ac.createMediaElementSource(m));analysers=nodes.map(n=>an(n));
  const mute=ac.createGain();mute.gain.value=0;for(const n of nodes)n.connect(mute);mute.connect(ac.destination);timer=setInterval(processAudio,40);
  await textureAudio.connect(ac,analysers);const report={adapter:textureAudio.status,initialized:textureAudio.nodes.length,independent:textureAudio.nodes.length===2&&textureAudio.nodes[0].node!==textureAudio.nodes[1].node,modelKeys:[new Set(),new Set()]};
  async function sample(){let active=[0,0];for(let i=0;i<28;i++){await new Promise(r=>setTimeout(r,85));for(let j=0;j<2;j++){if(renderData[j]?.allow)active[j]++;for(const [k,w] of Object.entries(textureAudio.weights[j]||{}))if(w>.06)report.modelKeys[j].add(k)}}return active}
  await media[0].play();const left=await sample();media[0].pause();await new Promise(r=>setTimeout(r,500));await media[1].play();const right=await sample();swapped=true;await new Promise(r=>setTimeout(r,350));report.swapped=renderData[0]?.level>renderData[1]?.level;swapped=false;
  await media[0].play();let dual=0;for(let i=0;i<22;i++){await new Promise(r=>setTimeout(r,85));if(renderData.every(v=>v.allow))dual++}
  media.forEach(m=>m.pause());await stop();return {...report,left,right,dual,modelKeys:report.modelKeys.map(s=>[...s])}
 });
 console.log('V11_GERMAN '+JSON.stringify(speech));assert.ok(speech.left[0]>speech.left[1]&&speech.right[1]>speech.right[0]&&speech.dual>0&&speech.swapped);
 console.log('V11_ERRORS '+JSON.stringify(errors));assert.equal(errors.length,0);console.log('V11_TESTS_COMPLETE');
}finally{await browser.close()}