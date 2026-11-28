import * as THREE from "three";
import { profile } from "./data.js?v=4";

// Cosmic scene: an animated starfield, central planet, orbiting worlds and clickable project planets.
const mount=document.querySelector("#universe");
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
const fallbackMarkup='<div class="universe-fallback"><span class="fallback-orbit" aria-hidden="true">✦</span><strong>3D scene unavailable</strong><p>Your browser or device could not initialize WebGL. You can still explore every section below.</p><div><a href="#projects">Projects</a><a href="#experience">Experience</a><a href="#skills">Skills</a></div></div>';
let renderer=null;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}
catch(error){console.warn("WebGL unavailable; showing the accessible portfolio fallback.",error);if(mount){mount.innerHTML=fallbackMarkup;mount.classList.add("webgl-fallback");}}
if(renderer){
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x050714,0.012);
const camera=new THREE.PerspectiveCamera(42,1,0.1,160);
camera.position.set(0,1.2,15);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.2;
mount.appendChild(renderer.domElement);
const world=new THREE.Group();scene.add(world);
scene.add(new THREE.AmbientLight(0x8999dc,1.35));
const sunLight=new THREE.PointLight(0x74dfff,95,55);sunLight.position.set(0,0,0);scene.add(sunLight);
const violetLight=new THREE.PointLight(0x9a72ff,55,35);violetLight.position.set(6,4,-5);scene.add(violetLight);
const cyanLight=new THREE.PointLight(0x49dfff,35,30);cyanLight.position.set(-7,-2,4);scene.add(cyanLight);

function makePlanet(radius,color,roughness,metalness){
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(radius,48,40),new THREE.MeshStandardMaterial({color,roughness,metalness}));
 return mesh;
}
const core=new THREE.Group();world.add(core);
const mainPlanet=makePlanet(2.05,0x243f78,.34,.48);core.add(mainPlanet);
const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(2.13,48,40),new THREE.MeshBasicMaterial({color:0x55dfff,transparent:true,opacity:.095,side:THREE.BackSide}));core.add(atmosphere);
const halo=new THREE.Mesh(new THREE.TorusGeometry(2.75,.012,8,180),new THREE.MeshBasicMaterial({color:0x62dcff,transparent:true,opacity:.55}));halo.rotation.x=1.08;core.add(halo);
const halo2=new THREE.Mesh(new THREE.TorusGeometry(3.05,.008,8,180),new THREE.MeshBasicMaterial({color:0x9a7bff,transparent:true,opacity:.35}));halo2.rotation.x=1.18;halo2.rotation.y=.22;core.add(halo2);
// Luminous procedural continents / latitude curves.
const land=new THREE.Group();core.add(land);
for(let i=0;i<12;i++){const r=.55+Math.random()*1.15;const a=Math.random()*Math.PI*2;const b=Math.acos(2*Math.random()-1);const dot=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.045,8,8),new THREE.MeshBasicMaterial({color:i%3===0?0x9f8cff:0x64eaff}));dot.position.set(2.055*Math.sin(b)*Math.cos(a),2.055*Math.cos(b),2.055*Math.sin(b)*Math.sin(a));land.add(dot)}
const sun=new THREE.Mesh(new THREE.SphereGeometry(.22,24,20),new THREE.MeshBasicMaterial({color:0xc4f8ff}));sun.position.set(-.4,.45,2.5);core.add(sun);

// Stars as a single efficient points cloud.
const starCount=1700,positions=new Float32Array(starCount*3),colors=new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){const r=18+Math.random()*65,a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1);positions[i*3]=r*Math.sin(b)*Math.cos(a);positions[i*3+1]=r*Math.cos(b);positions[i*3+2]=r*Math.sin(b)*Math.sin(a);const c=i%7===0?new THREE.Color(0xa88cff):new THREE.Color(0x82dfff);colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute("position",new THREE.BufferAttribute(positions,3));starGeo.setAttribute("color",new THREE.BufferAttribute(colors,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({size:.075,vertexColors:true,transparent:true,opacity:.86,sizeAttenuation:true}));scene.add(stars);

// Planet name labels are canvas sprites; labels are decorative, while planets are clickable.
function labelSprite(text){const c=document.createElement("canvas");c.width=512;c.height=128;const x=c.getContext("2d");x.fillStyle="#e8f9ff";x.font="600 32px Arial";x.textAlign="center";x.fillText(text.toUpperCase(),256,60);x.fillStyle="#6eeaff";x.fillRect(180,82,152,3);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(2.5,.62,1);return s}
const destinations=[
 {key:"projects",name:"Projects",color:0x8b78ff,radius:.63,orbit:5.2,speed:.23,phase:0},
 {key:"experience",name:"Experience",color:0x48d9f2,radius:.53,orbit:6.7,speed:-.17,phase:2.1},
 {key:"skills",name:"Skills",color:0x68e6b5,radius:.48,orbit:4.1,speed:.3,phase:4.2},
 {key:"research",name:"Research",color:0xc08aff,radius:.58,orbit:7.9,speed:.12,phase:5.2},
 {key:"education",name:"Education",color:0xffbd80,radius:.43,orbit:3.5,speed:-.25,phase:1.2},
 {key:"contact",name:"Contact",color:0x78b9ff,radius:.42,orbit:8.8,speed:-.1,phase:3.2}
];
const planetObjects=[];
destinations.forEach((d,i)=>{
 const pivot=new THREE.Group();world.add(pivot);
 const p=makePlanet(d.radius,d.color,.25,.55);p.position.x=d.orbit;p.userData={key:d.key,name:d.name};pivot.add(p);
 const glow=new THREE.Mesh(new THREE.SphereGeometry(d.radius*1.22,24,20),new THREE.MeshBasicMaterial({color:d.color,transparent:true,opacity:.11,side:THREE.BackSide}));glow.position.copy(p.position);pivot.add(glow);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(d.radius*1.45,.009,6,80),new THREE.MeshBasicMaterial({color:d.color,transparent:true,opacity:.65}));ring.position.copy(p.position);ring.rotation.x=1.1+i*.13;pivot.add(ring);
 const tag=labelSprite(d.name);
 // Offset each label beyond its planet and alternate vertical lanes to prevent collisions.
 tag.position.set(d.orbit+(i%2===0?0.82:-0.82),d.radius+(i%3===0?1.0:.68),i%2===0?.12:-.12);
 tag.scale.set(1.72,.43,1);
 pivot.add(tag);
 const orbitLine=new THREE.Mesh(new THREE.TorusGeometry(d.orbit,.006,4,160),new THREE.MeshBasicMaterial({color:d.color,transparent:true,opacity:.13}));orbitLine.rotation.x=Math.PI/2;world.add(orbitLine);
 planetObjects.push({pivot,planet:p,def:d});
});

// A small moon around the central planet.
const moonPivot=new THREE.Group();core.add(moonPivot);const moon=makePlanet(.22,0xd0c9ff,.22,.35);moon.position.set(2.8,0,0);moonPivot.add(moon);
const moonGlow=new THREE.PointLight(0x8c7dff,4,4);moon.position.x=2.8;moonPivot.add(moonGlow);

// Dust motes around the central system.
const dustN=350,dustPos=new Float32Array(dustN*3);
for(let i=0;i<dustN;i++){const a=Math.random()*Math.PI*2,r=3+Math.random()*8;dustPos[i*3]=Math.cos(a)*r;dustPos[i*3+1]=(Math.random()-.5)*4;dustPos[i*3+2]=Math.sin(a)*r}
const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPos,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x77dfff,size:.025,transparent:true,opacity:.5}));world.add(dust);

let dragging=false,downX=0,downY=0,lastX=0,lastY=0,dragged=false,targetRot=0,targetTilt=0;
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;dragged=false;downX=lastX=e.clientX;downY=lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener("pointermove",e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(e.clientX-downX)+Math.abs(e.clientY-downY)>5)dragged=true;targetRot+=dx*.004;targetTilt=THREE.MathUtils.clamp(targetTilt+dy*.002,-.35,.35);lastX=e.clientX;lastY=e.clientY});
renderer.domElement.addEventListener("pointerup",()=>{dragging=false});
let exploreMode=false;
renderer.domElement.addEventListener("wheel",e=>{
 if(!exploreMode)return;
 e.preventDefault();
 camera.position.z=THREE.MathUtils.clamp(camera.position.z+e.deltaY*.012,10,24);
},{passive:false});
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
renderer.domElement.addEventListener("click",e=>{if(dragged)return;const rect=renderer.domElement.getBoundingClientRect();mouse.x=((e.clientX-rect.left)/rect.width)*2-1;mouse.y=-((e.clientY-rect.top)/rect.height)*2+1;ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(planetObjects.map(x=>x.planet),false);if(hits.length)openSection(hits[0].object.userData.key)});
const clock=new THREE.Clock();
function resize(){const w=mount.clientWidth,h=mount.clientHeight;if(w<=0||h<=0)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
resize();addEventListener("resize",resize);
let sceneVisible=true,pageVisible=!document.hidden,contextLost=false,animationFrame=0;
function scheduleRender(){
 if(!renderer||contextLost)return;
 if(reducedMotion.matches||!pageVisible||!sceneVisible){if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=0;renderer.render(scene,camera);return;}
 if(!animationFrame)animationFrame=requestAnimationFrame(renderFrame);
}
const visibilityObserver=("IntersectionObserver" in window)?new IntersectionObserver(entries=>{sceneVisible=entries[0]?.isIntersecting??true;scheduleRender();},{threshold:0}):null;
if(visibilityObserver)visibilityObserver.observe(mount);
document.addEventListener("visibilitychange",()=>{pageVisible=!document.hidden;scheduleRender();});
renderer.domElement.tabIndex=0;
renderer.domElement.setAttribute("role","img");
renderer.domElement.setAttribute("aria-label","Interactive 3D galaxy. Use number keys 1 to 6 to navigate to Projects, Experience, Skills, Research, Education and Contact.");
renderer.domElement.addEventListener("keydown",e=>{const keys={"1":"projects","2":"experience","3":"skills","4":"research","5":"education","6":"contact"};if(keys[e.key]){e.preventDefault();openSection(keys[e.key]);}});
renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();contextLost=true;if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=0;mount.innerHTML=fallbackMarkup;mount.classList.add("webgl-fallback");},{passive:false});
renderer.domElement.addEventListener("webglcontextrestored",()=>{contextLost=false;mount.classList.remove("webgl-fallback");mount.replaceChildren(renderer.domElement);resize();scheduleRender();});
function renderFrame(){
 animationFrame=0;
 if(contextLost||!pageVisible||!sceneVisible||reducedMotion.matches){scheduleRender();return;}
 const t=clock.getElapsedTime();
 world.rotation.y+=(targetRot-world.rotation.y)*.035;
 world.rotation.x+=((-.08+targetTilt)-world.rotation.x)*.035;
 core.rotation.y=t*.045;land.rotation.y=-t*.08;halo.rotation.z=t*.08;halo2.rotation.z=-t*.055;
 moonPivot.rotation.y=t*.42;stars.rotation.y=t*.003;dust.rotation.y=-t*.018;
 planetObjects.forEach(o=>{o.pivot.rotation.y=t*o.def.speed+o.def.phase;o.planet.rotation.y=t*.3});
 sunLight.intensity=90+Math.sin(t*1.2)*10;
 renderer.render(scene,camera);
 animationFrame=requestAnimationFrame(renderFrame);
}
if(typeof reducedMotion.addEventListener==="function")reducedMotion.addEventListener("change",scheduleRender);
else if(typeof reducedMotion.addListener==="function")reducedMotion.addListener(scheduleRender);
scheduleRender();
}

function openSection(key){const el=document.getElementById(key);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})}
const viewToggle=document.getElementById("viewToggle");
viewToggle.setAttribute("aria-pressed","false");
viewToggle.addEventListener("click",()=>{
 exploreMode=!exploreMode;
 viewToggle.textContent=exploreMode?"Exit 3D Explore":"Explore 3D";
 viewToggle.setAttribute("aria-pressed",String(exploreMode));
 mount.classList.toggle("explore-mode",exploreMode);
 if(exploreMode){mount.scrollIntoView({behavior:"smooth",block:"center"});camera.position.z=12;}
});
document.getElementById("year").textContent=new Date().getFullYear();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const chips=a=>a.map(x=>'<span class="chip">'+esc(x)+'</span>').join("");
document.getElementById("aboutText").textContent=profile.introduction;
document.getElementById("objective").textContent=profile.objective;
document.getElementById("experienceList").innerHTML=profile.experience.map(x=>'<article class="timeline-item"><div class="timeline-date">'+esc(x.period)+'</div><div><h3>'+esc(x.role)+'</h3><div class="company">'+esc(x.company)+'</div><p>'+esc(x.description)+'</p></div></article>').join("");
document.getElementById("skillGrid").innerHTML=Object.entries(profile.skills).map(([k,v])=>'<article class="skill-card"><h3>'+esc(k)+'</h3><div class="chips">'+chips(v)+'</div></article>').join("");
document.getElementById("projectGrid").innerHTML=profile.projects.map((p,i)=>'<article class="project-card"><div class="number">PROJECT / 0'+(i+1)+'</div><h3>'+esc(p.name)+'</h3><div class="stack">'+esc(p.stack)+'</div><p>'+esc(p.description)+'</p></article>').join("");
document.getElementById("educationList").innerHTML=profile.education.map(x=>'<article class="education-card"><div class="period">'+esc(x.period)+'</div><h3>'+esc(x.degree)+'</h3><p>'+esc(x.institution)+'</p><p>'+esc(x.detail)+'</p></article>').join("");
document.getElementById("researchTags").innerHTML=profile.research.map(x=>'<span class="tag">'+esc(x)+'</span>').join("");
document.getElementById("certList").innerHTML=profile.certificates.map(x=>'<div>✦ &nbsp;'+esc(x)+'</div>').join("");
document.getElementById("contactLinks").innerHTML='<a href="mailto:'+esc(profile.email)+'">✉ &nbsp; '+esc(profile.email)+'</a><a href="tel:'+esc(profile.phone.replace(/\s/g,""))+'">☎ &nbsp; '+esc(profile.phone)+'</a><a href="'+esc(profile.linkedin)+'" target="_blank" rel="noreferrer">in &nbsp; LinkedIn ↗</a><a href="'+esc(profile.github)+'" target="_blank" rel="noreferrer">⌘ &nbsp; GitHub ↗</a>';

// Local deterministic assistant based only on the published portfolio profile.
const panel=document.getElementById("assistantPanel"),messages=document.getElementById("chatMessages"),input=document.getElementById("chatInput");
function openAssistant(){panel.classList.add("open");panel.setAttribute("aria-hidden","false");document.getElementById("assistantLaunch").setAttribute("aria-expanded","true");setTimeout(()=>input.focus(),80)}
function closeAssistant(){panel.classList.remove("open");panel.setAttribute("aria-hidden","true");document.getElementById("assistantLaunch").setAttribute("aria-expanded","false");document.getElementById("assistantLaunch").focus()}
document.getElementById("assistantLaunch").addEventListener("click",openAssistant);
document.getElementById("assistantClose").addEventListener("click",closeAssistant);
function answer(q){const s=q.toLowerCase();
 if(/hello|hi |hey/.test(s))return "Hello! I'm Muntazir's portfolio guide. What would you like to explore?";
 // Project intent must be checked before generic "about" wording.
 if(/echo vision/.test(s)){const p=profile.projects.find(x=>/echo vision/i.test(x.name));return p?p.name+" — "+p.stack+". "+p.description:"Echo Vision details are not available in the portfolio data.";}
 if(/ekyc|e-kyc/.test(s)){const p=profile.projects.find(x=>/ekyc/i.test(x.name));return p?p.name+" — "+p.stack+". "+p.description:"eKYC 360 details are not available in the portfolio data.";}
 if(/project|career portal/.test(s))return profile.projects.map(x=>x.name+" — "+x.stack+". "+x.description).join("\n\n");
 if(/experience|career|work|job|bank/.test(s))return profile.experience.map(x=>x.role+" at "+x.company+" ("+x.period+"). "+x.description).join("\n\n");
 if(/skill|stack|technology|tool/.test(s))return Object.entries(profile.skills).map(x=>x[0]+": "+x[1].join(", ")).join("\n");
 if(/education|degree|university|study/.test(s))return profile.education.map(x=>x.degree+" — "+x.institution+" ("+x.period+"). "+x.detail).join("\n\n");
 if(/research|computer vision|nlp|security|artificial intelligence|\bai\b/.test(s))return "Research interests: "+profile.research.join(", ")+".";
 if(/certificate|course/.test(s))return "Certificates: "+profile.certificates.join("; ")+".";
 if(/contact|email|linkedin|github|phone/.test(s))return "Email: "+profile.email+"\\nPhone: "+profile.phone+"\\nLinkedIn: "+profile.linkedin+"\\nGitHub: "+profile.github;
 if(/who is|intro|about|background/.test(s))return profile.name+" is a "+profile.title+" based in "+profile.location+". "+profile.introduction+" "+profile.objective;
 if(/cv|resume/.test(s))return "A downloadable CV will be added when the latest PDF is supplied.";
 return "I can answer questions about Muntazir's introduction, experience, education, skills, projects, certificates and research interests. Try asking about Echo Vision.";
}
function addMessage(t,cls){const p=document.createElement("p");p.className=cls;p.textContent=t;messages.appendChild(p);messages.scrollTop=messages.scrollHeight}
function send(q){const v=q.trim();if(!v)return;addMessage(v,"user");input.value="";setTimeout(()=>addMessage(answer(v),"bot"),160)}
document.getElementById("chatForm").addEventListener("submit",e=>{e.preventDefault();send(input.value)});
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>send(b.dataset.q)));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAssistant()});
