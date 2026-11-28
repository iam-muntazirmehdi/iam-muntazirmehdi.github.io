import { profile } from "./data.js?v=11";

// Extra motion and the hidden level. The portfolio works fully without this file.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const small=innerWidth<700;
const COLORS=["#00E5FF","#8B5CFF","#FF2BD6","#39FF9F"];
const rand=(a,b)=>a+Math.random()*(b-a);
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};

// One shared pattern for animation: about 30 fps, and only while on screen.
function loop(target,draw){
 let frame=0,seen=false,last=0;
 const tick=now=>{frame=requestAnimationFrame(tick);if(now-last<32)return;last=now;draw(now/1000)};
 const update=()=>{const run=seen&&!document.hidden&&!calm;if(run&&!frame)frame=requestAnimationFrame(tick);if(!run&&frame){cancelAnimationFrame(frame);frame=0}if(calm&&seen)draw(0)};
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;update()}).observe(target);
 document.addEventListener("visibilitychange",update);
}
function fit(canvas){const w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;return true}return false}

// Hero: a different technology background for every slide.
const hero=$(".hero"),fx=make("canvas","hero-fx");fx.setAttribute("aria-hidden","true");hero.prepend(fx);
const ctx=fx.getContext("2d");
let mode=0,nodes=[],traces=[],drops=[],star=null;
function build(){const w=fx.width,h=fx.height;
 nodes=Array.from({length:small?26:55},()=>({x:rand(0,w),y:rand(0,h),vx:rand(-.5,.5),vy:rand(-.5,.5)}));
 traces=Array.from({length:small?14:30},(_,i)=>{let x=rand(0,w),y=rand(0,h);const p=[[x,y]];for(let k=0;k<4;k++){if(k%2)y+=rand(-110,110);else x+=rand(-170,170);p.push([x,y])}return{p,c:COLORS[i%4],s:rand(50,130)}});
 drops=Array.from({length:Math.ceil(w/(small?26:30))},(_,i)=>({x:i*(small?26:30),y:rand(0,h),s:rand(3,9),c:COLORS[i%4]}));
}
const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
const line=pts=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()};
const scenes=[
 function neural(t,w,h){ctx.lineWidth=1;nodes.forEach((a,i)=>{a.x=(a.x+a.vx+w)%w;a.y=(a.y+a.vy+h)%h;
  for(let j=i+1;j<nodes.length;j++){const b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<140){ctx.globalAlpha=1-d/140;ctx.strokeStyle=COLORS[i%2];line([[a.x,a.y],[b.x,b.y]]);if((i+j)%7===0){const k=(t*.8+i*.13)%1;dot(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,2.5,COLORS[3])}}}
  ctx.globalAlpha=1;dot(a.x,a.y,2.2,COLORS[i%3])})},
 function circuit(t){ctx.lineWidth=1.5;traces.forEach(r=>{ctx.strokeStyle=r.c;ctx.setLineDash([]);ctx.globalAlpha=.25;line(r.p);ctx.globalAlpha=1;ctx.setLineDash([34,260]);ctx.lineDashOffset=-t*r.s;ctx.lineWidth=2.5;line(r.p);ctx.lineWidth=1.5;const e=r.p[r.p.length-1];dot(e[0],e[1],3,r.c);dot(r.p[0][0],r.p[0][1],3,r.c)});ctx.setLineDash([])},
 function stream(t,w,h){ctx.font="14px monospace";drops.forEach((d,i)=>{d.y=(d.y+d.s)%(h+180);for(let k=0;k<10;k++){ctx.globalAlpha=1-k/10;ctx.fillStyle=k?d.c:"#ffffff";ctx.fillText("01<>{}[]/*AI"[(i*7+k*3+Math.floor(t*4))%12],d.x,d.y-k*17)}});ctx.globalAlpha=1},
 function grid(t,w,h){const top=h*.52;const g=ctx.createLinearGradient(0,top-150,0,top);g.addColorStop(0,COLORS[2]);g.addColorStop(1,COLORS[1]);ctx.fillStyle=g;ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(w*.72,top,Math.min(150,w*.22),Math.PI,0);ctx.fill();ctx.globalAlpha=.8;ctx.lineWidth=1.2;ctx.strokeStyle=COLORS[2];
  for(let i=0;i<14;i++){const k=((i+t*1.4)%14)/14,y=top+k*k*(h-top);line([[0,y],[w,y]])}
  ctx.strokeStyle=COLORS[0];for(let i=-12;i<=12;i++)line([[w/2+i*w*.025,top],[w/2+i*w*.19,h]]);ctx.globalAlpha=1}
];
loop(hero,t=>{if(fit(fx))build();const w=fx.width,h=fx.height;if(!w||!h)return;ctx.clearRect(0,0,w,h);scenes[mode](t,w,h);
 if(!star&&Math.random()<.025)star={x:rand(w*.2,w),y:rand(0,h*.35),life:1};
 if(star){star.x-=16;star.y+=7;star.life-=.045;ctx.globalAlpha=Math.max(0,star.life);ctx.strokeStyle="#d9fbff";ctx.lineWidth=2;line([[star.x,star.y],[star.x+75,star.y-33]]);ctx.globalAlpha=1;if(star.life<=0)star=null}});

// Slide progress bar and a short warp when the scene changes.
const slides=$$(".hero-slide"),bar=make("div","slide-progress");bar.append(make("i"));$(".slider-controls").after(bar);
const restart=(node,cls)=>{node.classList.remove(cls);void node.offsetWidth;node.classList.add(cls)};
restart(bar,"run");
slides.forEach((slide,i)=>new MutationObserver(()=>{if(slide.classList.contains("is-active")&&mode!==i){mode=i;restart(fx,"warp");restart(bar,"run");if(calm)ctx.clearRect(0,0,fx.width,fx.height)}}).observe(slide,{attributes:true,attributeFilter:["class"]}));
$(".hero-slider").addEventListener("mouseleave",()=>restart(bar,"run"));

// Counters.
if(!calm)$$(".stats b").forEach(b=>{const m=b.textContent.match(/^(\d+)(\D*)$/);if(!m)return;const end=+m[1],width=m[1].length,start=performance.now();const step=now=>{const k=Math.max(0,Math.min(1,(now-start-500)/1400));b.textContent=String(Math.round(end*k)).padStart(width,"0")+m[2];if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)});

// Cards fly in with depth, headings get a light sweep.
const flyer=new IntersectionObserver(entries=>entries.filter(e=>e.isIntersecting).forEach((e,i)=>{e.target.style.setProperty("--delay",(i*90)+"ms");e.target.classList.add("fly-in");flyer.unobserve(e.target)}),{threshold:.15});
$$(".fact,.timeline-item,.skill-card,.project-card,.education-card,.tag,.cert-list div,.contact-links a,.section-heading").forEach(n=>flyer.observe(n));

// 3D skill sphere built from data.js.
const sphere=$(".skill-orbit");
if(sphere){const names=[...new Set(Object.values(profile.skills).flat())];sphere.className="skill-sphere";sphere.setAttribute("aria-hidden","true");sphere.textContent="";
 const items=names.map((name,i)=>{const n=make("span","",name);n.style.color=COLORS[i%4];sphere.append(n);const y=1-(i+.5)*2/names.length,r=Math.sqrt(1-y*y),a=i*2.39996;return{n,x:Math.cos(a)*r,y,z:Math.sin(a)*r}});
 let spin=.5,angle=0;
 sphere.addEventListener("pointermove",e=>{const r=sphere.getBoundingClientRect();spin=((e.clientX-r.left)/r.width-.5)*3});
 sphere.addEventListener("pointerleave",()=>spin=.5);
 loop(sphere,()=>{angle+=spin*.033;const R=sphere.clientWidth*.4,c=Math.cos(angle),s=Math.sin(angle);items.forEach(o=>{const x=o.x*c+o.z*s,z=o.z*c-o.x*s,d=(z+1)/2;o.n.style.transform="translate(-50%,-50%) translate("+(x*R)+"px,"+(o.y*R)+"px) scale("+(.7+d*.5)+")";o.n.style.opacity=.25+d*.75;o.n.style.zIndex=Math.round(d*100)})});
}

// Button ripple and gentle mouse parallax.
$$(".primary").forEach(b=>b.addEventListener("pointerdown",e=>{const r=b.getBoundingClientRect(),s=make("span","ripple");s.style.left=(e.clientX-r.left)+"px";s.style.top=(e.clientY-r.top)+"px";b.append(s);setTimeout(()=>s.remove(),650)}));
if(!calm&&matchMedia("(pointer:fine)").matches)hero.addEventListener("pointermove",e=>{hero.style.setProperty("--px",((e.clientX/innerWidth-.5)*-22).toFixed(1)+"px");hero.style.setProperty("--py",((e.clientY/innerHeight-.5)*-16).toFixed(1)+"px")},{passive:true});

// Hidden level: five data cores unlock Level 2.
const KEY="muntazir-cores";
const places=[["about","start where my story begins"],["experience","look along my career path"],["skills","check my toolkit"],["projects","search my selected work"],["education","visit the learning trajectory"]];
let found=new Set();
try{const saved=JSON.parse(sessionStorage.getItem(KEY)||"[]");if(Array.isArray(saved))found=new Set(saved.filter(id=>places.some(p=>p[0]===id)))}catch{found=new Set()}
const toast=make("div","toast");toast.setAttribute("role","status");document.body.append(toast);
let toastTimer=0;
const say=text=>{toast.textContent=text;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3600)};
const counter=make("button","core-counter");counter.type="button";document.body.append(counter);
const total=places.length;
const done=()=>found.size>=total;
const paint=()=>{counter.textContent=done()?"◆ Enter Level 2":"◆ "+found.size+"/"+total+" cores"};
places.forEach(([id])=>{const core=make("button","data-core");core.type="button";core.setAttribute("aria-label","Collect hidden data core");core.hidden=found.has(id);$("#"+id).append(core);
 core.addEventListener("click",()=>{found.add(id);try{sessionStorage.setItem(KEY,JSON.stringify([...found]))}catch{}core.hidden=true;paint();restart(counter,"bump");if(done()){say("All cores collected. Level 2 unlocked!");setTimeout(openLevel,900)}else say("Data core "+found.size+" of "+total+" collected.")})});
counter.addEventListener("click",()=>{if(done())return openLevel();const next=places.find(p=>!found.has(p[0]));say("Hint: "+next[1]+". Tap the glowing diamond. Press ~ or tap the logo 5 times for a terminal.")});
paint();

function dialog(cls,label){const d=make("dialog",cls);d.setAttribute("aria-label",label);document.body.append(d);d.addEventListener("close",()=>document.body.classList.remove("locked"));return d}
const show=d=>{if(!d.open){d.showModal();document.body.classList.add("locked")}};

// Level 2: a neon tunnel with project portals.
const level=dialog("level2","Level 2");
const tunnel=make("canvas"),exit=make("button","level-exit","Exit Level 2 ×"),portals=make("div","portals");exit.type="button";
profile.projects.forEach((p,i)=>{const card=make("article","portal");card.style.setProperty("--c",COLORS[i%4]);card.style.setProperty("--delay",(i*.18)+"s");card.append(make("small","","PORTAL 0"+(i+1)),make("h3","",p.name),make("b","",p.stack),make("p","",p.description));portals.append(card)});
level.append(tunnel,exit,make("h2","","LEVEL 2 · PROJECT PORTALS"),portals);
exit.addEventListener("click",()=>level.close());
const t2=tunnel.getContext("2d");
loop(tunnel,t=>{fit(tunnel);const w=tunnel.width,h=tunnel.height,cx=w/2,cy=h/2,max=Math.hypot(cx,cy);t2.fillStyle="#050714";t2.fillRect(0,0,w,h);
 for(let i=0;i<18;i++){const k=((i/18+t*.22)%1),r=k*k*max*1.15,a=t*.25+i*.2;t2.strokeStyle=COLORS[i%3];t2.globalAlpha=k*.7;t2.lineWidth=1+k*2;t2.beginPath();for(let s=0;s<=6;s++){const x=cx+Math.cos(a+s*Math.PI/3)*r,y=cy+Math.sin(a+s*Math.PI/3)*r;s?t2.lineTo(x,y):t2.moveTo(x,y)}t2.stroke()}
 for(let i=0;i<40;i++){const a=i*2.39996,k=(i*.137+t*.55)%1,r=k*k*max;t2.strokeStyle=COLORS[i%4];t2.globalAlpha=k;t2.beginPath();t2.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);t2.lineTo(cx+Math.cos(a)*r*1.12,cy+Math.sin(a)*r*1.12);t2.stroke()}
 t2.globalAlpha=1});
function openLevel(){if(term.open)term.close();show(level)}

// Hidden terminal.
const term=dialog("terminal","Portfolio terminal");
const out=make("div","term-out"),form=make("form"),field=make("input"),shut=make("button","term-close","×");
field.setAttribute("aria-label","Terminal command");field.autocomplete="off";field.spellcheck=false;field.autocapitalize="off";field.placeholder="type help";shut.type="button";shut.setAttribute("aria-label","Close terminal");
form.append(make("span","","$"),field);term.append(shut,out,form);
const print=text=>{out.append(make("p","",text));out.scrollTop=out.scrollHeight};
print("Welcome. Type help to see the commands.");
const commands={
 help:()=>"help, about, skills, projects, contact, level2, clear, exit",
 about:()=>profile.name+" · "+profile.title+"\n"+profile.introduction,
 skills:()=>Object.entries(profile.skills).map(([k,v])=>k+": "+v.join(", ")).join("\n"),
 projects:()=>profile.projects.map(p=>"• "+p.name+" ("+p.stack+")").join("\n"),
 contact:()=>profile.email+"\n"+profile.linkedin+"\n"+profile.github
};
form.addEventListener("submit",e=>{e.preventDefault();const cmd=field.value.trim().toLowerCase();field.value="";if(!cmd)return;if(cmd==="clear"){out.textContent="";return}if(cmd==="exit")return term.close();print("$ "+cmd);
 if(cmd==="level2")return done()?openLevel():print("Locked: collect all data cores first ("+found.size+"/"+total+").");
 print(Object.hasOwn(commands,cmd)?commands[cmd]():"Unknown command. Type help.")});
shut.addEventListener("click",()=>term.close());
const openTerm=()=>{show(term);field.focus()};
document.addEventListener("keydown",e=>{if((e.key==="`"||e.key==="~")&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&!level.open){e.preventDefault();openTerm()}});
let taps=[];
$(".topbar .brand").addEventListener("click",()=>{const now=Date.now();taps=taps.filter(x=>now-x<2500).concat(now);if(taps.length>=5){taps=[];openTerm()}});
