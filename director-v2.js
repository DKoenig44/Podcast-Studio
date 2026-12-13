/* Evolution: independent, optional production layer. No audio or face changes. */
window.PodcastDirector=(()=>{
const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const cameras={wide:[0,0,1],left:[.19,.25,1.56],right:[.81,.25,1.56]};
const initial={camera:'wide',auto:false,scene:'live',title:'',topic:'',lower:false,onAir:false,clock:0,run:false};
const safeText=x=>typeof x==='string'?x.slice(0,100):'';
function clean(x){if(!x||typeof x!=='object')return {...initial};return {camera:Object.prototype.hasOwnProperty.call(cameras,x.camera)?x.camera:'wide',auto:x.auto===true,scene:['live','pause','intro','outro'].includes(x.scene)?x.scene:'live',title:safeText(x.title),topic:safeText(x.topic),lower:x.lower===true,onAir:x.onAir===true,clock:Number.isFinite(x.clock)?clamp(x.clock,0,86400000):0,run:x.run===true}}
let state={...initial},current='wide',lastSwitch=0,candidate=null,candidateAt=0,clockAt=0,receiver=false,root=null,screen=null,shot=null,dirty='',lastRemote=0;
function load(){try{const p=JSON.parse(localStorage.getItem('podcast.director.v2')||'{}');state=clean({...p,scene:'live',clock:0,run:false,onAir:false,lower:false});}catch{}}
function save(){try{localStorage.setItem('podcast.director.v2',JSON.stringify({camera:state.camera,auto:state.auto,title:state.title,topic:state.topic}))}catch{}}
function elapsed(){return state.clock+(state.run?Math.max(0,performance.now()-clockAt):0)}
function clockText(ms){const n=Math.floor(ms/1000);return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':')}
function snapshot(){return {...state,camera:current,clock:Math.min(86400000,Math.floor(elapsed()/1000)*1000),run:state.run}}
function apply(s){if(!root)return;const [x,y,z]=cameras[s.camera]||cameras.wide;shot.style.transformOrigin=(x*100)+'% '+(y*100)+'%';shot.style.transform=z===1?'none':'scale('+z+')';root.dataset.scene=s.scene;root.dataset.air=String(s.onAir);root.dataset.lower=String(s.lower&&s.scene==='live'&&(!!s.title||!!s.topic));$('directorTitleOut').textContent=s.title;$('directorTopicOut').textContent=s.topic;$('directorSlateTitle').textContent=s.scene==='pause'?'Kurze Pause':s.scene==='intro'?'Gleich geht’s los':s.scene==='outro'?'Danke fürs Zuhören':'';$('directorSlateTopic').textContent=s.title;$('directorClockOut').textContent=clockText(s.clock);if(!receiver){$('directorClock').textContent=clockText(s.clock);$('directorClockToggle').textContent=state.run?'Zeit stoppen':'Zeit starten';$('directorCamStatus').textContent=({wide:'Gesamtbild',left:'Links',right:'Rechts'})[s.camera]}}
function render(){const s=snapshot(),key=JSON.stringify({...s,clock:Math.floor(s.clock/1000)});if(key!==dirty){dirty=key;apply(s)}}
function change(p){state=clean({...state,...p});if(!state.auto)current=state.camera;candidate=null;save();render()}
function setCamera(k){change({camera:k,auto:false});$('directorAuto').checked=false}
function auto(active,now){if(!state.auto)return;let next=active[0]&&!active[1]?'left':active[1]&&!active[0]?'right':'wide';if(next!==candidate){candidate=next;candidateAt=now}if(next!==current&&now-candidateAt> (next==='wide'?1100:900)&&now-lastSwitch>2500){current=next;lastSwitch=now}}
function receive(s){lastRemote=performance.now();const d=clean(s),key=JSON.stringify(d);if(key!==dirty){dirty=key;apply(d)}}
function lost(){if(lastRemote||!dirty){lastRemote=0;dirty=JSON.stringify(initial);apply({...initial})}}
function init(isReceiver){receiver=isReceiver;root=$('directorStage');shot=$('directorShot');screen=$('directorSlate');if(!root||!shot)return;if(receiver){lost();return}
load();current=state.camera;
for(const k of Object.keys(cameras))$('cam-'+k).onclick=()=>setCamera(k);
$('directorAuto').checked=state.auto;$('directorAuto').onchange=e=>change({auto:e.target.checked});
$('directorTitle').value=state.title;$('directorTopic').value=state.topic;
for(const k of ['Title','Topic'])$('director'+k).oninput=e=>change({[k.toLowerCase()]:e.target.value});
$('directorLower').onchange=e=>change({lower:e.target.checked});$('directorAir').onchange=e=>change({onAir:e.target.checked});
$('directorScene').onchange=e=>change({scene:e.target.value});
$('directorClockToggle').onclick=()=>{const ms=elapsed();state.clock=ms;state.run=!state.run;clockAt=performance.now();render()};
$('directorClockReset').onclick=()=>{state.clock=0;clockAt=performance.now();render()};
$('directorReset').onclick=()=>{state={...initial};current='wide';clockAt=0;candidate=null;lastSwitch=0;$('directorAuto').checked=false;$('directorLower').checked=false;$('directorAir').checked=false;$('directorScene').value='live';$('directorTitle').value='';$('directorTopic').value='';save();render()};
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!e.shiftKey||e.target.matches('input,textarea,select,button,[contenteditable]'))return;const map={Digit1:'wide',Digit2:'left',Digit3:'right'};if(map[e.code]){e.preventDefault();setCamera(map[e.code]);$('directorAuto').checked=false}});
render()}
function tick(active,now){if(receiver)return;auto(active,now);render()}
return {init,tick,snapshot,receive,lost,clean};
})();