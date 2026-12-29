// Cinematic look for the hosted course (Dec 28 2026). Presentation only: it decorates the pages js/app.js draws and
// never touches progress, grades or saving. Remove this file and css/cinematic.css from index.html to go back.
(function () {
"use strict";
const app = document.getElementById("app"), side = document.getElementById("sidenav"), body = document.body;
const I = {"flag":"<path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\" /> <line x1=\"4\" x2=\"4\" y1=\"22\" y2=\"15\" />","compass":"<path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />","brain":"<path d=\"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z\" /> <path d=\"M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z\" /> <path d=\"M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4\" /> <path d=\"M17.599 6.5a3 3 0 0 0 .399-1.375\" /> <path d=\"M6.003 5.125A3 3 0 0 0 6.401 6.5\" /> <path d=\"M3.477 10.896a4 4 0 0 1 .585-.396\" /> <path d=\"M19.938 10.5a4 4 0 0 1 .585.396\" /> <path d=\"M6 18a4 4 0 0 1-1.967-.516\" /> <path d=\"M19.967 17.484A4 4 0 0 1 18 18\" />","accessibility":"<circle cx=\"16\" cy=\"4\" r=\"1\" /> <path d=\"m18 19 1-7-6 1\" /> <path d=\"m5 8 3-3 5.5 3-2.36 3.5\" /> <path d=\"M4.24 14.5a5 5 0 0 0 6.88 6\" /> <path d=\"M13.76 17.5a5 5 0 0 0-6.88-6\" />","pencil-ruler":"<path d=\"M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13\" /> <path d=\"m8 6 2-2\" /> <path d=\"m18 16 2-2\" /> <path d=\"m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17\" /> <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />","presentation":"<path d=\"M2 3h20\" /> <path d=\"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3\" /> <path d=\"m7 21 5-5 5 5\" />","users-round":"<path d=\"M18 21a8 8 0 0 0-16 0\" /> <circle cx=\"10\" cy=\"8\" r=\"5\" /> <path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\" />","chart-column":"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />","play":"<polygon points=\"6 3 20 12 6 21 6 3\" />","award":"<path d=\"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526\" /> <circle cx=\"12\" cy=\"8\" r=\"6\" />","book-open":"<path d=\"M12 7v14\" /> <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" />","circle-help":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\" /> <path d=\"M12 17h.01\" />","square-pen":"<path d=\"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\" /> <path d=\"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","clipboard-check":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"m9 14 2 2 4-4\" />","graduation-cap":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\" /> <path d=\"M22 10v6\" /> <path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\" />","arrow-right":"<path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" />"};
const ic = n => `<svg class="cx-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${I[n]}</svg>`;
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const time = n => n < 60 ? n + " min" : Math.floor(n / 60) + " hr" + (n % 60 ? " " + n % 60 + " min" : "");
const make = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const page = () => location.hash.replace(/^#\/?/, "").split("/")[0].split("?")[0];
const wide = matchMedia("(min-width: 901px)");
const modIcons = ["flag", "compass", "brain", "accessibility", "pencil-ruler", "house", "presentation", "users-round", "chart-column"];
const SEEN = "ctc-seen-welcome";
let opening = !!(window.COURSE_CONFIG || {}).sample && /^#?$/.test(location.hash);   // the free sample always opens on Welcome
let stop = null, toCoach = false, nav = null, foot = null, shade = null, lastLesson = "";
// Line scenes: every dash is a GPU point that reads brightness (red) and a soft relief (green) from scenes.webp,
// four 3:2 pictures stacked: 0 group session, 1 whiteboard, 2 coaching, 3 seal. "form" runs 0 (loose cloud) to 1 (picture).

function scene(cv){
 const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl||!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)){cv.hidden=true;return null}
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const small=cv.clientWidth<641,fit=()=>Math.min(cv.clientHeight*(small&&cv.closest('.film')?.5:.86),cv.clientWidth*(small||!cv.closest('.film')?1:.575)/1.5);
 const rows=Math.round(Math.max(130,Math.min(230,fit()*Math.min(devicePixelRatio||1,2)/2.9))),cols=Math.round(rows*1.8);
 const V=`precision highp float;attribute vec2 c;attribute vec4 r;uniform sampler2D tx;uniform vec2 res,ms;uniform vec4 box;uniform float t,fr,form,trail,cell;varying float a,l,th,wd,gd;
 vec4 tex(vec2 uv){return texture2DLod(tx,vec2(uv.x,(fr+clamp(uv.y,.003,.997))/4.),0.);}
 void main(){float rowh=box.w/ROWS.;vec2 p;gd=0.;
 if(c.x<0.){gd=step(.62,r.w);float k=fract(t*(.05+.09*r.y)+r.z);float y=r.x;p=box.xy+vec2(.50+.42*fract(r.z*7.3)+k*(.3+r.w*.5),(floor(y*ROWS.)+.5)/ROWS.)*box.zw;p.y+=sin(k*5.+r.w*9.)*rowh*.8*k;
  float w=cell*(1.5+5.*r.w*r.w)*(1.-.5*k);a=smoothstep(0.,.05,k)*pow(1.-k,1.6)*trail*(.35+.65*r.y);l=.75+.25*r.w;gl_PointSize=max(w,2.);th=min(rowh*.17/gl_PointSize,.5);wd=1.;}
 else{vec4 s=tex(c);gd=fr>2.5?1.:s.b;p=box.xy+c*box.zw;p.y-=(s.g-.3)*rowh*3.2;
  float d=.55*r.z*(.35+.65*abs(c.y-.55)*0.+.65*r.w);float e=smoothstep(d,d+.45,form);
  float an=r.x*6.283,ra=sqrt(r.y);vec2 q=vec2(cos(an),sin(an))*ra;q.x+=.12*sin(q.y*6.+t*.7);q.y+=.16*sin(q.x*9.+t*.9)+.1*sin(q.x*23.-t);
  vec2 cl=box.xy+box.zw*vec2(.5+q.x*.62,.46+q.y*.27)+vec2(sin(t*1.3+r.w*40.),cos(t*1.1+r.z*40.))*cell*1.5;p=mix(cl,p,e);
  vec2 g=p-ms;float m=exp(-dot(g,g)/(box.z*box.z*.012));p.x+=m*(r.x-.2)*box.z*.28;p.y+=m*(r.y-.5)*box.z*.05;
  float on=smoothstep(.045,.12,s.r);float sw=exp(-pow((c.y+.12*c.x-fract(t*.07)*1.5+.2)*9.,2.));s.r=min(1.,s.r*(1.+.45*sw));l=mix(.45+.5*r.w,s.r,e);a=mix(step(r.w,.16)*(.35+.6*r.z)*(1.-.5*ra),on*(.22+.95*s.r),e)*(1.-.3*m);
  gl_PointSize=max(mix(cell*1.05,cell*1.5,e),2.);wd=1.;th=mix(.5,clamp(rowh*(.09+.40*s.r)/gl_PointSize,.12,.5),e);}
 gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);if(a<.01)gl_Position=vec4(9.);}`.replace(/ROWS/g,rows);
 const F=`precision mediump float;varying float a,l,th,wd,gd;void main(){float y=abs(gl_PointCoord.y-.5);float k=1.-smoothstep(th*.7,th*1.15,y);if(k<.02)discard;vec3 c=mix(vec3(.10,.60,.54),vec3(.93,1.,.98),clamp(l*1.25,0.,1.));c=mix(c,mix(vec3(.62,.42,.10),vec3(1.,.90,.62),clamp(l*1.1,0.,1.)),gd);gl_FragColor=vec4(c,1.)*a*k;}`;
 const P=gl.createProgram();for(const[t,x]of[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]]){const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.linkProgram(P);gl.useProgram(P);
 const tr=620,n=cols*rows+tr,a=new Float32Array(n*6);let q=0;for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){a[q++]=(x+.5)/cols;a[q++]=(y+.5)/rows;for(let i=0;i<4;i++)a[q++]=Math.random()}for(let i=0;i<tr;i++){a[q++]=-1;a[q++]=0;for(let j=0;j<4;j++)a[q++]=Math.random()}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);for(const[k,z,o]of[['c',2,0],['r',4,8]]){const L=gl.getAttribLocation(P,k);gl.enableVertexAttribArray(L);gl.vertexAttribPointer(L,z,gl.FLOAT,false,24,o)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const u=k=>gl.getUniformLocation(P,k),U={};for(const k of['res','ms','box','t','fr','form','trail','cell'])U[k]=u(k);
 let ready=false,live=true,vis=true,shape=+cv.dataset.shape,want=shape,form=0,trail=0,t0=0,last=0,mx=-1e4,my=-1e4,raf=0;
 const film=cv.closest('.film'),im=new Image();im.onload=()=>{if(!live)return;gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);ready=true;kick()};im.src='media/scenes.webp';
 const step=now=>{raf=0;if(!live)return;const dt=Math.min((now-last)/1000||0,.05);last=now;const still=calm.matches;if(!still)t0+=dt;
  if(film){const k=[...film.querySelectorAll('.pan')],h=innerHeight*.55;want=0;k.forEach((x,i)=>{if(x.getBoundingClientRect().top<h)want=i})}
  if(still){shape=want;form=1}else if(want!=shape){form-=dt*1.5;if(form<=.02){form=0;shape=want}}else form=Math.min(1,form+dt*.5);
  trail+=((shape<3&&form>.6?1:0)-trail)*Math.min(1,dt*2.5);if(still)trail=shape<3?1:0;
  const d=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  const H=fit()*d,W=H*1.5,cx=film&&!small?1-W/w/2-.015:.5;
  gl.uniform2f(U.res,w,h);gl.uniform2f(U.ms,mx*d,my*d);gl.uniform4f(U.box,w*cx-W/2,film&&small?h*.03:(h-H)*(film?.36:.5),W,H);gl.uniform1f(U.t,t0+3);
  gl.uniform1f(U.fr,shape);gl.uniform1f(U.form,form*1.0);gl.uniform1f(U.trail,trail);gl.uniform1f(U.cell,W/cols);
  gl.drawArrays(gl.POINTS,0,n);if(!still)kick()};
 const kick=()=>{if(!raf&&live&&vis&&ready)raf=requestAnimationFrame(step)};
 const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;kick()});io.observe(cv);
 const mv=e=>{const b=cv.getBoundingClientRect();mx=e.pointerType=='touch'?-1e4:e.clientX-b.left;my=e.clientY-b.top};addEventListener('pointermove',mv);addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);calm.addEventListener('change',kick);
 return()=>{live=false;cancelAnimationFrame(raf);io.disconnect();removeEventListener('pointermove',mv);removeEventListener('scroll',kick);removeEventListener('resize',kick);calm.removeEventListener('change',kick);const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}
// ---------- course menu drawer ----------
const menuBtn = document.getElementById("menuBtn");
const drawerOpen = () => wide.matches ? !body.classList.contains("nav-collapsed") : body.classList.contains("nav-open");
function closeDrawer() {
  body.classList.remove("nav-open");
  if (wide.matches) body.classList.add("nav-collapsed");
  syncDrawer();
}
function syncDrawer() {
  const o = drawerOpen(), t = o ? "Hide course menu" : "Show course menu";
  menuBtn.setAttribute("aria-expanded", o); menuBtn.setAttribute("aria-label", t); menuBtn.title = t;
  if (shade) shade.hidden = !o;
}
// ---------- frame: top links and the bottom bar ----------
function frame() {
  if (nav) return;
  nav = make('<nav class="cx-nav" aria-label="Main pages"></nav>');
  document.querySelector(".topbar .brand").after(nav);
  foot = make(`<footer class="cx-foot"><nav aria-label="Course tools">${[["guide", "book-open", "Field Guide", "Quick reference for every model and technique"], ["grades", "chart-column", "Grades", "Your scores and how your final grade is built"], ["help", "circle-help", "Help", "Saving, moving through the course, accessibility"]].map(x => `<a class="cx-tile" href="#/${x[0]}" data-p="${x[0]}"><span class="cx-ico">${ic(x[1])}</span><span><b>${x[2]}</b><small>${x[3]}</small></span></a>`).join("")}</nav></footer>`);
  document.querySelector(".layout").after(foot);
  shade = make('<div class="cx-shade" hidden></div>');
  body.append(shade);
  shade.addEventListener("click", closeDrawer);
  menuBtn.addEventListener("click", () => setTimeout(syncDrawer));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && drawerOpen()) { closeDrawer(); menuBtn.focus(); } });
  side.addEventListener("click", e => { if (e.target.closest("a")) closeDrawer(); });
  if (wide.addEventListener) wide.addEventListener("change", closeDrawer);
  // Leaving a quiz or exam part-way clears the answers, so ask first.
  document.addEventListener("click", e => {
    const a = e.target.closest(".cx-nav a, .cx-foot a, .sidenav a, .topbar .brand");
    if (a && app.querySelector("#quizForm input:checked, #examForm input:checked, #quizForm .sim-res") && !confirm("Leave this page? Your answers so far won't be saved.")) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  app.addEventListener("click", e => { if (e.target.closest("#coachNews a")) toCoach = true; });
  closeDrawer();
}
function links() {
  const p = page() || "home", les = /^(lesson|module|scenarios|quiz|assignment|capstone|exam)$/.test(p);
  const cont = app.querySelector(".hero a.btn");
  if (cont) lastLesson = cont.getAttribute("href");
  if (p === "lesson" || p === "module") lastLesson = location.hash;
  const L = [["#/welcome", "flag", "Welcome", p === "welcome"], ["#/", "house", "Dashboard", p === "home"], [lastLesson || "#/", "play", les ? "Lesson" : "Continue", les], ["#/certificate", "award", "Certificate", p === "certificate"]];
  nav.innerHTML = L.map(x => `<a href="${esc(x[0])}" ${x[3] ? 'aria-current="page"' : ""}>${ic(x[1])}<span>${x[2]}</span></a>`).join("");
  foot.querySelectorAll("a").forEach(a => a.dataset.p === p ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
}
// ---------- pages ----------
function home() {
  const hero = app.querySelector(".hero"), C = window.COURSE, W = window.COURSE_CONFIG.weights;
  const pct = ((side.querySelector(".nav-progress small") || {}).textContent || "").match(/\d+/);
  if (pct) hero.querySelector("h1").after(make(`<div class="cx-pct" aria-hidden="true">${pct[0]}%</div>`));
  hero.append(make('<canvas data-shape="2" aria-hidden="true"></canvas>'));
  const rows = [...app.querySelectorAll(".mod-row")], cont = hero.querySelector("a.btn"), les = cont && cont.getAttribute("href").match(/^#\/lesson\/(.+)$/);
  const cur = les && C.modules.find(m => m.lessons.some(l => l.id === les[1]));
  const curRow = cur ? C.outline.findIndex(o => o.id === cur.id) : -1, special = cont && !les ? cont.getAttribute("href") : "";
  const path = make(`<ol class="cx-path" aria-label="Certification path">${rows.map((r, i) => {
    const a = r.querySelector("h3 a"), done = r.classList.contains("is-done"), now = i === curRow || (special && a && a.getAttribute("href") === special);
    const n = i < C.outline.length ? "Module " + i : i === C.outline.length ? "Capstone" : "Exam";
    const inner = `<b>${ic(done ? "check" : modIcons[i] && i < C.outline.length ? modIcons[i] : i === C.outline.length ? "clipboard-check" : "graduation-cap")}</b>${n}<span class="sr-only">, ${done ? "complete" : now ? "in progress" : a ? "open" : "locked"}</span>`;
    return `<li class="${done ? "d" : now ? "n" : ""}">${a ? `<a href="${a.getAttribute("href")}">${inner}</a>` : `<span>${inner}</span>`}</li>`; }).join("")}</ol>`);
  hero.after(path);
  if (cur) {
    const i = cur.lessons.findIndex(l => l.id === les[1]), l = cur.lessons[i], num = C.outline.findIndex(o => o.id === cur.id);
    const t = [["play", `Lesson ${num}.${i + 1}: ${l.title}`, l.minutes + " min, ready now", les[0]]];
    if (cur.lessons[i + 1]) t.push(["book-open", `Lesson ${num}.${i + 2}: ${cur.lessons[i + 1].title}`, cur.lessons[i + 1].minutes + " min", "#/module/" + cur.id]);
    if (cur.quiz) t.push(["circle-help", `Module ${num} quiz`, `${cur.quiz.draw} questions, pass mark ${window.COURSE_CONFIG.passMark}%`, "#/module/" + cur.id]);
    if (cur.assignment && t.length < 3) t.push(["square-pen", "Assignment: " + cur.assignment.title, cur.assignment.minutes + " min", "#/module/" + cur.id]);
    path.after(make(`<section><h2>Coming up</h2><div class="cx-due">${t.map(x => `<a class="cx-tile" href="${x[3]}"><span class="cx-ico">${ic(x[0])}</span><span><b>${esc(x[1])}</b>${esc(x[2])}</span></a>`).join("")}</div></section>`));
  }
  app.append(make(`<section><h2>How your final grade is built</h2><div class="cx-wt">${[["quiz", "Module quizzes"], ["assignment", "Assignments"], ["capstone", "Capstone"], ["exam", "Certification exam"]].map(x => `<div style="flex:${W[x[0]]} 1 0"><b>${W[x[0]]}%</b>${x[1]}</div>`).join("")}</div></section>`));
}
function welcome() {
  const C = window.COURSE, G = window.COURSE_CONFIG, cont = app.querySelector(".hero a.btn"), go = cont ? cont.getAttribute("href") : "#/", ar = ic("arrow-right");
  const fresh = cont && /^Start/.test(cont.textContent), SM = G.sample, last = G.sampleOpen - 1;   // SM: the free sample edition
  document.title = "Welcome | " + G.programName;
  app.innerHTML = `<div class="film"><div class="stage"><canvas data-shape="0" role="img" aria-label="Training scenes drawn in glowing lines: a trainer with a group, a trainer at a whiteboard, a coach beside a learner, and a certification seal"></canvas></div>
<section class="pan"><h1>Become a Certified Corporate Trainer</h1><div class="lo"><p>Learn to design, deliver and evaluate training that changes how people work.</p><a class="btn" href="#/">${fresh ? SM ? "Open the free sample" : "Enter the course" : "Go to your dashboard"}</a></div><div class="rt">${SM ? `Free sample: Modules 0 to ${last} are fully open.` : `Self-paced, about ${G.learningHours} hours. ${G.lessonCount} lessons.`}</div></section>
<section class="pan"><h2>Design it, deliver it, then prove it worked</h2><div class="lo"><p>The modules follow the work of a trainer in order: understand the need, design for how adults learn, set up the room, deliver, then measure the results.</p><a class="btn btn-2" href="${go}">${fresh ? "Start the first lesson" : "Continue where you left off"}</a></div><div class="rt">An orientation and ${C.outline.length - 1} core modules.</div></section>
<section class="pan"><h2>Coach people to their own solutions</h2><div class="lo"><p>Give feedback that changes behavior, handle the hard moments, and lead short coaching conversations with the GROW model.</p><a class="btn btn-2" href="#/guide">Open the Field Guide</a></div><div class="rt">Practice in every module, on your own work.</div></section>
<section class="pan"><h2>Earn a credential that can be verified</h2><div class="lo"><p>Finish the capstone, score ${G.passMark}% or higher on the exam, and receive a certificate with its own certification ID.</p><a class="btn btn-2" href="#/certificate">See the certificate</a></div><div class="rt">Valid for ${G.certValidYears} years, then renewable.</div></section></div>
<section class="cx-all"><h2>The whole program</h2>${SM ? `<p>About ${G.learningHours} hours and ${G.lessonCount} lessons in the full course. Modules 0 to ${last} are open in this free sample.</p>` : ""}<ol>${C.outline.map((m, i) => `<li><span>${esc(m.title)}${SM && i <= last ? ' <em class="cx-free">Free</em>' : ""}</span><small>${time((C.modules.find(x => x.id === m.id) || m).minutes)}</small></li>`).join("")}<li><span>${esc(C.capstone.title)}</span><small>${time(C.capstone.minutes)}</small></li><li><span>${esc(C.exam.title)}</span><small>${time(C.exam.minutes)}</small></li></ol></section>`;
}
function lesson() {
  const st = [...app.children].filter(x => x.matches(".step")), end = app.querySelector(".lesson-end");
  if (st.length < 2 || !end) return;
  const wrap = make('<div class="cx-les"><ol class="cx-steps" aria-label="Lesson steps"></ol><div class="cx-body"></div></div>'), rail = wrap.firstChild, box = wrap.lastChild;
  const names = st.map(x => [...x.querySelector("h2").childNodes].filter(n => n.nodeType === 3).map(n => n.data).join("").trim().split(":")[0]);
  const seen = new Set(app.querySelector(".meta .ok") ? st.keys() : []);
  st[0].before(wrap); st.forEach(x => box.append(x));
  const turn = make('<div class="cx-turn"></div>'); box.append(turn, end);
  let at = 0;
  function show(i, move) {
    if (i !== at) st[at].querySelectorAll("video,audio").forEach(v => v.pause());
    at = i; seen.add(i);
    st.forEach((x, j) => x.classList.toggle("cx-off", j !== i));
    end.classList.toggle("cx-off", i !== st.length - 1);
    rail.innerHTML = names.map((n, j) => `<li class="${seen.has(j) ? "d" : ""}"><button type="button" data-i="${j}" ${j === i ? 'aria-current="step"' : ""} aria-label="Step ${j + 1} of ${st.length}: ${esc(n)}"><b>${seen.has(j) && j !== i ? ic("check") : j + 1}</b><em style="font-style:normal">${esc(n)}</em></button></li>`).join("");
    turn.innerHTML = (i ? `<button type="button" class="btn btn-2" data-i="${i - 1}">Back</button>` : "<span></span>") + (i < st.length - 1 ? `<button type="button" class="btn" data-i="${i + 1}">Next: ${esc(names[i + 1])}</button>` : "");
    if (move) { const h = st[i].querySelector("h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); if (wrap.getBoundingClientRect().top < 0) scrollTo(0, wrap.getBoundingClientRect().top + scrollY - 90); }
  }
  wrap.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) show(+b.dataset.i, true); });
  const c = toCoach ? st.findIndex(x => x.querySelector("#coachBox")) : -1; toCoach = false;
  show(c > 0 ? c : 0);
}
// ---------- runs after every page js/app.js draws ----------
function enhance() {
  if (!window.COURSE || !side.querySelector(".nav-mods") || app.querySelector(":scope > .cx-done")) return;
  frame();
  if (stop) { stop(); stop = null; }
  let p = page() || "home";
  if (!/^(welcome|module|scenarios|guide|lesson|quiz|assignment|grades|certificate|capstone|exam|help)$/.test(p)) p = "home";
  if (opening) { opening = false; if (p === "home") { try { localStorage.setItem(SEEN, "1"); } catch (e) {} location.replace("#/welcome"); return; } }
  if (p === "home") {
    const b = app.querySelector(".hero a.btn"); let seen = "1";
    try { seen = localStorage.getItem(SEEN); localStorage.setItem(SEEN, "1"); } catch (e) {}
    if (!seen && b && /^Start/.test(b.textContent)) { location.replace("#/welcome"); return; }
  }
  links();
  app.className = "main cx-" + p;
  if (p === "home") home(); else if (p === "welcome") welcome(); else if (p === "lesson") lesson();
  if (p !== "welcome" && /^Welcome \|/.test(document.title)) document.title = window.COURSE_CONFIG.programName + (window.COURSE_CONFIG.sample ? " (Free Sample)" : "") + " | " + window.COURSE_CONFIG.orgName;
  app.append(make('<i class="cx-done" hidden></i>'));
  const cv = app.querySelector("canvas"); if (cv) stop = scene(cv);
}
new MutationObserver(enhance).observe(app, { childList: true });
addEventListener("hashchange", () => { if (nav) closeDrawer(); });
enhance();
})();
