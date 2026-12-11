import {chromium} from 'playwright';
import {PeerServer} from 'peer';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const server=PeerServer({port:9000,path:'/peerjs',host:'127.0.0.1'});
const b=await chromium.launch({headless:true,args:['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const errors=[];
const context=async()=>{const c=await b.newContext({viewport:{width:1920,height:1080},permissions:['clipboard-read','clipboard-write']});await c.addInitScript(()=>{window.__PODCAST_OBS_TEST_CONFIG={host:'127.0.0.1',port:9000,path:'/peerjs',secure:false,config:{iceServers:[]},debug:0};window.micRequests=0;if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.micRequests++;return Promise.reject(Error('No hardware in test'))}});await c.route('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',r=>r.fulfill({path:'node_modules/peerjs/dist/peerjs.min.js',contentType:'application/javascript'}));return c};
const url='http://127.0.0.1:8765/studio-1.4-rc.html';
try{
 const c=await context(),d=await context(),p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(url);await p.waitForFunction(()=>prepared&&textureReady);
 await p.locator('#obsCopy').click();const link=await p.locator('#obsUrl').inputValue();assert.match(link,/#obs=ps13-[a-f0-9]{32}$/);
 assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),link);
 await p.waitForFunction(()=>document.getElementById('obsStatus').textContent.includes('warte auf OBS'),{},{timeout:20000});
 const q=await d.newPage();q.on('pageerror',e=>errors.push(String(e)));await q.goto(link);await q.waitForFunction(()=>prepared&&textureReady&&isOBS);await q.waitForFunction(()=>!!obsBridge.snapshot(),{},{timeout:20000});
 await p.waitForFunction(()=>document.getElementById('obsStatus').textContent.includes('OBS verbunden'));
 const layout=await q.evaluate(()=>{const r=document.querySelector('main').getBoundingClientRect();return {w:r.width,h:r.height,x:r.x,y:r.y,panel:getComputedStyle(document.getElementById('panel')).display,obs:isOBS,mics:micRequests}});
 assert.deepEqual(layout,{w:1920,h:1080,x:0,y:0,panel:'none',obs:true,mics:0});
 await p.locator('#blinkEnabled').uncheck();
 await p.locator('#testBoth').click();
 await q.waitForFunction(()=>{const f=obsBridge.snapshot()?.state;return f?.mode==='texture'&&f.a.every(a=>a.p.some(v=>typeof v==='string'&&v!=='neutral'))},{},{timeout:8000});
 // Freeze the controller after the next actual render; continue receiver RAF.
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
 await p.waitForTimeout(100);
 const frame=await p.evaluate(()=>{faceDrawAt=-Infinity;renderFaces(performance.now());return {png:canvas.toDataURL(),pair:textureFace.actors.map(a=>a.last),motion:textureFace.motion}});
 await q.waitForFunction(pairs=>{const f=obsBridge.snapshot()?.state;return f?.mode==='texture'&&JSON.stringify(f.a.map(a=>a.p))===JSON.stringify(pairs)},frame.pair,{timeout:5000});
 await q.waitForFunction(png=>canvas.toDataURL()===png,frame.png,{timeout:5000});
 assert.deepEqual(frame.motion,[.7,.55]);
 // Test exact 1.0 mode and independent sliders.
 await p.selectOption('#faceMode','original10');await p.evaluate(()=>{faceDrawAt=-Infinity;renderFaces(performance.now())});
 await q.waitForFunction(()=>obsBridge.snapshot()?.state.a.every(a=>a.f===1));
 await p.selectOption('#faceMode','texture');await p.locator('#leftMotion').fill('0.4');await p.evaluate(()=>{faceDrawAt=-Infinity;renderFaces(performance.now())});
 await q.waitForFunction(()=>{const a=obsBridge.snapshot()?.state.a;return a?.[0].f===.4&&a?.[1].f===.55});
 // Verify blink parameters reach the receiver; use actual blink renderer.
 const blink=await p.evaluate(()=>{document.getElementById('blinkEnabled').checked=true;const t=performance.now();actors.forEach((a,i)=>a.blinkPlan={start:t-80,close:60,hold:60,release:90,depth:1,offset:i});faceDrawAt=-Infinity;renderFaces(t);return canvas.toDataURL()});
 await q.waitForFunction(()=>obsBridge.snapshot()?.state.a.every(a=>a.b[0]>.9));await q.waitForFunction(png=>canvas.toDataURL()===png,blink,{timeout:5000});
 await q.screenshot({path:'obs-output.png'});await p.screenshot({path:'obs-control.png'});
 // Disconnect and recover automatically with the same URL.
 await p.locator('#obsDisconnect').click();await q.waitForFunction(()=>!obsBridge.snapshot(),{},{timeout:8000});
 await p.locator('#obsCopy').click();assert.equal(await p.locator('#obsUrl').inputValue(),link);
 await p.evaluate(()=>{faceDrawAt=-Infinity;renderFaces(performance.now())});
 await q.waitForFunction(()=>!!obsBridge.snapshot(),{},{timeout:20000});
 assert.equal(await q.evaluate(()=>micRequests),0);
 assert.equal(await p.evaluate(()=>micRequests),0);
 assert.deepEqual(errors,[]);
 console.log('OBS_TEST_PASS '+JSON.stringify({layout,identicalCanvas:true,blinkIdentical:true,clipboard:true,modeAndGain:true,reconnect:true,micRequests:0,errors}));
}catch(e){console.error(e);process.exitCode=1}finally{await b.close();setTimeout(()=>process.exit(process.exitCode||0),100)}
