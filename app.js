import * as THREE from "three";
import { profile } from "./data.js?v=11";

const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sectionKeys=["projects","experience","skills","research","education","contact"];
const goTo=id=>document.getElementById(id)?.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"start"});

// Profile-driven content. All factual portfolio data remains in data.js.
$("#year").textContent=new Date().getFullYear();
$("#aboutText").textContent=profile.introduction;
$("#objective").textContent=profile.objective;
$("#experienceList").innerHTML=profile.experience.map((x,i)=>'<article class="timeline-item tilt-card reveal"><div class="timeline-date">'+esc(x.period)+' <span> / 0'+(i+1)+'</span></div><div><h3>'+esc(x.role)+'</h3><div class="company">'+esc(x.company)+'</div><p>'+esc(x.description)+'</p></div></article>').join("");
const chips=items=>items.map(x=>'<span class="chip">'+esc(x)+'</span>').join("");
$("#skillGrid").innerHTML=Object.entries(profile.skills).map(([name,items])=>'<article class="skill-card tilt-card"><h3>'+esc(name)+'</h3><div class="chips">'+chips(items)+'</div></article>').join("");
$("#projectGrid").innerHTML=profile.projects.map((p,i)=>'<article class="project-card tilt-card"><div class="number">PROJECT / 0'+(i+1)+'</div><h3>'+esc(p.name)+'</h3><div class="stack">'+esc(p.stack)+'</div><p>'+esc(p.description)+'</p><span class="card-corner" aria-hidden="true">↗</span></article>').join("");
$("#educationList").innerHTML=profile.education.map(x=>'<article class="education-card tilt-card"><div class="period">'+esc(x.period)+'</div><h3>'+esc(x.degree)+'</h3><p>'+esc(x.institution)+'</p><p>'+esc(x.detail)+'</p></article>').join("");
$("#researchTags").innerHTML=profile.research.map(x=>'<span class="tag">'+esc(x)+'</span>').join("");
$("#certList").innerHTML=profile.certificates.map(x=>'<div>✦ &nbsp;'+esc(x)+'</div>').join("");
$("#contactLinks").innerHTML='<a href="mailto:'+esc(profile.email)+'">✉ &nbsp; '+esc(profile.email)+'</a><a href="tel:'+esc(profile.phone.replace(/\s/g,""))+'">☎ &nbsp; '+esc(profile.phone)+'</a><a href="'+esc(profile.linkedin)+'" target="_blank" rel="noopener noreferrer">in &nbsp; LinkedIn ↗</a><a href="'+esc(profile.github)+'" target="_blank" rel="noopener noreferrer">⌘ &nbsp; GitHub ↗</a>';

// Cinematic four-scene hero slider with accessible manual controls.
const slides=$$(".hero-slide"),dots=$$("#sliderDots button"),count=$("#slideCount");
let slideIndex=0,slideTimer=0;
function showSlide(next){slideIndex=(next+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle("is-active",i===slideIndex);s.setAttribute("aria-hidden",String(i!==slideIndex));});dots.forEach((d,i)=>{d.classList.toggle("active",i===slideIndex);d.setAttribute("aria-pressed",String(i===slideIndex));});count.textContent=String(slideIndex+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");}
function startSlider(){if(reduced.matches||document.hidden)return;clearInterval(slideTimer);slideTimer=setInterval(()=>showSlide(slideIndex+1),6500)}
$("#slidePrev").addEventListener("click",()=>{showSlide(slideIndex-1);startSlider()});
$("#slideNext").addEventListener("click",()=>{showSlide(slideIndex+1);startSlider()});
dots.forEach((d,i)=>d.addEventListener("click",()=>{showSlide(i);startSlider()}));
$(".hero-slider").addEventListener("mouseenter",()=>clearInterval(slideTimer));
$(".hero-slider").addEventListener("mouseleave",startSlider);
document.addEventListener("visibilitychange",()=>document.hidden?clearInterval(slideTimer):startSlider());
showSlide(0);startSlider();

// 3D solar portfolio universe. Renderer failure never blocks the rest of the site.
const mount=$("#universe"),viewToggle=$("#viewToggle");
let renderer=null,scene=null,camera=null,planetObjects=[],animationFrame=0,sceneVisible=true,pageVisible=!document.hidden,contextLost=false,exploreMode=false,dragging=false,dragged=false,downX=0,downY=0,lastX=0,lastY=0,targetRotation=0,targetTilt=0,cameraTarget=null;
const fallback='<div class="universe-fallback"><strong>3D scene unavailable</strong><p>Your browser could not initialize WebGL. The complete portfolio remains available below.</p><a href="#projects">Explore projects ↗</a></div>';
let fallbackNode=null;
try{
 const compact=window.matchMedia("(max-width:700px)").matches;
 renderer=new THREE.WebGLRenderer({antialias:!compact,alpha:true,powerPreference:compact?"low-power":"high-performance"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,compact?1:1.35));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.15;
 mount.appendChild(renderer.domElement);
 scene=new THREE.Scene();
 scene.fog=new THREE.FogExp2(0x050714,.012);
 camera=new THREE.PerspectiveCamera(43,1,.1,180);
 camera.position.set(0,1.3,18);
 scene.add(new THREE.AmbientLight(0x8c9bdc,1.25));
 const keyLight=new THREE.PointLight(0x00e5ff,145,75);keyLight.position.set(-5,5,7);scene.add(keyLight);
 const fillLight=new THREE.PointLight(0x8b5cff,115,70);fillLight.position.set(5,-3,5);scene.add(fillLight);
 const rimLight=new THREE.PointLight(0xff2bd6,95,65);rimLight.position.set(1,4,-7);scene.add(rimLight);
 const violetLight=new THREE.PointLight(0x9a72ff,60,45);violetLight.position.set(7,4,-5);scene.add(violetLight);
 const world=new THREE.Group();scene.add(world);
 const makePlanet=(radius,color,roughness=.32,metalness=.5)=>new THREE.Mesh(new THREE.SphereGeometry(radius,32,24),new THREE.MeshStandardMaterial({color,roughness,metalness}));
 const central=new THREE.Group();world.add(central);
 const globe=makePlanet(2.05,0x244a86,.28,.42);globe.material.emissive=new THREE.Color(0x063c78);globe.material.emissiveIntensity=1.35;central.add(globe);
 const aura=new THREE.Mesh(new THREE.SphereGeometry(2.18,32,24),new THREE.MeshBasicMaterial({color:0x00e5ff,transparent:true,opacity:.2,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));central.add(aura);
 const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(2.32,32,24),new THREE.MeshBasicMaterial({color:0x8b5cff,transparent:true,opacity:.19,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));central.add(atmosphere);
 const glowCanvas=document.createElement("canvas");glowCanvas.width=glowCanvas.height=256;const glowCtx=glowCanvas.getContext("2d");const glowGradient=glowCtx.createRadialGradient(128,128,12,128,128,128);glowGradient.addColorStop(0,"rgba(0,229,255,.48)");glowGradient.addColorStop(.32,"rgba(139,92,255,.22)");glowGradient.addColorStop(1,"rgba(255,43,214,0)");glowCtx.fillStyle=glowGradient;glowCtx.fillRect(0,0,256,256);const glowTexture=new THREE.CanvasTexture(glowCanvas);const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:0xffffff,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.set(0,0,-2.7);halo.scale.set(10.5,10.5,1);scene.add(halo);
 const ringA=new THREE.Mesh(new THREE.TorusGeometry(2.72,.018,6,96),new THREE.MeshBasicMaterial({color:0x00e5ff,transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));ringA.rotation.x=1.08;central.add(ringA);
 const ringB=new THREE.Mesh(new THREE.TorusGeometry(3.04,.012,6,96),new THREE.MeshBasicMaterial({color:0xff2bd6,transparent:true,opacity:.52,blending:THREE.AdditiveBlending}));ringB.rotation.set(1.18,.22,.2);central.add(ringB);
 const continents=new THREE.Group();central.add(continents);
 for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1),r=.025+Math.random()*.04;const dot=new THREE.Mesh(new THREE.SphereGeometry(r,8,8),new THREE.MeshBasicMaterial({color:i%4===0?0x9f8cff:0x64eaff}));dot.position.set(2.055*Math.sin(b)*Math.cos(a),2.055*Math.cos(b),2.055*Math.sin(b)*Math.sin(a));continents.add(dot);}
 const moonPivot=new THREE.Group();central.add(moonPivot);const moon=makePlanet(.22,0xd0c9ff,.2,.3);moon.position.x=2.8;moonPivot.add(moon);
 // Efficient point clouds rather than hundreds of independent star meshes.
 const starCount=compact?420:820,starPositions=new Float32Array(starCount*3),starColors=new Float32Array(starCount*3);
 for(let i=0;i<starCount;i++){const r=18+Math.random()*65,a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1);starPositions.set([r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)],i*3);const c=new THREE.Color(i%8===0?0xa88cff:0x82dfff);starColors.set([c.r,c.g,c.b],i*3);}
 const starGeo=new THREE.BufferGeometry();starGeo.setAttribute("position",new THREE.BufferAttribute(starPositions,3));starGeo.setAttribute("color",new THREE.BufferAttribute(starColors,3));
 const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({size:.075,vertexColors:true,transparent:true,opacity:.86,sizeAttenuation:true}));scene.add(stars);
 const destinations=[
  {key:"projects",name:"Projects",color:0x8b78ff,radius:.63,orbit:5.0,height:1.35,speed:.23,phase:0},
  {key:"experience",name:"Experience",color:0x00e5ff,radius:.53,orbit:6.5,height:-1.35,speed:-.17,phase:2.1},
  {key:"skills",name:"Skills",color:0x39ff9f,radius:.48,orbit:4.3,height:-2.35,speed:.3,phase:4.2},
  {key:"research",name:"Research",color:0x8b5cff,radius:.58,orbit:8.4,height:2.45,speed:.12,phase:5.2},
  {key:"education",name:"Education",color:0xff2bd6,radius:.43,orbit:3.7,height:.15,speed:-.25,phase:1.2},
  {key:"contact",name:"Contact",color:0x78b9ff,radius:.42,orbit:9.6,height:-2.65,speed:-.1,phase:3.2}
 ];
 const labelSprite=label=>{const c=document.createElement("canvas");c.width=384;c.height=96;const ctx=c.getContext("2d");ctx.fillStyle="#e8f9ff";ctx.font="600 30px Arial";ctx.textAlign="center";ctx.fillText(label.toUpperCase(),192,48);const tex=new THREE.CanvasTexture(c);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sp.scale.set(1.8,.45,1);return sp};
 destinations.forEach((d,i)=>{
  const pivot=new THREE.Group();world.add(pivot);
  const planet=makePlanet(d.radius,d.color,.2,.48);planet.material.emissive=new THREE.Color(d.color);planet.material.emissiveIntensity=.5;planet.position.set(d.orbit,d.height,0);planet.userData.key=d.key;pivot.add(planet);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(d.radius*1.3,20,16),new THREE.MeshBasicMaterial({color:d.color,transparent:true,opacity:.11,side:THREE.BackSide}));glow.position.copy(planet.position);pivot.add(glow);
  const label=labelSprite(d.name);label.position.set(d.orbit+(i%2?-.95:.95),d.height+d.radius+.72,i%2?.35:-.35);label.scale.set(1.55,.39,1);pivot.add(label);
  const orbit=new THREE.Mesh(new THREE.TorusGeometry(d.orbit,.006,4,120),new THREE.MeshBasicMaterial({color:d.color,transparent:true,opacity:.12}));orbit.rotation.x=Math.PI/2;world.add(orbit);
  planetObjects.push({pivot,planet,def:d});
 });
 const dustN=compact?70:140,dustPositions=new Float32Array(dustN*3);
 for(let i=0;i<dustN;i++){const a=Math.random()*Math.PI*2,r=3+Math.random()*8;dustPositions.set([Math.cos(a)*r,(Math.random()-.5)*4,Math.sin(a)*r],i*3);}
 const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPositions,3));
 const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x77dfff,size:.025,transparent:true,opacity:.48}));world.add(dust);
 const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
 renderer.domElement.tabIndex=0;
 renderer.domElement.setAttribute("role","img");
 renderer.domElement.setAttribute("aria-label","Interactive 3D solar system. Focus and press keys 1 to 6 to navigate to Projects, Experience, Skills, Research, Education and Contact.");
 renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;dragged=false;downX=lastX=e.clientX;downY=lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener("pointermove",e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(e.clientX-downX)+Math.abs(e.clientY-downY)>5)dragged=true;targetRotation+=dx*.004;targetTilt=THREE.MathUtils.clamp(targetTilt+dy*.002,-.35,.35);lastX=e.clientX;lastY=e.clientY});
 renderer.domElement.addEventListener("pointerup",()=>dragging=false);
 renderer.domElement.addEventListener("pointercancel",()=>dragging=false);
 renderer.domElement.addEventListener("click",e=>{if(dragged)return;const rect=renderer.domElement.getBoundingClientRect();mouse.x=((e.clientX-rect.left)/rect.width)*2-1;mouse.y=-((e.clientY-rect.top)/rect.height)*2+1;ray.setFromCamera(mouse,camera);const hit=ray.intersectObjects(planetObjects.map(x=>x.planet),false)[0];if(hit){const item=planetObjects.find(x=>x.planet===hit.object);if(item){cameraTarget={x:item.planet.position.x,y:1.2,z:Math.max(9,item.def.orbit+5),section:item.def.key};setTimeout(()=>{setExplore(false);goTo(item.def.key)},380);}}});
 renderer.domElement.addEventListener("keydown",e=>{const map={"1":"projects","2":"experience","3":"skills","4":"research","5":"education","6":"contact"};if(map[e.key]){e.preventDefault();setExplore(false);goTo(map[e.key]);}});
 renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();contextLost=true;if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=0;fallbackNode=document.createElement("div");fallbackNode.innerHTML=fallback;mount.appendChild(fallbackNode);mount.classList.add("webgl-fallback");});
 renderer.domElement.addEventListener("webglcontextrestored",()=>{contextLost=false;fallbackNode?.remove();fallbackNode=null;mount.classList.remove("webgl-fallback");resize();scheduleRender();});
 // Additive material and sprite glow provide atmosphere without full-screen postprocessing.
 function resize(){const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;const mobile=w<620;camera.fov=mobile?55:43;camera.position.z=mobile?16:18;world.scale.setScalar(mobile?.55:1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
 resize();
 if("ResizeObserver" in window)new ResizeObserver(resize).observe(mount);else window.addEventListener("resize",resize);
 let lastTime=0,lastDraw=0;
 function scheduleRender(){if(contextLost)return;if(reduced.matches||!pageVisible||!sceneVisible){if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=0;renderer.render(scene,camera);return;}if(!animationFrame)animationFrame=requestAnimationFrame(renderFrame);}
 function renderFrame(now){animationFrame=0;if(contextLost||!pageVisible||!sceneVisible||reduced.matches){scheduleRender();return;}if(now-lastDraw<32){animationFrame=requestAnimationFrame(renderFrame);return;}lastDraw=now;const t=now*.001,delta=Math.min(.05,(now-lastTime)/1000||.032);lastTime=now;
  world.rotation.y+=(targetRotation-world.rotation.y)*.035;world.rotation.x+=((-.08+targetTilt)-world.rotation.x)*.035;
  central.rotation.y=t*.045;continents.rotation.y=-t*.08;ringA.rotation.z=t*.08;ringB.rotation.z=-t*.055;moonPivot.rotation.y=t*.42;stars.rotation.y=t*.003;dust.rotation.y=-t*.018;
  planetObjects.forEach(o=>{o.pivot.rotation.y=t*o.def.speed+o.def.phase;o.planet.rotation.y=t*.3});
  if(cameraTarget){camera.position.x+=(cameraTarget.x*.28-camera.position.x)*Math.min(1,delta*2.5);camera.position.y+=(cameraTarget.y-camera.position.y)*Math.min(1,delta*2.5);camera.position.z+=(cameraTarget.z-camera.position.z)*Math.min(1,delta*2.5);}
  renderer.render(scene,camera);animationFrame=requestAnimationFrame(renderFrame);
 }
 const observer=new IntersectionObserver(entries=>{sceneVisible=entries[0]?.isIntersecting??true;scheduleRender();},{threshold:0});
 observer.observe(mount);
 document.addEventListener("visibilitychange",()=>{pageVisible=!document.hidden;scheduleRender()});
 if(reduced.addEventListener)reduced.addEventListener("change",scheduleRender);else reduced.addListener(scheduleRender);
 scheduleRender();
}catch(error){console.warn("Three.js scene could not be initialized; using accessible fallback.",error);mount.innerHTML=fallback;mount.classList.add("webgl-fallback");}
function setExplore(on){if(exploreMode===on)return;exploreMode=on;viewToggle.setAttribute("aria-pressed",String(on));viewToggle.textContent=on?"Exit 3D Explore":"Explore 3D";mount.classList.toggle("explore-mode",on);viewToggle.classList.toggle("is-explore",on);document.body.style.overflow=on?"hidden":"";if(!on){cameraTarget=null;camera?.position.set(0,1.3,18);}}
viewToggle.addEventListener("click",()=>{if(!exploreMode)goTo("home");setExplore(!exploreMode);});
document.addEventListener("keydown",e=>{if(e.key==="Escape")setExplore(false);});

// Scroll reveals, section-aware nav, progress and top control.
const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}}),{threshold:.12});
$$(".reveal").forEach(el=>revealObserver.observe(el));
$$(".timeline-item").forEach(el=>revealObserver.observe(el));
const navLinks=$$(".section-nav a,.desktop-nav a");
const sectionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(a=>a.classList.toggle("active",a.hash==="#"+entry.target.id));}}),{rootMargin:"-35% 0px -55% 0px"});
$$("main section[id]").forEach(s=>sectionObserver.observe(s));
const progress=$("#scrollProgress"),backTop=$("#backTop");
function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+"%";backTop.classList.toggle("visible",scrollY>600);}
window.addEventListener("scroll",updateScroll,{passive:true});updateScroll();
backTop.addEventListener("click",()=>goTo("home"));

// Subtle pointer-follow glow and restrained 3D card tilt on fine pointers only.
if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!reduced.matches){
 const glow=$(".cursor-glow");let glowX=0,glowY=0;
 window.addEventListener("pointermove",e=>{glowX=e.clientX;glowY=e.clientY;glow.style.left=glowX+"px";glow.style.top=glowY+"px";glow.style.opacity=".9"},{passive:true});
 document.addEventListener("pointerleave",()=>glow.style.opacity="0");
 $$(".tilt-card").forEach(card=>{card.addEventListener("pointermove",e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform="perspective(900px) rotateX("+(-y*4)+"deg) rotateY("+(x*5)+"deg) translateY(-4px)"});card.addEventListener("pointerleave",()=>card.style.removeProperty("transform"));});
}

// Mobile navigation menu.
const menu=$("#menuToggle"),mobileNav=$(".desktop-nav");
menu.addEventListener("click",()=>{const open=mobileNav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");menu.textContent=open?"×":"☰";});
$$(".desktop-nav a").forEach(a=>a.addEventListener("click",()=>{mobileNav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.textContent="☰";}));

// Local portfolio assistant: deterministic profile answers, typing effect and per-tab conversation history.
const panel=$("#assistantPanel"),messages=$("#chatMessages"),input=$("#chatInput"),launcher=$("#assistantLaunch");
const historyKey="muntazir-portfolio-chat-v1";
let history=[];
try{history=JSON.parse(sessionStorage.getItem(historyKey)||"[]");if(!Array.isArray(history))history=[];}catch{history=[];}
function renderMessage(text,kind){const p=document.createElement("p");p.className=kind;p.textContent=text;messages.appendChild(p);messages.scrollTop=messages.scrollHeight;return p;}
history=history.filter(m=>m&&typeof m.text==="string"&&(m.kind==="bot"||m.kind==="user")).slice(-24);
history.forEach(m=>renderMessage(m.text,m.kind));
function openAssistant(){panel.classList.add("open");panel.setAttribute("aria-hidden","false");launcher.setAttribute("aria-expanded","true");setTimeout(()=>input.focus(),80);}
function closeAssistant(){panel.classList.remove("open");panel.setAttribute("aria-hidden","true");launcher.setAttribute("aria-expanded","false");launcher.focus();}
launcher.addEventListener("click",openAssistant);$("#assistantClose").addEventListener("click",closeAssistant);
function answer(q){const s=q.toLowerCase();
 if(/^(hi|hello|hey)\b/.test(s))return "Hello! I'm Muntazir's portfolio guide. What would you like to explore?";
 if(/echo vision/.test(s)){const p=profile.projects.find(x=>/echo vision/i.test(x.name));return p?p.name+" — "+p.stack+". "+p.description:"Echo Vision details are not available in the portfolio data.";}
 if(/ekyc|e-kyc/.test(s)){const p=profile.projects.find(x=>/ekyc/i.test(x.name));return p?p.name+" — "+p.stack+". "+p.description:"eKYC 360 details are not available in the portfolio data.";}
 if(/project|career portal/.test(s))return profile.projects.map(x=>x.name+" — "+x.stack+". "+x.description).join("\n\n");
 if(/experience|career|work|job|bank/.test(s))return profile.experience.map(x=>x.role+" at "+x.company+" ("+x.period+"). "+x.description).join("\n\n");
 if(/skill|stack|technology|tool/.test(s))return Object.entries(profile.skills).map(x=>x[0]+": "+x[1].join(", ")).join("\n");
 if(/education|degree|university|study/.test(s))return profile.education.map(x=>x.degree+" — "+x.institution+" ("+x.period+"). "+x.detail).join("\n\n");
 if(/research|computer vision|nlp|security|artificial intelligence|\bai\b/.test(s))return "Research interests: "+profile.research.join(", ")+".";
 if(/certificate|course/.test(s))return "Certificates: "+profile.certificates.join("; ")+".";
 if(/contact|email|linkedin|github|phone/.test(s))return "Email: "+profile.email+"\nPhone: "+profile.phone+"\nLinkedIn: "+profile.linkedin+"\nGitHub: "+profile.github;
 if(/who is|intro|about|background/.test(s))return profile.name+" is a "+profile.title+" based in "+profile.location+". "+profile.introduction+" "+profile.objective;
 if(/cv|resume/.test(s))return "A downloadable CV will be added when the latest PDF is supplied.";
 return "I can answer questions about Muntazir's introduction, experience, education, skills, projects, certificates and research interests. Try asking about Echo Vision.";
}
function saveMessage(text,kind){history.push({text,kind});history=history.slice(-24);try{sessionStorage.setItem(historyKey,JSON.stringify(history));}catch{}}
function typeReply(text){const p=document.createElement("p");p.className="bot";p.innerHTML='<span class="typing" aria-label="Typing"><i></i><i></i><i></i></span>';messages.appendChild(p);messages.scrollTop=messages.scrollHeight;
 const typing=p.querySelector(".typing");let i=0;const pace=reduced.matches?0:Math.max(7,Math.min(17,650/Math.max(text.length,1)));
 if(pace===0){p.textContent=text;saveMessage(text,"bot");return;}
 const timer=setInterval(()=>{i=Math.min(text.length,i+Math.max(2,Math.ceil(text.length/100)));if(i>=text.length){clearInterval(timer);p.textContent=text;saveMessage(text,"bot");}else{const fragment=document.createTextNode(text.slice(0,i));p.replaceChildren(fragment);messages.scrollTop=messages.scrollHeight;}},pace);
}
function send(question){const value=question.trim();if(!value)return;renderMessage(value,"user");saveMessage(value,"user");input.value="";typeReply(answer(value));}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();send(input.value);});
$$("[data-q]").forEach(b=>b.addEventListener("click",()=>send(b.dataset.q)));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panel.classList.contains("open"))closeAssistant();});

// Loading screen is brief, non-blocking and respects reduced-motion preferences.
const loader=$("#loader");
window.addEventListener("load",()=>setTimeout(()=>{loader.classList.add("is-done");document.body.classList.remove("is-loading");},reduced.matches?0:520),{once:true});
setTimeout(()=>{loader.classList.add("is-done");document.body.classList.remove("is-loading");},2400);
