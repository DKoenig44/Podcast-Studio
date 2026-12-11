/* Podcast Studio texture face engine – local Canvas 2D only.
   Prepared individual reference images, fixed original, no live video generation.
   Shared ring topology is adapted from the project's Face Lab. */
window.PodcastTextureFace=(()=>{
 const N=20,clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),center=p=>[p.reduce((s,v)=>s+v[0],0)/p.length,p.reduce((s,v)=>s+v[1],0)/p.length],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const poly=p=>Math.abs(p.reduce((s,a,i)=>s+a[0]*p[(i+1)%p.length][1]-a[1]*p[(i+1)%p.length][0],0))/2;
 const ring=(a,b)=>Array.from({length:N},(_,i)=>{const j=(i+1)%N;return [[a+i,a+j,b+i],[a+j,b+j,b+i]]}).flat();
 const SKIN=ring(N,2*N),LIPS=ring(0,N);
 const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 function path(g,p){g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath()}
 function affine(a,b){
  const [p,q,r]=a,[u,v,w]=b,D=area(p,q,r);
  if(Math.abs(D)<.025||Math.abs(area(u,v,w))<.025||D*area(u,v,w)<0)return null;
  const x=q[0]-p[0],y=q[1]-p[1],X=r[0]-p[0],Y=r[1]-p[1],U=v[0]-u[0],V=v[1]-u[1],W=w[0]-u[0],Z=w[1]-u[1];
  const A=(U*Y-W*y)/D,C=(W*x-U*X)/D,B=(V*Y-Z*y)/D,E=(Z*x-V*X)/D;
  return [A,B,C,E,u[0]-A*p[0]-C*p[1],u[1]-B*p[0]-E*p[1]];
 }
 function triangle(g,img,src,dst){const a=affine(src,dst);if(!a)return false;const c=center(dst),expanded=dst.map(p=>{const z=Math.max(.001,dist(p,c));return [p[0]+(p[0]-c[0])*.65/z,p[1]+(p[1]-c[1])*.65/z]});g.save();path(g,expanded);g.clip();g.transform(...a);g.drawImage(img,0,0);g.restore();return true}
 function mesh(g,img,src,dst,tri){let failed=0;for(const ids of tri)if(!triangle(g,img,ids.map(i=>src[i]),ids.map(i=>dst[i])))failed++;return failed}
 function fan(g,img,src,dst){const a=center(src),b=center(dst);for(let i=0;i<N;i++){const j=(i+1)%N;triangle(g,img,[a,src[i],src[j]],[b,dst[i],dst[j]])}}
 function geometry(a,b,t){return {inner:a.inner.map((p,i)=>mix(p,b.inner[i],t)),outer:a.outer.map((p,i)=>mix(p,b.outer[i],t))}}
 function mask(g,base){const a=base.outer[0],b=base.outer[10],mid=mix(a,b,.5),w=dist(a,b);g.save();g.globalCompositeOperation='destination-in';g.translate(...mid);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));g.scale(w*.84,w*.54);const grad=g.createRadialGradient(0,0,.68,0,0,1);grad.addColorStop(0,'#000');grad.addColorStop(1,'#0000');g.fillStyle=grad;g.fillRect(-1.1,-1.1,2.2,2.2);g.restore()}
 function warp(actor,source,dest,layer){
  const g=layer.getContext('2d'),src=[...source.geo.inner,...source.geo.outer,...actor.rim],dst=[...dest.inner,...dest.outer,...actor.rim];
  g.clearRect(0,0,layer.width,layer.height);
  // Fill the layer with the original skin; mesh overrides it. No full-face replacement.
  g.drawImage(actor.poses.neutral.img,0,0);
  mesh(g,source.img,src,dst,SKIN);
  g.save();path(g,dest.outer);g.clip();fan(g,source.img,source.geo.outer,dest.outer);
  if(poly(source.geo.inner)>9&&poly(dest.inner)>7)mesh(g,source.img,src,dst,LIPS);
  g.restore();
 }
 const KEYS=['neutral','PP','aa','E','O','U','FF','SS','CH','L','KG','relaxed'];
 const MODELMAP={aa:'aa',E:'E',I:'E',O:'O',U:'U',PP:'PP',SS:'SS',TH:'SS',DD:'L',FF:'FF',kk:'KG',nn:'L',RR:'relaxed',CH:'CH',sil:'neutral'};
 const PROTO={PP:[0,.06,.05,1,0],aa:[.75,.08,.34,0,.15],E:[.39,0,.98,0,.72],O:[.51,.85,0,0,0],U:[.28,1,0,0,0],FF:[.20,0,.46,.12,.95],SS:[.21,.17,.62,0,.65],CH:[.23,.56,.28,0,.55],L:[.42,.02,.28,0,.32],KG:[.45,.15,.23,0,.18],relaxed:[.29,.10,.39,0,.16]};
 function heuristic(p,gain){
  if(!p||p.name==='Neutral')return {neutral:1};
  if(p.p>.62)return {PP:1};
  const v=[p.j,p.r,p.w,p.p,p.d],scores=Object.entries(PROTO).map(([k,a])=>[k,a.reduce((s,x,i)=>s+(x-v[i])**2*[1.8,1.3,1.2,1.8,.85][i],0)]).sort((a,b)=>a[1]-b[1]);
  const strength=clamp(.65+.25*gain,.52,1);
  const x=Math.exp(-scores[0][1]*8),y=Math.exp(-scores[1][1]*8),sum=x+y||1;
  return {[scores[0][0]]:x/sum*strength,[scores[1][0]]:y/sum*strength,neutral:1-strength};
 }
 class Renderer{
  constructor(data){this.motion=[.70,.55];this.ready=false;this.error='';this.actors=[];this.frameCost=0;this.lastFrame=0;this.fps=0;this.data=data;}
  async init(){try{
   if(this.data?.schema!==2||this.data.actors?.length!==2)throw Error('Mundatlas fehlt.');
   this.actors=await Promise.all(this.data.actors.map(async raw=>{
    const a={...raw,poses:{},weights:{neutral:1},cache:new Map(),layers:[cv(raw.box.w,raw.box.h),cv(raw.box.w,raw.box.h)],last:null};
    for(const [key,p] of Object.entries(raw.poses)){
     const img=new Image();img.src=p.image;await img.decode();if(img.width!==raw.box.w||img.height!==raw.box.h)throw Error('Texturgröße ungültig');a.poses[key]={geo:p.geo,img};
    }
    if(!a.poses.neutral||!a.poses.aa||!a.poses.PP||!a.poses.O||!a.poses.E)throw Error('Wesentliche Mundformen fehlen.');
    return a;
   }));this.ready=true;return true;
  }catch(e){this.error=e.message;return false}}
  reset(){for(const a of this.actors){a.weights={neutral:1};a.last=null}}
  target(i,p,allow,model,gain,dt){
   const a=this.actors[i];if(!a)return;
   let target=allow?heuristic(p,gain):{neutral:1};
   if(allow&&model){
    const w={};for(const [raw,v] of Object.entries(model)){const key=MODELMAP[raw.replace('viseme_','')];if(key&&v>0.04)w[key]=(w[key]||0)+v}
    let sum=Object.values(w).reduce((s,v)=>s+v,0);
    if(sum>.12){for(const k of Object.keys(w))w[k]/=sum;target={};for(const k of KEYS)target[k]=(w[k]||0)*.8+(target[k]||0)*0; // combine with reliable acoustic cues
     const h=heuristic(p,gain);for(const k of KEYS)target[k]=(w[k]||0)*.82+(h[k]||0)*.18;
     if(w.PP>.55)target={PP:.9,neutral:.1};
    }
   }
   for(const k of Object.keys(target))if(!a.poses[k]){const alt=k==='U'?'O':k==='CH'?'SS':k==='L'||k==='KG'||k==='relaxed'?'aa':'neutral';target[alt]=(target[alt]||0)+target[k];delete target[k]}
   let sum=0;for(const k of KEYS){const v=a.weights[k]||0,g=target[k]||0,ms=!allow?48:k==='PP'&&g>v?25:47;a.weights[k]=v+(g-v)*(1-Math.exp(-dt/ms));if(a.weights[k]<.001)a.weights[k]=0;sum+=a.weights[k]}
   if(sum>0)for(const k of KEYS)a.weights[k]/=sum;
  }
  posePair(a){const sorted=Object.entries(a.weights).filter(([k,v])=>a.poses[k]&&v>.001).sort((x,y)=>y[1]-x[1]);if(!sorted.length)return ['neutral','neutral',0];const [x,v]=sorted[0],[y,w]=sorted[1]||[x,0];if(x===y||w<.024)return [x,x,0];const aKey=x<y?x:y,bKey=x<y?y:x,t=x<y?w/(v+w):v/(v+w);return [aKey,bKey,Math.round(t*24)/24]}
  frame(a,x,y,t,factor=1){
   factor=clamp(Number.isFinite(factor)?factor:1);if(factor===0)return null;
   if(x===y&&x==='neutral')return null;
   if(t===0)y=x;if(t===1)x=y;
   if(x===y&&x==='neutral')return null;
   const key=x+'|'+y+'|'+t+'|'+factor;
   if(a.cache.has(key)){const c=a.cache.get(key);a.cache.delete(key);a.cache.set(key,c);return c}
   const X=a.poses[x],Y=a.poses[y],originalDest=geometry(X.geo,Y.geo,t),dest=factor===1?originalDest:geometry(a.base,originalDest,factor);
   const c=cv(a.box.w,a.box.h),g=c.getContext('2d');
   if(x===y&&factor===1){g.drawImage(X.img,0,0)}else if(x===y){
    warp(a,X,dest,a.layers[0]);g.drawImage(a.layers[0],0,0);
    if(poly(dest.inner)>7&&poly(X.geo.inner)>9){g.save();path(g,dest.inner);g.clip();fan(g,X.img,X.geo.inner,dest.inner);g.restore()}
   }else{
    warp(a,X,dest,a.layers[0]);warp(a,Y,dest,a.layers[1]);
    g.drawImage(a.layers[0],0,0);g.globalAlpha=t;g.drawImage(a.layers[1],0,0);g.globalAlpha=1;
    // Keep only one real oral texture in the opening, avoiding double teeth.
    const options=[[X,1-t],[Y,t]].filter(([p,w])=>poly(p.geo.inner)>9&&w>.035).sort((u,v)=>v[1]-u[1]);
    if(poly(dest.inner)>7&&options.length){const src=options[0][0];g.save();path(g,dest.inner);g.clip();fan(g,src.img,src.geo.inner,dest.inner);g.restore()}
   }
   mask(g,a.base);a.cache.set(key,c);
   if(a.cache.size>88){const first=a.cache.keys().next().value;a.cache.delete(first)}
   return c;
  }
  draw(g,i){const a=this.actors[i];if(!a)return;const [x,y,t]=this.posePair(a),c=this.frame(a,x,y,t,this.motion[i]);a.last=[x,y,t];if(c)g.drawImage(c,a.crop.x+a.box.x/2,a.crop.y+a.box.y/2,a.box.w/2,a.box.h/2)}
 }
 const HEAD='https://cdn.jsdelivr.net/npm/@met4citizen/headaudio@1.1.0/dist/';
 class AudioAdapter{
  constructor(){this.ctx=null;this.nodes=[];this.weights=[];this.token=0;this.status='Akustische Steuerung';this.loading=false;this.lastAttempt=null;this.modules=new WeakMap()}
  clear(){this.token++;for(const a of this.nodes){try{a.source.disconnect(a.node)}catch{}try{a.node.stop?.();a.node.disconnect()}catch{}}this.nodes=[];this.weights=[];this.ctx=null;this.loading=false;this.status='Akustische Steuerung'}
  async connect(context,analysers){
   if(!context||context.state==='closed'||!analysers.length){if(this.ctx)this.clear();return}
   if(this.ctx===context||this.lastAttempt===context)return;
   this.clear();this.ctx=context;this.lastAttempt=context;const token=this.token;
   this.loading=true;this.status='HeadAudio lädt; akustischer Fallback aktiv';
   try{
    let module=this.modules.get(context);
    if(!module){module=(async()=>{const {HeadAudio}=await import(HEAD+'headaudio.min.mjs');await context.audioWorklet.addModule(HEAD+'headworklet.min.mjs');return HeadAudio})();this.modules.set(context,module)}
    const H=await module;
    for(const [i,an] of analysers.entries()){
     if(token!==this.token||context.state==='closed')return;
     const node=new H(context,{visemeMinMs:65,visemeRampMs:65,processorOptions:{visemeEventsEnabled:true},parameterData:{silMode:0,vadMode:1,vadGateActiveDb:-49,vadGateInactiveDb:-55}});
     await node.loadModel(HEAD+'model-en-mixed.bin');
     if(token!==this.token||context.state==='closed'){node.disconnect();return}
     this.weights[i]={};node.onvalue=(key,val)=>{if(this.weights[i])this.weights[i][key]=val};an.a.connect(node);node.start?.();this.nodes.push({node,source:an.a});
     node.onprocessorerror=()=>{if(this.ctx===context){this.clear();this.status='HeadAudio-Fehler; akustischer Fallback aktiv'}};
    }
    if(token===this.token){this.status='HeadAudio · Englisch trainiert, Deutsch experimentell';this.loading=false}
   }catch(e){if(token===this.token){this.clear();this.status='HeadAudio nicht verfügbar; akustischer Fallback aktiv'}}
  }
  update(dt){for(const a of this.nodes)try{a.node.update(dt)}catch{}}
 }
 return {Renderer,AudioAdapter,geometry,affine,heuristic};
})();
