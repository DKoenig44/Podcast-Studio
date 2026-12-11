import {chromium} from 'playwright';
import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const b=await chromium.launch({headless:true,args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1440,height:960}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
try{
await p.goto('http://127.0.0.1:8765/studio-1.3-rc.html');await p.waitForFunction(()=>textureReady&&prepared,{},{timeout:20000});await p.locator('#blinkEnabled').uncheck();await p.locator('#headAudioEnabled').uncheck();
const v=await p.evaluate(async()=>{
 const New=window.PodcastTextureFace;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='./face-engine.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 const old=new window.PodcastTextureFace.Renderer(window.PODCAST_VISEME_ATLAS);if(!await old.init())throw Error(old.error);window.PodcastTextureFace=New;
 const bytes=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const sheet=cv(960,760),sg=sheet.getContext('2d');sg.fillStyle='#151a23';sg.fillRect(0,0,960,760);sg.fillStyle='#fff';sg.font='14px sans-serif';
 let exact=0,scaled=0,neutral=0,sequence=0,checks=0;const keys=['neutral','PP','aa','E','O','U','FF','SS','CH','L','KG','relaxed'];
 for(let i=0;i<2;i++){
  const a=textureFace.actors[i],o=old.actors[i],f=textureFace.motion[i];
  for(const x of keys)for(const y of keys)for(const t of [0,.5,1]){
   const u=old.frame(o,x,y,t),w=textureFace.frame(a,x,y,t,1);if(!u||!w){if(u!==w)throw Error('neutral mismatch');neutral++;continue}
   const aa=bytes(u),bb=bytes(w);for(let z=0;z<aa.length;z++)if(aa[z]!==bb[z])throw Error('100% pixel mismatch');exact++;
   const g=New.geometry(a.poses[x].geo,a.poses[y].geo,t),d=New.geometry(a.base,g,f);
   for(const k of ['inner','outer'])for(let j=0;j<20;j++)for(let q=0;q<2;q++){if(Math.abs((d[k][j][q]-a.base[k][j][q])-f*(g[k][j][q]-a.base[k][j][q]))>1e-8)throw Error('scale mismatch');checks++}
  }
  for(const [j,k] of ['aa','E','SS','FF','O','PP'].entries()){
   const prev=textureFace.frame(a,k,k,0,1),next=textureFace.frame(a,k,k,0,f);
   const pb=bytes(prev),nb=bytes(next);if(pb.some((n,z)=>n!==nb[z]))scaled++;
   for(const [q,layer] of [prev,next].entries()){
    const patch=cv(a.box.w,a.box.h),g=patch.getContext('2d');g.drawImage(a.poses.neutral.img,0,0);g.drawImage(layer,0,0);const h=150*patch.height/patch.width;sg.drawImage(patch,j*160+5,i*380+q*190+25,150,h);sg.fillText((i?'R ':'L ')+k+' '+(q?f*100:100)+'%',j*160+5,i*380+q*190+18);
   }
  }
  if(textureFace.frame(a,'aa','aa',0,0)!==null)throw Error('zero motion not neutral');
 }
 for(let j=0;j<240;j++)for(let i=0;i<2;i++){
  const w={viseme_aa:.33+.2*Math.sin(j/9),viseme_E:.33+.2*Math.cos(j/9),viseme_O:.33+.2*Math.sin(j/9+2)};
  const pose={name:'test',j:.6,r:.4,w:.4,p:0,d:.3};const allow=j%40<35;
  old.target(i,pose,allow,w,1,16.67);textureFace.target(i,pose,allow,w,1,16.67);
  if(JSON.stringify(old.actors[i].weights)!==JSON.stringify(textureFace.actors[i].weights)||JSON.stringify(old.posePair(old.actors[i]))!==JSON.stringify(textureFace.posePair(textureFace.actors[i])))throw Error('viseme selection changed');sequence++;
 }
 textureFace.reset();return {exact,neutral,scaled,sequence,checks,sheet:sheet.toDataURL('image/jpeg',.84)};
});
assert.ok(v.scaled===12);console.log('V13_STATS '+JSON.stringify({...v,sheet:undefined}));await fs.writeFile('v13-contact.jpg',Buffer.from(v.sheet.split(',')[1],'base64'));console.log('V13_CONTACT '+v.sheet.split(',')[1]);
await p.locator('#testLeft').click();await p.waitForTimeout(500);let a=await p.evaluate(()=>textureFace.actors.map(x=>x.weights.neutral||0));assert.ok(a[0]<.95&&a[1]>.99);
await p.waitForTimeout(3300);await p.locator('#testRight').click();await p.waitForTimeout(500);a=await p.evaluate(()=>textureFace.actors.map(x=>x.weights.neutral||0));assert.ok(a[1]<.95&&a[0]>.99);
await p.locator('#testBoth').click();await p.waitForTimeout(500);a=await p.evaluate(()=>textureFace.actors.map(x=>x.weights.neutral||0));assert.ok(a.every(x=>x<.95));
await p.selectOption('#faceMode','original10');assert.deepEqual(await p.evaluate(()=>textureFace.motion),[1,1]);await p.selectOption('#faceMode','texture');assert.deepEqual(await p.evaluate(()=>textureFace.motion),[.7,.55]);
await p.locator('#rightMotion').fill('0.4');assert.equal(await p.evaluate(()=>textureFace.motion[1]),.4);
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(100);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=390));assert.equal(errors.length,0);console.log('V13_PASS');
}finally{await b.close()}