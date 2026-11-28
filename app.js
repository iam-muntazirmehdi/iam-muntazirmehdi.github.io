import * as THREE from "three";
import { profile } from "./data.js";

const sceneRoot = document.querySelector("#scene");
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x080b16, 0.055);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2.2, 9.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
sceneRoot.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.AmbientLight(0x8796c9, 1.35));
const keyLight = new THREE.PointLight(0x6ee7f9, 32, 18);
keyLight.position.set(-3, 4, 3); scene.add(keyLight);
const violetLight = new THREE.PointLight(0x8b70ff, 25, 16);
violetLight.position.set(4, 2, -2); scene.add(violetLight);

// Room shell and floor grid
const room = new THREE.Group(); scene.add(room);
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(22, 22),
  new THREE.MeshStandardMaterial({ color: 0x11182a, metalness: .55, roughness: .48 })
);
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.02; room.add(floor);
const grid = new THREE.GridHelper(22, 44, 0x27566a, 0x1a2943);
grid.position.y = 0.005; grid.material.transparent = true; grid.material.opacity = .38; room.add(grid);

function wall(w,h,x,y,z,rotationY=0){
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({color:0x0b1224, roughness:.9, metalness:.1, side:THREE.DoubleSide}));
  mesh.position.set(x,y,z); mesh.rotation.y=rotationY; room.add(mesh);
}
wall(22,9,0,4,-7); wall(22,9,-8,4,0,Math.PI/2); wall(22,9,8,4,0,-Math.PI/2);

// Back-wall luminous frame
function neonFrame(x,y,z,w,h,color=0x58dff2){
  const material = new THREE.MeshBasicMaterial({color});
  const points = [
    [x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],[x-w/2,y-h/2,z]
  ].map(p=>new THREE.Vector3(...p));
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geo, material); room.add(line);
}
neonFrame(0,3.1,-6.92,8.8,4.8,0x285a78);

// Desk, pedestal, monitor and floating screen
const deskMat = new THREE.MeshStandardMaterial({color:0x18243b,metalness:.72,roughness:.28});
const desk = new THREE.Mesh(new THREE.BoxGeometry(4.5,.16,1.45),deskMat);
desk.position.set(0,1.15,-2.25); room.add(desk);
for (const x of [-1.9,1.9]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(.12,1.12,.12),deskMat);
  leg.position.set(x,.57,-2.25); room.add(leg);
}
const monitor = new THREE.Mesh(new THREE.BoxGeometry(2.05,1.28,.12),new THREE.MeshStandardMaterial({color:0x10182a,metalness:.5,roughness:.25}));
monitor.position.set(0,2.05,-2.75); room.add(monitor);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.88,1.08),new THREE.MeshBasicMaterial({color:0x142d48}));
screen.position.set(0,2.05,-2.68); room.add(screen);
const screenGlow = new THREE.PointLight(0x55d9ee, 7, 5); screenGlow.position.set(0,2.1,-1.9); room.add(screenGlow);
const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(.16,.45,.16),deskMat);
monitorStand.position.set(0,1.39,-2.72); room.add(monitorStand);

// Decorative glowing orbs
const orbGroup = new THREE.Group(); scene.add(orbGroup);
for(let i=0;i<34;i++){
  const r=.018+Math.random()*.035;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(r,12,12),new THREE.MeshBasicMaterial({color:i%3===0?0x9b8cff:0x6ee7f9}));
  orb.position.set((Math.random()-.5)*15,Math.random()*6-1,(Math.random()-.5)*13-1);
  orb.userData.phase=Math.random()*Math.PI*2; orbGroup.add(orb);
}

// Floating 3D information cards
const interactiveObjects=[];
function makePanel(label, sub, x, y, z, color=0x6ee7f9, action="about"){
  const group=new THREE.Group();
  const material=new THREE.MeshStandardMaterial({color:0x15223a,emissive:color,emissiveIntensity:.13,metalness:.55,roughness:.28,transparent:true,opacity:.94});
  const panel=new THREE.Mesh(new THREE.BoxGeometry(1.55,.88,.075),material);
  group.add(panel);
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(panel.geometry),new THREE.LineBasicMaterial({color,transparent:true,opacity:.9}));
  group.add(edge);
  // Canvas texture for crisp readable labels
  const canvas=document.createElement("canvas"); canvas.width=512; canvas.height=288;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#dff8ff";ctx.font="600 39px Arial";ctx.fillText(label.toUpperCase(),30,112);
  ctx.fillStyle="#8fa9c6";ctx.font="24px Arial";ctx.fillText(sub,30,158);
  ctx.fillStyle="#6ee7f9";ctx.fillRect(30,194,78,4);
  const texture=new THREE.CanvasTexture(canvas);
  const labelMesh=new THREE.Mesh(new THREE.PlaneGeometry(1.48,.83),new THREE.MeshBasicMaterial({map:texture,transparent:true}));
  labelMesh.position.z=.043;group.add(labelMesh);
  group.position.set(x,y,z);group.userData={action,baseY:y,phase:Math.random()*6};
  scene.add(group);interactiveObjects.push(group);
  return group;
}
makePanel("About","The person behind the work",-3.7,2.6,-3.1,0x6ee7f9,"about");
makePanel("Projects","Selected work & experiments",3.7,2.5,-3.2,0x9b8cff,"projects");
makePanel("Skills","Tools I build with",-4.2,.75,-4.4,0x6ee7f9,"skills");
makePanel("Research","Questions I'm exploring",4.2,.75,-4.4,0x9b8cff,"research");
makePanel("Experience","Professional journey",0,4.1,-5.2,0x6ee7f9,"experience");

// Clickable 3D objects
const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown",e=>{
  pointer.x=(e.clientX/window.innerWidth)*2-1;
  pointer.y=-(e.clientY/window.innerHeight)*2+1;
  raycaster.setFromCamera(pointer,camera);
  const hits=raycaster.intersectObjects(interactiveObjects,true);
  if(hits.length){
    let obj=hits[0].object;while(obj.parent && !obj.userData.action)obj=obj.parent;
    if(obj.userData.action)openDetail(obj.userData.action);
  }
});

// Mouse look / gentle camera parallax
let targetX=0,targetY=0,dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointermove",e=>{
  if(dragging){targetX+=(e.clientX-lastX)*.002;targetY+=(e.clientY-lastY)*.0015;}
  else {targetX=(e.clientX/window.innerWidth-.5)*.28;targetY=(e.clientY/window.innerHeight-.5)*.12;}
  lastX=e.clientX;lastY=e.clientY;
});
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;});
window.addEventListener("pointerup",()=>dragging=false);

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  camera.position.x+=(targetX-camera.position.x*.04)*.025;
  camera.position.y+=(2.2-targetY-camera.position.y)*.025;
  camera.lookAt(0,1.9,-2.5);
  interactiveObjects.forEach((o,i)=>{o.position.y=o.userData.baseY+Math.sin(t*1.1+o.userData.phase)*.09;o.rotation.y=Math.sin(t*.4+i)*.035;});
  orbGroup.children.forEach(o=>{o.position.y+=Math.sin(t+o.userData.phase)*.0008;});
  renderer.render(scene,camera);
}
animate();

window.addEventListener("resize",()=>{
  camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
});

// Content panels
const modal=document.querySelector("#detailModal");
const detailTitle=document.querySelector("#detailTitle");
const detailEyebrow=document.querySelector("#detailEyebrow");
const detailContent=document.querySelector("#detailContent");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sections={
 about:{title:"A little about me",html:`<p>${esc(profile.introduction)}</p><div class="info-grid"><div class="info-tile"><b>Based in</b><span>${esc(profile.location)}</span></div><div class="info-tile"><b>Current role</b><span>${esc(profile.title)}</span></div><div class="info-tile"><b>Education</b><span>${esc(profile.education[0].degree)}</span></div><div class="info-tile"><b>Focus</b><span>Software engineering & AI</span></div></div>`},
 experience:{title:"Professional experience",html:profile.experience.map(x=>`<h3>${esc(x.role)} · ${esc(x.company)}</h3><p><small>${esc(x.period)}</small></p><p>${esc(x.description)}</p>`).join("")+`<h3>Education</h3>`+profile.education.map(x=>`<p><b>${esc(x.degree)}</b> — ${esc(x.institution)} (${esc(x.period)})<br>${esc(x.detail)}</p>`).join("")},
 skills:{title:"Skills & technologies",html:Object.entries(profile.skills).map(([k,v])=>`<h3>${esc(k)}</h3><p>${v.map(esc).join(" · ")}</p>`).join("")},
 projects:{title:"Selected projects",html:profile.projects.map(p=>`<h3>${esc(p.name)}</h3><p><small>${esc(p.type)}</small></p><p>${esc(p.description)}</p>`).join("")},
 research:{title:"Research interests",html:`<p>Areas I am interested in exploring through research and practical development:</p><ul>${profile.research.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`},
 contact:{title:"Let's connect",html:`<p>Interested in collaboration, research opportunities or discussing a project? Feel free to reach out.</p><div class="info-grid"><div class="info-tile"><b>Email</b><span><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></span></div><div class="info-tile"><b>Phone</b><span>${esc(profile.phone)}</span></div><div class="info-tile"><b>LinkedIn</b><span><a href="${esc(profile.linkedin)}" target="_blank" rel="noreferrer">View profile ↗</a></span></div><div class="info-tile"><b>GitHub</b><span><a href="${esc(profile.github)}" target="_blank" rel="noreferrer">View repositories ↗</a></span></div></div>`}
};
function openDetail(key){
  const item=sections[key]||sections.about;detailTitle.textContent=item.title;detailEyebrow.textContent=`PORTFOLIO / ${key.toUpperCase()}`;detailContent.innerHTML=item.html;modal.classList.add("open");modal.setAttribute("aria-hidden","false");
}
function closeDetail(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");}
document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openDetail(b.dataset.open)));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeDetail));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeDetail();closeAssistant();}});
document.querySelector("#year").textContent=new Date().getFullYear();

// Local portfolio assistant: deterministic answers from your own profile data.
const assistant=document.querySelector("#assistantPanel");
const messages=document.querySelector("#chatMessages");
const input=document.querySelector("#chatInput");
function openAssistant(){assistant.classList.add("open");assistant.setAttribute("aria-hidden","false");setTimeout(()=>input.focus(),80);}
function closeAssistant(){assistant.classList.remove("open");assistant.setAttribute("aria-hidden","true");}
document.querySelector("#assistantLaunch").addEventListener("click",openAssistant);
document.querySelector("#assistantClose").addEventListener("click",closeAssistant);
function answerQuestion(q){
  const s=q.toLowerCase();
  if(/hello|hi |hey/.test(s))return `Hello! I'm here to help you learn about ${profile.name}. What would you like to know?`;
  if(/intro|who is|about|background/.test(s))return `${profile.name} is a ${profile.title} based in ${profile.location}. ${profile.introduction}`;
  if(/experience|work|job|bank|career/.test(s))return profile.experience.map(x=>`${x.role} at ${x.company} (${x.period}). ${x.description}`).join("\n\n");
  if(/project|echo|ekyc/.test(s))return profile.projects.map(p=>`${p.name} — ${p.type}. ${p.description}`).join("\n\n");
  if(/skill|technology|stack|tech/.test(s))return Object.entries(profile.skills).map(([k,v])=>`${k}: ${v.join(", ")}`).join("\n");
  if(/education|degree|university|study/.test(s))return profile.education.map(x=>`${x.degree}, ${x.institution}, ${x.period}. ${x.detail}`).join("\n");
  if(/research|computer vision|nlp|security|artificial intelligence|\bai\b/.test(s))return `Muntazir's research interests include ${profile.research.join(", ")}.`;
  if(/contact|email|linkedin|github|phone/.test(s))return `You can contact Muntazir at ${profile.email}, connect on LinkedIn (${profile.linkedin}), or call ${profile.phone}.`;
  if(/cv|resume/.test(s))return "Please use the Resume / CV download link when it is added to the portfolio. We can add your latest academic CV PDF in the next setup step.";
  return `I can help with Muntazir's introduction, experience, education, skills, projects, research interests and contact details. Try asking: "Tell me about his projects."`;
}
function addMessage(text,cls){const el=document.createElement("div");el.className=`message ${cls}`;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;}
function sendQuestion(q){const clean=q.trim();if(!clean)return;addMessage(clean,"user-message");input.value="";setTimeout(()=>addMessage(answerQuestion(clean),"assistant-message"),220);}
document.querySelector("#chatForm").addEventListener("submit",e=>{e.preventDefault();sendQuestion(input.value);});
document.querySelectorAll("[data-question]").forEach(b=>b.addEventListener("click",()=>sendQuestion(b.dataset.question)));
document.querySelector("#soundToggle").addEventListener("click",()=>alert("Ambient sound can be added in a later version. This demo is silent by default."));
