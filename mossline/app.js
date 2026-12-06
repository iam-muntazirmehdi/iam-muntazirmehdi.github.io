(()=>{
"use strict";
/* Mossline scroll story.
   Performance rules this file follows:
   - one rAF loop that does nothing when nothing changed (idle skip)
   - style writes are cached and quantised, so unchanged values never touch the DOM
   - layout is measured only on resize, never inside the loop
   - no blur filters while scrolling; transitions use opacity + transform only (GPU-composited)
   - decoded video frames live in a small LRU bitmap cache, so drawing a frame is synchronous */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const r3=v=>Math.round(v*1000)/1000,r1=v=>Math.round(v*10)/10;

/* cached style writers */
function sO(el,v){v=r3(v);if(el._o!==v){el._o=v;el.style.opacity=v}}
function sT(el,s){if(el._t!==s){el._t=s;el.style.transform=s}}
function sV(el,show){const v=show?'visible':'hidden';if(el._v!==v){el._v=v;el.style.visibility=v}}
function vis(el,o){sO(el,o);sV(el,o>.001)}

const story=$('#story'),stage=$('.stage'),cv=$('#cv'),ctx=cv.getContext('2d',{alpha:false}),video=$('#push');
const cam=$('.cam'),camF=$('#camF'),plate=$('.plate'),fog=$('#fog');
const L0=$('#L0'),L1=$('#L1'),L2=$('#L2'),L3=$('#L3'),L4=$('#L4');
const gV=$('#gV'),gA=$('#gA'),gC=$('#gC');
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const small=()=>innerWidth<=820;

/* ---------- floating rock sprites: crop from the 1200x678 sheet ---------- */
const rocks=$$('.rock').map(el=>{
  const [x,y,w,h]=el.dataset.crop.split(',').map(Number),img=el.querySelector('img');
  img.style.width=(1200/w*100)+'%';
  img.style.left=(-x/w*100)+'%';
  img.style.top=(-y/h*100)+'%';
  return {el,x:+el.dataset.x,y:+el.dataset.y,d:+el.dataset.d};
});

/* ---------- split text into words ---------- */
const acct=$('#acct');
acct.innerHTML=acct.textContent.trim().split(/\s+/).map(w=>'<span>'+w+'</span>').join(' ');
const acctW=[...acct.children];
const vWords=$$('#vH .vw');
const hs=$$('.hs'),rows=$$('.feats .row');

/* ---------- click toggles (one at a time) ---------- */
function exclusive(list){
  list.forEach(el=>{
    const t=()=>{const on=el.classList.contains('on');list.forEach(o=>o.classList.remove('on'));if(!on)el.classList.add('on')};
    el.addEventListener('click',t);
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}});
  });
}
exclusive(hs);exclusive(rows);

/* ---------- measured geometry (only refreshed on resize) ---------- */
let SH=innerHeight,range=1,top0=0;
function measure(){
  SH=stage.offsetHeight||innerHeight;
  range=Math.max(1,story.offsetHeight-SH);
  top0=story.getBoundingClientRect().top+scrollY;
}

/* ---------- hero headline placement ---------- */
function layoutHero(){
  const W=stage.clientWidth,H=stage.clientHeight;
  const copy=$('.hero-copy'),h1=copy.querySelector('h1'),ln=h1.querySelector('.ln'),sp=ln.querySelector('span');
  if(W<=820){copy.style.top='';h1.style.fontSize='';return}
  const bw=W*1.06,bh=H*1.12,k=Math.max(bw/1600,bh/900);
  const fernTop=-.09*H+(bh-900*k)/2+245*k+.06*H;
  let fs=Math.min(104,72*k);
  h1.style.fontSize=fs+'px';
  const lw=sp.getBoundingClientRect().width;
  if(lw>W*.86){fs*=W*.86/lw;h1.style.fontSize=fs+'px'}
  copy.style.top=(fernTop+.5*fs-copy.offsetHeight)+'px';
}

/* ---------- video frame cache + canvas scrubbing ---------- */
const FPS=24;
let NF=0,frames=null,want=0,shown=-1,direct=false,dReady=false,pending=-1,dirty=true;
const queued=new Set();
const GW=small()?960:1600,GH=small()?540:900;
const grab=document.createElement('canvas');grab.width=GW;grab.height=GH;
const gctx=grab.getContext('2d');
const bmps=new Map(),MAXB=small()?18:10; /* LRU of decoded frames */

function store(i,q){
  if(queued.has(i))return;
  queued.add(i);
  try{
    gctx.drawImage(video,0,0,GW,GH);
    grab.toBlob(b=>{if(b){frames[i]=b;if(i===want||shown<0)dirty=true}},'image/jpeg',q);
  }catch(e){queued.delete(i);goDirect()} /* frames can't be read (video host sends no CORS headers) */
}
function nearest(w){
  if(!frames)return -1;
  if(frames[w])return w;
  for(let k=1;k<NF;k++){
    if(w-k>=0&&frames[w-k])return w-k;
    if(w+k<NF&&frames[w+k])return w+k;
  }
  return -1;
}
function paint(bmp){
  const cw=cv.width,ch=cv.height,s=Math.max(cw/bmp.width,ch/bmp.height);
  const dw=bmp.width*s,dh=bmp.height*s;
  ctx.drawImage(bmp,(cw-dw)/2,(ch-dh)/2,dw,dh);
}
function decode(n){
  if(pending===n||bmps.has(n)||!frames[n])return;
  pending=n;
  createImageBitmap(frames[n]).then(b=>{
    pending=-1;
    bmps.set(n,b);
    while(bmps.size>MAXB){const k=bmps.keys().next().value;bmps.get(k).close();bmps.delete(k)}
    dirty=true;
  }).catch(()=>{pending=-1});
}
/* called from the loop: synchronous when the frame is decoded, otherwise start decoding it */
function draw(){
  if(!frames)return;
  const n=nearest(want);
  if(n<0)return;
  const b=bmps.get(n);
  if(b){
    if(n!==shown){paint(b);shown=n;bmps.delete(n);bmps.set(n,b)}
    /* warm the next frame in the direction of travel */
    const nx=n+(want>=n?1:-1);
    if(nx>=0&&nx<NF&&frames[nx]&&!bmps.has(nx))decode(nx);
  }else decode(n);
}
/* canvas backing size: mobile URL-bar resizes change height only, so ignore those */
let cw0=0,ch0=0;
function sizeCanvas(force){
  const w=cv.clientWidth,h=cv.clientHeight;
  if(!w||!h)return;
  if(!force&&w===cw0&&Math.abs(h-ch0)<Math.max(120,ch0*.12))return;
  cw0=w;ch0=h;
  const d=Math.min(devicePixelRatio||1,small()?1.5:1.5);
  cv.width=Math.max(1,Math.round(w*d));
  cv.height=Math.max(1,Math.round(h*d));
  shown=-1;dirty=true;
}
function stepFrames(list){
  let n=0,cur=-1;
  const next=()=>{if(n>=list.length)return;cur=list[n++];video.currentTime=Math.min(cur/FPS,video.duration-.01)};
  video.addEventListener('seeked',()=>{if(cur>=0)store(cur,.84);next()});
  next();
}
function initFrames(){
  if(frames||!video.duration||!isFinite(video.duration))return;
  NF=Math.max(2,Math.round(video.duration*FPS));
  frames=new Array(NF);
  store(0,.9); /* frame 0 first: the hero hand-off depends on it */
  const all=Array.from({length:NF-1},(_,i)=>i+1);
  if('requestVideoFrameCallback' in video){
    const cb=(now,meta)=>{
      const i=Math.min(NF-1,Math.round(meta.mediaTime*FPS));
      if(i>0)store(i,.84);
      if(!video.ended)video.requestVideoFrameCallback(cb);
    };
    video.requestVideoFrameCallback(cb);
    video.addEventListener('ended',()=>{const miss=all.filter(i=>!queued.has(i));if(miss.length)stepFrames(miss)},{once:true});
    const pr=video.play();
    if(pr&&pr.catch)pr.catch(()=>stepFrames(all));
  }else stepFrames(all);
}
if(video.readyState>=2)initFrames();else video.addEventListener('loadeddata',initFrames,{once:true});

/* Fallback: if the video host refuses cross-origin reads, reload without CORS,
   show the video itself and seek it with scroll. */
function goDirect(){
  if(direct)return;direct=true;
  try{video.pause()}catch(e){}
  video.removeAttribute('crossorigin');
  video.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1;pointer-events:none';
  cam.insertBefore(video,plate);
  video.load();
}
video.addEventListener('error',goDirect);

/* ---------- pointer parallax (fine pointers only; touch devices skip it entirely) ---------- */
let mx=0,my=0,sx=0,sy=0;
if(fine&&!reduce)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});

/* ---------- per-frame controller ---------- */
const spark=$('#spark'),sparkLen=spark.getTotalLength?spark.getTotalLength():300;
spark.style.strokeDasharray=sparkLen;spark.style.strokeDashoffset=sparkLen;
const numEl=$('#num'),prog=$('#prog'),card=$('#card'),cred=$('#cred');
const vChip=$('#vChip'),vP=$('#vP');
let sp=0,last=0,numV=-1,sparkV=-1,progV=-1,running=true;

function tick(t){
  if(!running)return;
  const dt=Math.min(64,t-last||16.7);last=t;
  const p=clamp((scrollY-top0)/range);
  const moving=Math.abs(p-sp)>.00015;
  if(moving)sp+=(p-sp)*(1-Math.pow(.84,dt/16.7));else sp=p;
  const pm=Math.abs(mx-sx)>.0005||Math.abs(my-sy)>.0005;
  if(pm){sx+=(mx-sx)*.07;sy+=(my-sy)*.07}
  if(!moving&&!pm&&!dirty){requestAnimationFrame(tick);return} /* idle: zero work */

  const H=SH;

  /* video scrub */
  const vp=ease(seg(sp,.05,.70));
  if(NF){want=Math.round(vp*(NF-1));draw();dirty=false}
  else dirty=false;
  if(direct&&video.duration&&isFinite(video.duration)){
    const tt=vp*(video.duration-.05);
    if(!video.seeking&&Math.abs(video.currentTime-tt)>.02)video.currentTime=tt;
  }

  /* camera (the resting camera sits .06H lower, then settles) */
  const camY=H*.06*(1-ease(seg(sp,0,.1)));
  const tf='translate3d('+r1(-sx*20)+'px,'+r1(camY-sy*12)+'px,0)';
  sT(cam,tf);sT(camF,tf);

  /* hero plate + front ferns hand off to the video once frame 0 is cached */
  if(direct&&video.readyState>=2)dReady=true;
  const ready=direct?dReady:!!(frames&&frames[0]);
  const po=ready?1-seg(sp,.04,.07):1;
  sO(plate,po);
  sV(camF,po>.001);sO(camF,po);

  /* L0 / L1 fade out */
  const h0=seg(sp,0,.05);
  vis(L0,1-h0);sT(L0,'translate3d(0,'+r1(-h0*40)+'px,0)');
  vis(L1,1-seg(sp,0,.04));

  /* floating rocks fly past the camera (scale + fade, no blur) */
  const fp=seg(sp,.02,.2),fe=fp*fp;
  rocks.forEach(k=>{
    sV(k.el,fp<1);
    sO(k.el,1-seg(fp,.7,1));
    sT(k.el,'translate3d('+r1(k.x*fp*70+sx*-24*k.d)+'vw,'+r1(k.y*fp*60+sy*-16*k.d)+'vh,0) scale('+r3(1+fe*1.6*k.d)+')');
  });

  /* fog bank rolls in from the left */
  const fg=ease(seg(sp,.38,.47));
  sV(fog,fg>.001);sO(fog,fg);
  sT(fog,'translate3d('+r1((fg-1)*18+sx*-10)+'vw,'+r1(sy*-6)+'px,0)');

  /* L2 vision */
  const vIn=seg(sp,.16,.27),vOut=seg(sp,.34,.42);
  const vOn=vIn>0&&vOut<1;
  sV(L2,vOn);sO(L2,vOn?1:0);
  sO(gV,vOn?clamp(vIn*2)*(1-vOut):0);
  vWords.forEach((w,i)=>{
    const k=ease(clamp(vIn*1.6-i*.08));
    sT(w,'translate3d(0,'+r1((1-k)*26-vOut*56)+'px,0)');
    sO(w,k*(1-vOut));
  });
  const vo=clamp(vIn*2-.6)*(1-vOut);
  sO(vChip,vo);sO(vP,vo);
  const vt='translate3d(0,'+r1(-vOut*46)+'px,0)';
  sT(vChip,vt);sT(vP,vt);

  /* L3 accounting + hotspots */
  const aIn=seg(sp,.45,.55),aOut=seg(sp,.63,.68);
  const aOn=aIn>0&&aOut<1;
  sV(L3,aOn);sO(L3,aOn?1:0);
  sO(gA,aOn?aIn*(1-aOut):0);
  acctW.forEach((w,i)=>{
    const k=clamp(aIn*2.2-i/acctW.length*1.2);
    sO(w,(.15+.85*k)*(1-aOut));
  });
  hs.forEach((h,i)=>{
    const k=ease(seg(sp,.49+i*.02,.53+i*.02))*(1-aOut);
    sT(h,'translate3d('+r1(sx*-30)+'px,'+r1(sy*-20)+'px,0) scale('+r3(k)+')');
  });

  /* L4 station */
  const sIn=seg(sp,.72,.82);
  sV(L4,sIn>0);sO(L4,sIn>0?1:0);
  sO(gC,sIn);
  sO(cred,sIn);
  sT(cred,'translate3d(0,'+r1((1-sIn)*30)+'px,0)');
  const cIn=ease(seg(sp,.74,.86));
  sO(card,cIn);
  sT(card,'translate3d('+r1(sx*-14)+'px,'+r1((1-cIn)*60+sy*-10)+'px,0)');
  const nv=Math.round(24*seg(sp,.76,.9));
  if(nv!==numV){numV=nv;numEl.textContent=nv}
  const sv=Math.round(seg(sp,.77,.92)*100);
  if(sv!==sparkV){sparkV=sv;spark.style.strokeDashoffset=sparkLen*(1-sv/100)}
  rows.forEach((row,i)=>{
    const k=ease(seg(sp,.76+i*.025,.82+i*.025));
    sO(row,k);
    sT(row,'translate3d('+r1((1-k)*40)+'px,0,0)');
  });

  const pv=Math.round(sp*500);
  if(pv!==progV){progV=pv;prog.style.transform='scaleX('+pv/500+')'}
  requestAnimationFrame(tick);
}

/* ---------- solutions: tilt cards (fine pointers) + count-up stats ---------- */
if(fine&&!reduce){
  $$('.sc').forEach(c=>{
    let b=null,raf=0,ex=0,ey=0;
    const apply=()=>{raf=0;c.style.transform='perspective(900px) rotateY('+r1(ex*9)+'deg) rotateX('+r1(-ey*9)+'deg)'};
    c.addEventListener('pointerenter',()=>{b=c.getBoundingClientRect()});
    c.addEventListener('pointermove',e=>{
      if(!b)b=c.getBoundingClientRect();
      ex=(e.clientX-b.left)/b.width-.5;ey=(e.clientY-b.top)/b.height-.5;
      if(!raf)raf=requestAnimationFrame(apply);
    });
    c.addEventListener('pointerleave',()=>{b=null;c.style.transform=''});
  });
}
function countUp(el){
  const to=+el.dataset.to,dec=+(el.dataset.dec||0),suf=el.dataset.suf||'',t0=performance.now(),dur=1400;
  const fmt=v=>(el.dataset.fmt==='n'?Math.round(v).toLocaleString('en-US'):v.toFixed(dec))+suf;
  const f=now=>{const k=clamp((now-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=fmt(to*e);if(k<1)requestAnimationFrame(f)};
  requestAnimationFrame(f);
}
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$('.stat b').forEach(countUp);io.disconnect()}}),{threshold:.35});
  io.observe($('#stats'));
}else $$('.stat b').forEach(countUp);

/* ---------- pause everything when the tab is hidden ---------- */
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)running=false;
  else if(!running){running=true;last=0;dirty=true;requestAnimationFrame(tick)}
});

/* ---------- boot / resize ---------- */
let rz=0,lastW=innerWidth;
function onResize(){
  const wChanged=innerWidth!==lastW;lastW=innerWidth;
  measure();
  if(wChanged)layoutHero();
  sizeCanvas(wChanged);
  dirty=true;
}
addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(onResize,120)},{passive:true});
addEventListener('scroll',()=>{dirty=true},{passive:true});
measure();layoutHero();sizeCanvas(true);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measure();layoutHero()});
addEventListener('load',()=>{measure();layoutHero();sizeCanvas(true);dirty=true});
requestAnimationFrame(tick);
})();
