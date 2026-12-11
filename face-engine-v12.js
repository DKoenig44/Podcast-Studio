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
  constructor(data){this.ready=false;this.error='';this.actors=[];this.frameCost=0;this.lastFrame=0;this.fps=0;this.data=data;}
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
  frame(a,x,y,t){
   if(x===y&&x==='neutral')return null;
   if(t===0)y=x;if(t===1)x=y;
   if(x===y&&x==='neutral')return null;
   const key=x+'|'+y+'|'+t;
   if(a.cache.has(key)){const c=a.cache.get(key);a.cache.delete(key);a.cache.set(key,c);return c}
   const X=a.poses[x],Y=a.poses[y],dest=geometry(X.geo,Y.geo,t);
   const c=cv(a.box.w,a.box.h),g=c.getContext('2d');
   if(x===y){g.drawImage(X.img,0,0)}else{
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
  draw(g,i){const a=this.actors[i];if(!a)return;const [x,y,t]=this.posePair(a),c=this.frame(a,x,y,t);a.last=[x,y,t];if(c)g.drawImage(c,a.crop.x+a.box.x/2,a.crop.y+a.box.y/2,a.box.w/2,a.box.h/2)}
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

 // Version 1.1: fixed mouth coordinate system, all-weight geometry, continuous
 // articulation, one stable photographed oral texture. No additional audio capture.
 const PROFILE={dezent:.78,natuerlich:1,ausdruck:1.13};
 const LEVELS=[.25,.50,.75,1];
 const FAMILIES=KEYS.filter(k=>k!=='neutral');
 const APERTURE={aa:1,E:.58,O:.85,U:.82,FF:.48,SS:.43,CH:.65,L:.55,KG:.75,relaxed:.56,PP:0};
 const WIDTH={aa:.72,E:.48,O:1.04,U:1.10,FF:.36,SS:.40,CH:.88,L:.50,KG:.65,relaxed:.44,PP:.25};
 const axis=g=>{const l=g.outer[0],r=g.outer[10],mid=mix(l,r,.5),w=dist(l,r),ux=(r[0]-l[0])/w,uy=(r[1]-l[1])/w;return {mid,w,local:p=>[(p[0]-mid[0])*ux+(p[1]-mid[1])*uy,-(p[0]-mid[0])*uy+(p[1]-mid[1])*ux],global:p=>[mid[0]+p[0]*ux-p[1]*uy,mid[1]+p[0]*uy+p[1]*ux]}};
 function stablePose(base,guide,old,key,level,side){
  const B=axis(base),R=axis(guide),C=axis(old),b={outer:base.outer.map(B.local),inner:base.inner.map(B.local)},r={outer:guide.outer.map(R.local),inner:guide.inner.map(R.local)},c=old.inner.map(C.local);
  const xFactor=clamp(WIDTH[key]*level*(side===1?.90:1));
  const result={inner:b.inner.map(p=>[...p]),outer:b.outer.map(p=>[...p])};
  // Keep the original axis and midpoint exactly. Width changes symmetrically and
  // only within plausible limits; the whole mouth cannot drift or rotate.
  const half=B.w/2,ratio=clamp(R.w/B.w,.60,1.15),corner=half*(1+(ratio-1)*xFactor);
  for(const name of ['outer','inner'])for(let j=0;j<N;j++){
   const p=b[name][j],q=r[name][j];result[name][j][0]=p[0]+clamp(q[0]-p[0],-B.w*.17,B.w*.17)*xFactor;
  }
  result.outer[0]=[-corner,0];result.outer[10]=[corner,0];
  for(const j of [0,10])result.inner[j][1]=b.inner[j][1];
  for(let j=1;j<10;j++){
   const k=N-j,bu=b.inner[j][1],bl=b.inner[k][1],seam=(bu+bl)/2,initial=Math.max(.06,bl-bu);
   const maxOld=Math.max(initial,c[k][1]-c[j][1]),refGap=Math.max(.04,r.inner[k][1]-r.inner[j][1]);
   // New photos shape the lips; the known RC aperture supplies an absolute cap.
   const cap=Math.max(initial,Math.min(maxOld,.76*maxOld+.24*refGap));
   let gap=key==='PP'?initial*(1-level):initial+(cap*APERTURE[key]-initial)*level;
   gap=Math.max(.045,gap);
   const up=key==='PP'?.5:.23,uy=seam-gap*up,ly=seam+gap*(1-up);
   result.inner[j][1]=uy;result.inner[k][1]=ly;
   // Preserve the original lip thickness and cupid's bow. The lower lip follows
   // the jaw; the upper lip moves much less, preserving the nose-to-lip relation.
   result.outer[j][1]=b.outer[j][1]+(uy-bu);
   result.outer[k][1]=b.outer[k][1]+(ly-bl);
  }
  return {inner:result.inner.map(B.global),outer:result.outer.map(B.global)};
 }
 function softHeuristic(p){
  if(!p||p.name==='Neutral')return {neutral:1};
  const v=[p.j,p.r,p.w,p.p,p.d],scores=Object.entries(PROTO).map(([k,a])=>[k,Math.exp(-a.reduce((s,x,i)=>s+(x-v[i])**2*[1.8,1.3,1.2,1.8,.85][i],0)*9)]);
  let sum=scores.reduce((s,x)=>s+x[1],0)||1;
  const w=Object.fromEntries(scores.map(([k,x])=>[k,x/sum]));const close=clamp((p.p-.45)/.45);
  for(const k of Object.keys(w))w[k]*=1-close;w.PP=(w.PP||0)+close;
  return w;
 }
 function stageGeo(a,key,level){
  if(key==='neutral'||!a.stages[key]||level<.0001)return a.base;
  const t=clamp(level)*4,lo=Math.floor(t),u=t-lo;
  const first=lo===0?a.base:a.stages[key][lo-1],next=a.stages[key][Math.min(3,lo)];
  return u<.0001?first:geometry(first,next,u);
 }
 function weightedShape(a,weights,level){
  const geo={inner:a.base.inner.map(()=>[0,0]),outer:a.base.outer.map(()=>[0,0])};
  let sum=0;
  for(const k of KEYS){const w=weights[k]||0;if(w<=0)continue;const p=stageGeo(a,k,k==='PP'?Math.max(level,.8):level);sum+=w;
   for(const name of ['inner','outer'])for(let j=0;j<N;j++){geo[name][j][0]+=p[name][j][0]*w;geo[name][j][1]+=p[name][j][1]*w}
  }
  if(sum<1e-8)return a.base;
  for(const name of ['inner','outer'])for(const p of geo[name]){p[0]/=sum;p[1]/=sum}
  return geo;
 }
 function shapeDistance(a,b){if(!a||!b)return Infinity;let d=0;for(const name of ['inner','outer'])for(let j=0;j<N;j++)d=Math.max(d,dist(a[name][j],b[name][j]));return d}
 function renderNatural(a,geo,layer,activity=1,ff=0){
  const g=layer.getContext('2d'),neutral=a.poses.neutral,donor=ff&&a.poses.FF?a.poses.FF:a.oralDonor,dst=[...geo.inner,...geo.outer,...a.rim],orig=[...a.base.inner,...a.base.outer,...a.rim];
  g.clearRect(0,0,layer.width,layer.height);g.drawImage(neutral.img,0,0);
  mesh(g,neutral.img,orig,dst,SKIN);
  g.save();path(g,geo.outer);g.clip();
  // Original lip pigment is the main texture; one fixed open reference supplies
  // the exposed lip surfaces and mouth interior, not a series of jumping teeth.
  fan(g,neutral.img,a.base.outer,geo.outer);mesh(g,neutral.img,orig,dst,LIPS);
  const gapArea=poly(geo.inner),baseArea=poly(a.base.inner);
  const open=clamp((gapArea-baseArea)/(a.mouthWidth*4));
  if(open>.01){
   const ref=[...donor.geo.inner,...donor.geo.outer,...a.rim];
   g.globalAlpha=open*.68*activity;mesh(g,donor.img,ref,dst,LIPS);g.globalAlpha=1;
  }
  if(gapArea>Math.max(baseArea*1.18,7)&&activity>.015){
   g.save();path(g,geo.inner);g.clip();fan(g,donor.img,donor.geo.inner,geo.inner);g.restore();
  }
  g.restore();mask(g,a.base);
 }
 class NaturalRenderer extends Renderer{
  constructor(data,extra,extraRight,prepared){super(data);this.extra=[extra,extraRight];this.prepared=prepared;this.intensities=[.75,.55];this.profile='natuerlich';this.oldMode=false}
  async init(){if(!await super.init())return false;
   try{
    for(const [i,a] of this.actors.entries()){
     a.extra={};if(this.extra[i]?.poses)for(const [k,p] of Object.entries(this.extra[i].poses)){const img=new Image();img.src=p.image;await img.decode();if(img.width===a.box.w&&img.height===a.box.h)a.extra[k]={img,geo:p.geo}}
     a.mouthWidth=axis(a.base).w;a.stages={};a.layer=cv(a.box.w,a.box.h);a.current=a.base;a.rendered=null;a.level=0;a.active=0;a.lastGeometry=null;a.last=null;a.contact=false;a.renderedContact=null;
     // New left vowel photos are registered once in development; their smaller
     // shapes guide the matching families. Other families use verified RC sources.
     const choices={aa:['aa_1','aa_1','aa_2','aa_3'],E:['E_1','E_1','E_2','E_3'],O:['O_1','O_1','O_2','O_3'],U:['U_1','U_1','U_2','U_3']};
     for(const key of FAMILIES){const old=a.poses[key];
      a.stages[key]=this.prepared?.actors?.[i]?.stages?.[key]||LEVELS.map((v,j)=>stablePose(a.base,(a.extra[choices[key]?.[j]]||old).geo,old.geo,key,v,i));
     }
     // The new right photos have cooler lighting and a larger identity residual;
     // use their measured articulation only, not their skin or lip pigment.
     a.oralDonor=(i===0?a.extra.aa_2:null)||a.poses.aa;
     if(poly(a.oralDonor.geo.inner)<12)a.oralDonor=a.poses.aa;
    }
    return true;
   }catch(e){this.error=e.message;this.ready=false;return false}
  }
  reset(){super.reset();for(const a of this.actors){a.current=a.base;a.rendered=null;a.level=0;a.active=0;a.lastGeometry=null;a.last=null;a.contact=false;a.renderedContact=null}}
  target(i,p,allow,model,gain,dt){
   if(this.oldMode)return super.target(i,p,allow,model,gain,dt);
   const a=this.actors[i];if(!a)return;dt=clamp(dt,1,80);
   let w=allow?softHeuristic(p):{neutral:1};
   if(allow&&model){const m={};for(const [raw,v] of Object.entries(model)){const key=MODELMAP[raw.replace('viseme_','')];if(key&&Number.isFinite(v)&&v>.015)m[key]=(m[key]||0)+v}
    const sum=Object.values(m).reduce((s,v)=>s+v,0);if(sum>.12){
     const result={};for(const k of KEYS)result[k]=.75*(m[k]||0)/sum+.25*(w[k]||0);w=result;
     const c=clamp(((m.PP||0)/sum-.42)/.35);for(const k of KEYS)w[k]*=1-c;w.PP+=c;
    }
   }
   let total=0;const closure=(w.PP||0)>.55;
   for(const k of KEYS){const from=a.weights[k]||0,to=w[k]||0,ms=!allow?75:closure?25:k==='PP'&&to>from?22:64;
    a.weights[k]=from+(to-from)*(1-Math.exp(-dt/ms));if(a.weights[k]<.00001)a.weights[k]=0;total+=a.weights[k]}
   if(total>0)for(const k of KEYS)a.weights[k]/=total;
   const strength=allow?clamp(this.intensities[i]*(PROFILE[this.profile]||1)*gain*(.74+.26*clamp((p?.j||0)/.75))):0;
   a.level+=(strength-a.level)*(1-Math.exp(-dt/(allow?49:94)));
   a.active=1-(a.weights.neutral||0);
   if(!allow&&a.active<.008){a.weights={neutral:1};a.level=0;a.active=0;a.current=a.base;a.lastGeometry=a.base;return}
   const goal=weightedShape(a,a.weights,a.level),ms=closure?22:38;
   const blend=1-Math.exp(-dt/ms);
   // Continuous geometry, independent of which class happens to rank first.
   // Velocity limit is in original-patch coordinates (2x source image).
   const maxMove=(closure?3.5:2.1)*dt/16.67;
   a.current={inner:a.current.inner.map((v,j)=>{const q=mix(v,goal.inner[j],blend),d=dist(v,q);return d>maxMove?mix(v,q,maxMove/d):q}),outer:a.current.outer.map((v,j)=>{const q=mix(v,goal.outer[j],blend),d=dist(v,q);return d>maxMove?mix(v,q,maxMove/d):q})};
   a.lastGeometry=a.current;
   const contact=a.weights.FF||0,small=poly(a.current.inner)<a.mouthWidth*2.0;
   if(small&&contact>.62)a.contact=true;
   else if(contact<.25)a.contact=false;
  }
  draw(g,i){
   if(this.oldMode)return super.draw(g,i);
   const a=this.actors[i];if(!a||a.active<.008||a.level<.004)return;
   if(shapeDistance(a.rendered,a.current)>.10||!a.rendered||a.renderedContact!==a.contact){renderNatural(a,a.current,a.layer,a.active,a.contact);a.rendered=a.current;a.renderedContact=a.contact}
   g.drawImage(a.layer,a.crop.x+a.box.x/2,a.crop.y+a.box.y/2,a.box.w/2,a.box.h/2);
  }
  renderGrade(i,key,level){const a=this.actors[i],c=cv(a.box.w,a.box.h);if(key==='neutral'||level===0)return c;renderNatural(a,stageGeo(a,key,level),c,1,key==='FF');return c}
 }


 // Version 1.2: the stable 1.1 geometry is independent of tooth exposure.
 // Use one photographed upper-tooth strip per actor, never the lower tooth row.
 function oralStrip(a){
  const donor=a.poses.SS||a.poses.E,src=donor.geo.inner;
  const upper=src.slice(0,11),lower=upper.map((p,j)=>src[(N-j)%N]);
  const edge=upper.map((p,j)=>mix(p,lower[j],.48));
  const c=cv(a.box.w,a.box.h),g=c.getContext('2d');
  g.drawImage(donor.img,0,0);
  const m=cv(a.box.w,a.box.h),mg=m.getContext('2d');
  mg.fillStyle='#fff';mg.filter='blur(.8px)';path(mg,[...upper,...edge.slice().reverse()]);mg.fill();
  g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);g.globalCompositeOperation='source-over';
  return {img:c,upper,edge};
 }
 function renderBalanced(a,geo,layer,exposure){
  // 1.1 skin, lips and dark photographic oral texture remain unchanged.
  renderNatural(a,geo,layer,1,false);
  if(exposure<.012||poly(geo.inner)<=Math.max(poly(a.base.inner)*1.25,8))return;
  const g=layer.getContext('2d'),src=a.toothStrip,upper=geo.inner.slice(0,11);
  const lower=upper.map((p,j)=>geo.inner[(N-j)%N]);
  const fraction=.30+.22*clamp(exposure);
  const edge=upper.map((p,j)=>mix(p,lower[j],fraction));
  // One upper tooth row, continuously revealed inside the actual lip opening.
  // Source feathering prevents a hard artificial stripe at its bottom edge.
  g.save();path(g,geo.inner);g.clip();g.globalAlpha=clamp(exposure);
  for(let j=0;j<10;j++){
   const k=j+1;
   triangle(g,src.img,[src.upper[j],src.upper[k],src.edge[j]],[upper[j],upper[k],edge[j]]);
   triangle(g,src.img,[src.upper[k],src.edge[k],src.edge[j]],[upper[k],edge[k],edge[j]]);
  }
  g.restore();
 }
 class BalancedRenderer extends NaturalRenderer{
  constructor(...args){super(...args);this.intensities=[.65,.45];this.teeth=[.72,.76];this.naturalMode=false;}
  async init(){if(!await super.init())return false;
   for(const a of this.actors){a.toothStrip=oralStrip(a);a.exposure=0;a.renderedExposure=-1}
   return true;
  }
  reset(){super.reset();for(const a of this.actors){a.exposure=0;a.renderedExposure=-1}}
  target(i,p,allow,model,gain,dt){
   if(this.oldMode||this.naturalMode)return super.target(i,p,allow,model,gain,dt);
   const a=this.actors[i];if(!a)return;
   const previous=a.current;
   super.target(i,p,allow,model,gain,dt);
   if(a.active<.008){a.exposure=0;return}
   const w=a.weights,closure=w.PP||0;
   // Smooth the remaining lateral and vertical motion, but permit fast closures.
   const ax=axis(a.base),k=1-Math.exp(-dt/(closure>.55?9:35));
   if(previous&&a.current){
    const slow=(v,q)=>{const u=ax.local(v),z=ax.local(q),x=u[0]+(z[0]-u[0])*k,y=u[1]+(z[1]-u[1])*(closure>.55?1:Math.min(1,k*1.6));return ax.global([x,y])};
    a.current={inner:a.current.inner.map((q,j)=>slow(previous.inner[j],q)),outer:a.current.outer.map((q,j)=>slow(previous.outer[j],q))};
    a.lastGeometry=a.current;
   }
   const oral=1.05*(w.E||0)+1.15*(w.SS||0)+1.28*(w.FF||0)+.29*(w.aa||0)+.30*(w.L||0)+.23*(w.KG||0)+.18*(w.CH||0)+.13*(w.relaxed||0)+.035*((w.O||0)+(w.U||0));
   const opening=clamp((poly(a.current.inner)-poly(a.base.inner))/(a.mouthWidth*.9));
   const target=allow?clamp(oral*1.8*this.teeth[i])*opening*(1-clamp(closure*1.7)):0;
   a.exposure+=(target-a.exposure)*(1-Math.exp(-dt/(target>a.exposure?54:closure>.55?16:65)));
   if(a.exposure<.005)a.exposure=0;
  }
  draw(g,i){
   if(this.oldMode||this.naturalMode)return super.draw(g,i);
   const a=this.actors[i];if(!a||a.active<.008||a.level<.004)return;
   if(shapeDistance(a.rendered,a.current)>.09||!a.rendered||Math.abs(a.renderedExposure-a.exposure)>.012){
    renderBalanced(a,a.current,a.layer,a.exposure);a.rendered=a.current;a.renderedExposure=a.exposure;
   }
   g.drawImage(a.layer,a.crop.x+a.box.x/2,a.crop.y+a.box.y/2,a.box.w/2,a.box.h/2);
  }
  renderGrade(i,key,level,exposure){
   if(this.oldMode||this.naturalMode)return super.renderGrade(i,key,level);
   const a=this.actors[i],c=cv(a.box.w,a.box.h);if(key==='neutral'||level===0)return c;
   const vis={aa:.28,E:.85,SS:.95,FF:.92,L:.30,KG:.22,CH:.18,relaxed:.15,O:.04,U:.02,PP:0};
   renderBalanced(a,stageGeo(a,key,level),c,exposure??(vis[key]||0)*this.teeth[i]);return c;
  }
 }

 return {Renderer,NaturalRenderer,BalancedRenderer,AudioAdapter,geometry,affine,heuristic,stablePose,weightedShape,stageGeo,axis,shapeDistance};
})();
