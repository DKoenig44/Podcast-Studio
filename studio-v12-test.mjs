import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const b=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1440,height:960}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
try{
await p.goto('http://127.0.0.1:8765/studio-1.2-rc.html');await p.waitForFunction(()=>textureReady&&prepared,{},{timeout:20000});await p.locator('#blinkEnabled').uncheck();await p.locator('#headAudioEnabled').uncheck();
const v=await p.evaluate(()=>{
 const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const sheet=cv(1000,720),sg=sheet.getContext('2d');sg.fillStyle='#141820';sg.fillRect(0,0,1000,720);sg.font='14px sans-serif';sg.fillStyle='#fff';
 const stats=[],keys=['aa','E','SS','FF','O','PP'];let neutral=0;
 for(let i=0;i<2;i++){
  const a=textureFace.actors[i];const level=textureFace.intensities[i];let pixelDiff=[],brightDiff=[];
  for(let j=0;j<keys.length;j++){
   const k=keys[j],off=textureFace.renderGrade(i,k,level,0),on=textureFace.renderGrade(i,k,level),x=off.getContext('2d').getImageData(0,0,off.width,off.height).data,y=on.getContext('2d').getImageData(0,0,on.width,on.height).data;
   let changed=0,brighter=0;for(let z=0;z<x.length;z+=4){if(x[z]!==y[z]||x[z+1]!==y[z+1]||x[z+2]!==y[z+2])changed++;if(y[z]+y[z+1]+y[z+2]>x[z]+x[z+1]+x[z+2]+45)brighter++}
   pixelDiff.push(changed);brightDiff.push(brighter);
   const full=cv(a.box.w,a.box.h),g=full.getContext('2d');g.drawImage(a.poses.neutral.img,0,0);g.drawImage(on,0,0);
   const w=148,h=w*full.height/full.width;sg.drawImage(full,j*165+8,i*360+40,w,h);sg.fillText((i?'R ':'L ')+k,j*165+8,i*360+24);g.clearRect(0,0,full.width,full.height);g.drawImage(a.poses.neutral.img,0,0);g.drawImage(off,0,0);sg.drawImage(full,j*165+8,i*360+200,w,h);sg.fillText('Zähne aus',j*165+8,i*360+190);
  }
  textureFace.reset();const c=textureFace.renderGrade(i,'neutral',0);const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let q=3;q<bytes.length;q+=4)if(bytes[q])neutral++;
  stats.push({pixelDiff,brightDiff});
 }
 const traces=[];for(const old of [true,false]){
  textureFace.naturalMode=old;textureFace.intensities=old?[.75,.55]:[.65,.45];textureFace.reset();const motion=[0,0],max=[0,0],exp=[0,0],drift=[0,0],last=[null,null];
  for(let j=0;j<240;j++){const phase=j/240*10*Math.PI,w={viseme_E:.34+.22*Math.sin(phase),viseme_aa:.33+.22*Math.sin(phase+2.1),viseme_SS:.33+.22*Math.sin(phase+4.2)};for(let i=0;i<2;i++){
   const a=textureFace.actors[i];textureFace.target(i,{name:'test',j:.52,r:.4,w:.4,p:0,d:.3},true,w,1,16.67);const geo=a.current,ax=window.PodcastTextureFace.axis(geo),base=window.PodcastTextureFace.axis(a.base).mid;
   drift[i]=Math.max(drift[i],Math.hypot(ax.mid[0]-base[0],ax.mid[1]-base[1])/2);if(last[i]){const d=window.PodcastTextureFace.shapeDistance(last[i],geo)/2;motion[i]+=d;max[i]=Math.max(max[i],d)}last[i]=geo;exp[i]=Math.max(exp[i],a.exposure||0);
  }}traces.push({old,motion,max,exp,drift});
 }
 textureFace.naturalMode=false;textureFace.reset();return {stats,traces,neutral,sheet:sheet.toDataURL('image/jpeg',.84)};
});
console.log('BALANCED_STATS '+JSON.stringify({...v,sheet:undefined}));await fs.writeFile('v12-contact.jpg',Buffer.from(v.sheet.split(',')[1],'base64'));console.log('BALANCED_CONTACT '+v.sheet.split(',')[1]);
assert.equal(v.neutral,0);assert.ok(v.stats.every(x=>x.brightDiff[1]>2&&x.brightDiff[2]>2&&x.pixelDiff[5]===0),'teeth visible for E and SS; closed unchanged');assert.ok(v.traces[1].motion.every((x,i)=>x<v.traces[0].motion[i]));assert.ok(v.traces[1].drift.every(x=>x<.02));
await p.locator('#testLeft').click();await p.waitForTimeout(500);let a=await p.evaluate(()=>textureFace.actors.map(x=>x.active));assert.ok(a[0]>.1&&a[1]<.01);
await p.waitForTimeout(3300);await p.locator('#testRight').click();await p.waitForTimeout(500);a=await p.evaluate(()=>textureFace.actors.map(x=>x.active));assert.ok(a[1]>.1&&a[0]<.01);
await p.locator('#testBoth').click();await p.waitForTimeout(500);a=await p.evaluate(()=>textureFace.actors.map(x=>x.active));assert.ok(a.every(x=>x>.1));
await p.selectOption('#faceMode','rc');assert.equal(await p.evaluate(()=>textureFace.oldMode),true);await p.selectOption('#faceMode','natural');assert.equal(await p.evaluate(()=>textureFace.naturalMode),true);await p.selectOption('#faceMode','texture');
await p.locator('#rightTeeth').fill('0.4');assert.equal(await p.evaluate(()=>textureFace.teeth[1]),.4);await p.locator('#rightTeeth').fill('0.76');await p.locator('#leftGain').fill('0.5');assert.equal(await p.evaluate(()=>textureFace.intensities[0]),.5);await p.locator('#leftGain').fill('0.65');
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(120);const mobile=await p.evaluate(()=>({preview:document.querySelector('main').getBoundingClientRect().top,panel:$('panel').getBoundingClientRect().top,width:document.documentElement.scrollWidth}));assert.ok(mobile.preview<mobile.panel&&mobile.width<=390);await p.setViewportSize({width:1440,height:960});
await p.locator('#headAudioEnabled').check();
const speech=await p.evaluate(async()=>{
 await stop();ctx=new AudioContext();await ctx.resume();actualMode='dual';const ac=ctx,media=['speech-left.wav','speech-right.wav'].map(f=>new Audio(f));media.forEach(m=>{m.loop=true;m.volume=1});const nodes=media.map(m=>ac.createMediaElementSource(m));analysers=nodes.map(n=>an(n));
 const mute=ac.createGain();mute.gain.value=0;for(const n of nodes)n.connect(mute);mute.connect(ac.destination);timer=setInterval(processAudio,40);await textureAudio.connect(ac,analysers);
 async function sample(){let active=[0,0],teeth=[0,0];for(let i=0;i<25;i++){await new Promise(r=>setTimeout(r,85));for(let j=0;j<2;j++){if(renderData[j]?.allow)active[j]++;teeth[j]=Math.max(teeth[j],textureFace.actors[j].exposure)}}return {active,teeth}}
 await media[0].play();const left=await sample();media[0].pause();await new Promise(r=>setTimeout(r,400));await media[1].play();const right=await sample();await media[0].play();let dual=0;for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,85));if(renderData.every(v=>v.allow))dual++}
 media.forEach(m=>m.pause());await stop();return {left,right,dual}
});console.log('BALANCED_AUDIO '+JSON.stringify(speech));assert.ok(speech.left.active[0]>speech.left.active[1]&&speech.right.active[1]>speech.right.active[0]&&speech.dual>0);console.log('BALANCED_ERRORS '+JSON.stringify(errors));assert.equal(errors.length,0);
}finally{await b.close()}