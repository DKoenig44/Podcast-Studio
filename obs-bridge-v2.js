/* OBS output bridge. Only compact drawing parameters, never microphone PCM, video or transcripts. */
window.PodcastOBS=(()=>{
 const fragment=new URLSearchParams(location.hash.slice(1)),receiving=fragment.has('obs');
 const pattern=/^ps20-[a-f0-9]{32}$/;
 const store='podcast.obs.v2.id',enabledStore='podcast.obs.v2.enabled';
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 const idNew=()=> 'ps20-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 let id=receiving?fragment.get('obs'):read(store);
 let wanted=receiving||read(enabledStore)==='1',peer=null,connection=null,clients=new Set(),pending=null,latest=null,latestAt=0,lastSent=0,lastJSON='',retry=null,dialTimer=null,loading=null,epoch=0,report=()=>{},seq=0;
 const keys=new Set(['neutral','PP','aa','E','O','U','FF','SS','CH','L','KG','relaxed']);
 const unit=x=>Number.isFinite(x)&&x>=0&&x<=1;
 const validState=s=>s&&s.v===1&&['texture','legacy','neutral'].includes(s.mode)&&Array.isArray(s.a)&&s.a.length===2&&s.a.every(a=>a&&Array.isArray(a.b)&&a.b.length===2&&a.b.every(unit)&&(s.mode==='neutral'||(s.mode==='legacy'?Array.isArray(a.m)&&a.m.length===5&&a.m.every(unit):Array.isArray(a.p)&&a.p.length===3&&keys.has(a.p[0])&&keys.has(a.p[1])&&unit(a.p[2])&&unit(a.f))));
 function load(){
  if(window.Peer)return Promise.resolve(window.Peer);
  if(!loading)loading=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.async=true;s.onload=()=>window.Peer?ok(window.Peer):no(Error('PeerJS fehlt'));s.onerror=()=>{s.remove();no(Error('Verbindungsbibliothek nicht erreichbar'))};document.head.append(s)}).catch(e=>{loading=null;throw e});
  return loading;
 }
 function status(s){report(s)}
 function updateCount(){status(clients.size?'OBS verbunden · '+clients.size+' aktive Browserquelle(n)':'Link bereit · warte auf OBS')}
 function cancelTimers(){clearTimeout(retry);clearTimeout(dialTimer);retry=dialTimer=null}
 function stopPeer(){cancelTimers();const old=peer;peer=null;connection=null;pending=null;clients.clear();try{old?.destroy()}catch{}}
 function schedule(){if(!wanted||retry)return;retry=setTimeout(()=>{retry=null;start()},1600)}
 function fail(message){status(message);epoch++;stopPeer();schedule()}
 function send(c,state){if(!c.open||!state)return;try{if((c.dataChannel?.bufferedAmount||0)>16000)return;c.send(state)}catch{}}
 function attach(c){
  if(receiving)return c.close();
  if(clients.size>=4){c.close();return}
  const owner=peer;
  c.on('open',()=>{if(peer!==owner||!wanted){c.close();return}clients.add(c);updateCount();send(c,latest)});
  const close=()=>{clients.delete(c);if(peer===owner&&wanted&&peer?.open)updateCount()};
  c.on('close',close);c.on('error',close);
 }
 function dial(){
  if(!wanted||!receiving||!peer?.open||connection?.open||pending||dialTimer)return;
  const owner=peer;
  try{
   const c=owner.connect(id,{serialization:'json',reliable:true,label:'podcast-obs-v2'});
   pending=c;let opened=false;
   const abandon=()=>{if(peer!==owner||!wanted)return;if(connection!==c&&pending!==c)return;connection=null;pending=null;latest=null;latestAt=0;try{c.close()}catch{};clearTimeout(dialTimer);dialTimer=setTimeout(()=>{dialTimer=null;dial()},1800)};
   c.on('open',()=>{if(peer!==owner||pending!==c){c.close();return}opened=true;clearTimeout(dialTimer);dialTimer=null;pending=null;connection=c;status('OBS verbunden')});
   c.on('data',data=>{if(connection===c&&validState(data)){latest={...data,director:window.PodcastDirector?.clean(data.director)};latestAt=performance.now();seq++}});
   c.on('close',abandon);c.on('error',abandon);
   dialTimer=setTimeout(()=>{dialTimer=null;if(!opened)abandon()},9000);
  }catch{dialTimer=setTimeout(()=>{dialTimer=null;dial()},1800)}
 }
 async function start(){
  if(!wanted||peer)return;
  if(!pattern.test(id||'')){status('Ungültiger OBS-Link');return}
  const token=++epoch;status('OBS-Verbindung wird aufgebaut …');
  try{
   const Peer=await load();if(token!==epoch||!wanted||peer)return;
   // Optional test-only configuration is supplied by the isolated browser test
   // before document load. Production uses the pinned PeerJS cloud defaults.
   const opts=window.__PODCAST_OBS_TEST_CONFIG||{debug:0};
   const p=receiving?new Peer(opts):new Peer(id,opts);peer=p;
   p.on('open',()=>{if(peer!==p)return;if(receiving)dial();else updateCount()});
   p.on('connection',attach);
   p.on('disconnected',()=>{if(peer!==p||!wanted)return;status('Signalisierung unterbrochen · erneuter Verbindungsversuch');try{p.reconnect()}catch{fail('OBS-Verbindung wird neu aufgebaut')}});
   p.on('close',()=>{if(peer===p&&wanted)fail('OBS-Verbindung wird neu aufgebaut')});
   p.on('error',e=>{
    if(peer!==p||!wanted)return;
    if(receiving&&e.type==='peer-unavailable'){
     const c=pending;pending=null;if(c)try{c.close()}catch{};clearTimeout(dialTimer);dialTimer=setTimeout(()=>{dialTimer=null;dial()},1800);return;
    }
    fail('OBS-Verbindung: '+(e.type==='unavailable-id'?'Studio-Link bereits in einem anderen Tab aktiv.':e.type||'Netzwerkfehler')+' · erneuter Versuch');
   });
  }catch(e){if(token===epoch&&wanted){status('OBS nicht verfügbar · '+e.message);schedule()}}
 }
 function link(){
  if(!pattern.test(id||'')){id=idNew();write(store,id)}
  const u=new URL(location.href);u.search='';u.hash='obs='+id;return u.href;
 }
 function enable(){wanted=true;write(enabledStore,'1');const url=link();start();return url}
 function disable(){wanted=false;write(enabledStore,'0');epoch++;stopPeer();status('OBS-Ausgabe getrennt')}
 function renew(){disable();id=idNew();write(store,id);return enable()}
 function bind(fn){report=fn;if(receiving){start();return}if(wanted){link();start()}else status('OBS-Ausgabe nicht aktiv')}
 function publish(s){
  if(receiving||!wanted)return;
  latest=s;
  if(!clients.size)return;
  const now=performance.now(),str=JSON.stringify(s);
  if(str===lastJSON&&now-lastSent<500)return;
  lastSent=now;lastJSON=str;for(const c of clients)send(c,s);
 }
 function snapshot(){return receiving&&latest&&performance.now()-latestAt<2200?{state:latest,seq}:null}
 window.addEventListener('pagehide',()=>{wanted=false;epoch++;stopPeer()});
 window.addEventListener('pageshow',e=>{if(e.persisted){wanted=receiving||read(enabledStore)==='1';start()}});
 return {receiving,bind,enable,disable,renew,link,publish,snapshot,active:()=>wanted&&!receiving};
})();
