(() => {
"use strict";
const $=id=>document.getElementById(id);
const episodes=window.EPISODES;
const audio=$("narration");
const KEY="word-in-motion-v1";
const makeDefault=()=>({positions:{},completed:{},last:null,captions:true,rate:1,reduced:null});
let state=makeDefault();
try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(saved&&typeof saved==="object"){state={...state,...saved,positions:saved.positions&&typeof saved.positions==="object"?saved.positions:{},completed:saved.completed&&typeof saved.completed==="object"?saved.completed:{}};}}catch{}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const format=x=>{x=Math.floor(Math.max(0,Number.isFinite(x)?x:0));return Math.floor(x/60)+":"+String(x%60).padStart(2,"0")};
const get=id=>episodes.find(e=>e.id===id);
const reducedSystem=matchMedia("(prefers-reduced-motion: reduce)");
const isReduced=()=>state.reduced===null?reducedSystem.matches:!!state.reduced;
const rates=[.75,1,1.25,1.5,2];
if(!rates.includes(state.rate))state.rate=1;
let current=null,filter="all",sceneIndex=-1,verseIndex=-1,activeShot=$("shotA"),pendingSeek=null,loadSerial=0,raf=0,lastSaved=0,toastTimer=0;
const canvas=$("effects"),ctx=canvas.getContext("2d");
let film=null,filmId=null,filmRequested=true,filmFailed=false,lastFilmTime=-1;
function showVisualMode(){const enabled=!!(current?.animation&&film&&filmRequested&&!filmFailed);$("stage").classList.toggle("is-animated",enabled);$("filmCanvas").hidden=!enabled;$("animationBadge").hidden=!enabled&&!(current?.animation&&filmFailed);$("animationBadge").textContent=enabled?"3D ANIMATION":"ILLUSTRATION FALLBACK";$("styleBtn").hidden=!current?.animation||filmFailed;$("styleBtn").textContent=enabled?"Switch to illustrations":"Watch 3D animation";$("styleBtn").setAttribute("aria-pressed",String(enabled));$("episodeStyle").textContent=enabled?"3D animated episode":current?.animation&&filmFailed?"Illustration mode · 3D unavailable":"Motion illustration";$("stage").setAttribute("aria-label",enabled?"Animated Bible scene":"Motion illustrated scene");return enabled}
function prepareFilm(){filmRequested=true;lastFilmTime=-1;if(current?.animation!==filmId){if(film)try{film.dispose()}catch{}film=null;filmId=current?.animation||null;filmFailed=false;}if(filmId&&!film&&!filmFailed){try{film=window.StormFilm.create($("filmCanvas"),filmId);}catch(err){filmFailed=true;console.warn("3D unavailable; using illustrations.",err?.message);}}showVisualMode();}
$("filmCanvas").addEventListener("webglcontextlost",e=>{e.preventDefault();filmFailed=true;showVisualMode();if(current){paintMotion(pendingSeek??audio.currentTime,true);notify("3D is unavailable on this device. Illustrations remain available.")}});
function notify(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2300)}
function validPos(e){let p=Number(state.positions[e.id]);return Number.isFinite(p)&&p>1&&p<e.duration-1?p:0}
function showCards(){
 let list=episodes.filter(e=>filter==="all"||filter==="new"&&e.section.startsWith("New")||filter==="old"&&e.section.startsWith("Old")||filter==="continue"&&validPos(e)>0);
 $("cards").replaceChildren();
 if(!list.length){const msg=document.createElement("p");msg.className="empty";msg.textContent="No unfinished episodes yet. Choose All episodes to start exploring.";$("cards").append(msg);}
 for(const e of list){
  const b=document.createElement("button");b.className="card";b.dataset.episode=e.id;b.type="button";
  const pos=validPos(e),completed=!!state.completed[e.id],cover=e.cover||e.scenes[Math.min(e.id==="storm"?2:3,e.scenes.length-1)]?.image||"og.jpg";
  b.innerHTML='<div class="card-art"><img alt="" loading="lazy"><span class="play-mini" aria-hidden="true">▶</span><span class="length"></span></div><div class="card-text"><small></small><h3></h3><p></p><p class="content-note"></p><p class="card-format"></p><div class="card-progress" hidden><i></i></div><div class="continued"></div></div>';
  b.querySelector("img").src=cover;b.querySelector(".length").textContent=format(e.duration);b.querySelector("small").textContent=e.section;b.querySelector("h3").textContent=e.title;b.querySelector(".card-text p").textContent=e.ref;b.querySelector(".content-note").textContent=e.rating;b.querySelector(".card-format").textContent=e.animation?"3D ANIMATED ADVENTURE":"MOTION ILLUSTRATION";
  if(pos){b.querySelector(".card-progress").hidden=false;b.querySelector("i").style.width=100*pos/e.duration+"%";b.querySelector(".continued").textContent="Continue at "+format(pos)}
  else if(completed)b.querySelector(".continued").textContent="✓ Watched · Replay any time";
  b.setAttribute("aria-label",(pos?"Continue ":"Watch ")+e.title+", "+e.ref);b.addEventListener("click",()=>openEpisode(e.id,true,true));$("cards").append(b);
 }
 const e=get(state.last);$("continueBox").hidden=!e||!validPos(e);if(e&&validPos(e)){$("continueTitle").textContent=e.title;$("continueTime").textContent=format(validPos(e))+" of "+format(e.duration)}
}
function showCatalog(updateUrl=true){if(current){savePos();audio.pause();audio.removeAttribute("src");audio.load();current=null;showVisualMode();}loadSerial++;pendingSeek=null;cancelAnimationFrame(raf);$("watch").hidden=true;$("catalog").hidden=false;showCards();if(updateUrl){const u=new URL(location.href);u.searchParams.delete("episode");u.hash="";history.pushState(null,"",u)}window.scrollTo(0,0);}
function openEpisode(id,autoplay=false,updateUrl=false){
 const e=get(id);if(!e)return;
 if(current){savePos();audio.pause()}
 current=e;loadSerial++;sceneIndex=-1;verseIndex=-1;pendingSeek=validPos(e);lastSaved=0;
 $("catalog").hidden=true;$("watch").hidden=false;$("finished").hidden=true;prepareFilm();$("audioError").hidden=true;
 $("episodeTitle").textContent=e.title;$("episodeSection").textContent=e.section;$("episodeRef").textContent=e.ref;$("episodeRating").textContent=e.rating;$("episodeDescription").textContent=e.description;$("readErv").href=e.readERV;
 $("transcript").replaceChildren();for(const cue of e.verses){const b=document.createElement("button");b.type="button";b.className="verse";b.dataset.verse=cue.verse;const n=document.createElement("b"),t=document.createElement("span");n.textContent=cue.verse;t.textContent=cue.text;b.append(n,t);b.addEventListener("click",()=>seek(cue.start));$("transcript").append(b)}
 for(const shot of e.scenes){const im=new Image();im.src=shot.image}
 activeShot=$("shotA");$("shotA").className="shot active";$("shotB").className="shot";$("shotA").removeAttribute("src");$("shotB").removeAttribute("src");
 $("timeline").max=e.duration;$("timeline").value=pendingSeek;
 render(pendingSeek,true);audio.src=e.audio;audio.playbackRate=state.rate;audio.load();
 syncBtns();state.last=e.id;store();
 if(updateUrl){const u=new URL(location.href);u.searchParams.set("episode",e.id);u.hash="";history.pushState(null,"",u)}
 window.scrollTo(0,0);if(autoplay)play();
}
function savePos(){if(!current||pendingSeek!==null)return;const t=audio.currentTime;if(!Number.isFinite(t))return;if(audio.ended){state.positions[current.id]=0;state.completed[current.id]=true}else{state.positions[current.id]=t;state.last=current.id}store()}
function syncBtns(){
 const playing=!audio.paused&&!audio.ended;
 $("playBtn").firstElementChild.textContent=playing?"❚❚":"▶";$("playBtn").setAttribute("aria-label",playing?"Pause":"Play");$("centerPlay").hidden=playing;$("centerPlay").textContent=audio.ended?"↻":"▶";$("centerPlay").setAttribute("aria-label",audio.ended?"Replay episode":"Play episode");
 $("caption").hidden=!state.captions;$("ccBtn").setAttribute("aria-pressed",String(state.captions));$("speedBtn").textContent=state.rate+"×";$("speedBtn").setAttribute("aria-label","Playback speed "+state.rate+" times; tap to change");$("motionBtn").setAttribute("aria-pressed",String(isReduced()));$("motionBtn").textContent=isReduced()?"Reduced motion: On":"Reduce motion";
}
function play(){
 if(!current)return;
 const serial=loadSerial;
 $("audioError").hidden=true;
 if(audio.ended){seek(0);$("finished").hidden=true;}
 audio.play().then(()=>{if(serial===loadSerial)syncBtns()}).catch(()=>{if(serial===loadSerial){$("audioError").hidden=false;syncBtns()}})
}
function togglePlay(){if(!current)return;if(audio.paused||audio.ended)play();else audio.pause()}
function seek(t){if(!current)return;t=Math.max(0,Math.min(Number.isFinite(audio.duration)?audio.duration:current.duration,Number(t)||0));$("finished").hidden=true;if(audio.readyState===0){pendingSeek=t;render(t,true)}else{pendingSeek=null;audio.currentTime=t;render(t,true);savePos()}}
function render(t,hard=false){
 if(!current)return;const e=current;const sc=e.scenes.findLastIndex(s=>t+0.001>=s.start),vi=e.verses.findLastIndex(v=>t+0.001>=v.start);const si=Math.max(0,sc),idx=Math.max(0,vi);
 if(si!==sceneIndex){const s=e.scenes[si];let newShot=sceneIndex<0?activeShot:(activeShot===$("shotA")?$("shotB"):$("shotA"));newShot.src=s.image;newShot.alt=s.label;newShot.style.transition=hard||isReduced()?"none":"";if(newShot!==activeShot)activeShot.classList.remove("active");newShot.classList.add("active");activeShot=newShot;sceneIndex=si;$("sceneName").textContent=s.label;}
 if(idx!==verseIndex){const cue=e.verses[idx];$("verseRef").textContent=e.book+" "+e.chapter+":"+cue.verse+" · BSB";$("verseText").textContent=cue.text;$("transcript").querySelector(".current")?.classList.remove("current");$("transcript").querySelector('[data-verse="'+cue.verse+'"]')?.classList.add("current");verseIndex=idx;}
 $("timeline").value=Math.min(t,e.duration);$("timeLabel").textContent=format(t)+" / "+format(Number.isFinite(audio.duration)?audio.duration:e.duration);
 paintMotion(t,hard);
}
function paintMotion(t,hard=false){
 if(!current||sceneIndex<0)return;
 if(current.animation&&film&&filmRequested&&!filmFailed){try{if(hard||Math.abs(t-lastFilmTime)>.022){lastFilmTime=t;film.draw(t,isReduced());}return;}catch{filmFailed=true;showVisualMode();notify("3D playback unavailable; switched to illustrations.");}}
const scene=current.scenes[sceneIndex];const duration=(current.scenes[sceneIndex+1]?.start??current.duration)-scene.start;
 const progress=Math.max(0,Math.min(1,(t-scene.start)/Math.max(1,duration)));const r=isReduced();
 let fx=scene.fx;let scale=1.02+(r?0:.075*progress),dx=r?0:Math.sin(progress*Math.PI)*1.1,dy=r?0:Math.cos(progress*Math.PI)*.65,angle=r?0:fx==="storm"?Math.sin(t*1.55)*1.25:fx==="calm"?Math.sin(t*.4)*.22:0;
 activeShot.style.transform=`scale(${scale.toFixed(4)}) translate(${dx.toFixed(3)}%,${dy.toFixed(3)}%) rotate(${angle.toFixed(3)}deg)`;
 if(!ctx)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 if(canvas.width!==Math.round(w)||canvas.height!==Math.round(h)){canvas.width=Math.round(w);canvas.height=Math.round(h)}
 ctx.clearRect(0,0,w,h);if(r)return;
 // Deterministic moving atmosphere. No flashing, no strobe, no graphic imagery.
 if(fx==="storm"||fx==="settle"){
  let strength=fx==="storm"?1:Math.max(0,1-progress*1.6);ctx.strokeStyle=`rgba(200,224,245,${.35*strength})`;ctx.lineWidth=1.1;ctx.beginPath();for(let i=0;i<95;i++){let x=((i*137.31+t*110)% (w+50)+w+50)%(w+50)-25,y=((i*103.5+t*270)%(h+30))-15;ctx.moveTo(x,y);ctx.lineTo(x-8,y+17)}ctx.stroke();
  ctx.strokeStyle=`rgba(200,225,237,${.18*strength})`;ctx.lineWidth=1.4;for(let j=0;j<3;j++){ctx.beginPath();for(let x=0;x<w;x+=5){let y=h*(.89+j*.045)+Math.sin(x*.035+t*2+j)*4.2; if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}
 } else if(fx==="calm"||fx==="deep"||fx==="light"){
  ctx.strokeStyle=fx==="deep"?"rgba(134,184,220,.15)":"rgba(255,224,157,.13)";ctx.lineWidth=1.5;for(let i=0;i<8;i++){const x=(i*151.15+t*12)%(w+70)-35,y=h*(.70+(i%4)*.06)+Math.sin(t*.8+i)*1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+14,y-2,x+34,y);ctx.stroke()}
  if(fx==="light"){const g=ctx.createRadialGradient(w*.55,h*.25,0,w*.55,h*.25,w*.65);g.addColorStop(0,`rgba(255,220,145,${.12*progress})`);g.addColorStop(1,"rgba(255,220,145,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
 } else {for(let i=0;i<20;i++){const x=(i*97.37+t*(2+i%4))%w,y=(i*48.19+Math.sin(t*.45+i)*8+h)%h;ctx.beginPath();ctx.fillStyle=`rgba(255,229,171,${.08+(Math.sin(t*.5+i)+1)*.045})`;ctx.arc(x,y,1.2+i%3*.5,0,Math.PI*2);ctx.fill()}}
}
function frame(){if(!current||audio.paused||audio.ended)return;render(pendingSeek??audio.currentTime);raf=requestAnimationFrame(frame)}
audio.addEventListener("loadedmetadata",()=>{if(!current)return;const t=pendingSeek??0;pendingSeek=null;audio.currentTime=Math.min(t,Math.max(0,audio.duration-.1));audio.playbackRate=state.rate;$("timeline").max=audio.duration;render(audio.currentTime,true)});
audio.addEventListener("play",()=>{syncBtns();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)});
audio.addEventListener("pause",()=>{cancelAnimationFrame(raf);syncBtns();savePos()});
audio.addEventListener("timeupdate",()=>{if(!current||pendingSeek!==null)return;render(audio.currentTime);if(Math.abs(audio.currentTime-lastSaved)>2.5){lastSaved=audio.currentTime;savePos()}});
audio.addEventListener("ended",()=>{if(!current)return;state.completed[current.id]=true;state.positions[current.id]=0;store();syncBtns();render(audio.duration,true);$("finished").hidden=false;cancelAnimationFrame(raf)});
audio.addEventListener("error",()=>{if(current){$("audioError").hidden=false;syncBtns()}});
window.addEventListener("pagehide",savePos);
document.addEventListener("visibilitychange",()=>{if(document.hidden)savePos()});
$("watchFeatured").onclick=()=>openEpisode("storm",true,true);
$("continueBtn").onclick=()=>openEpisode(state.last,true,true);
$("homeLink").onclick=e=>{e.preventDefault();showCatalog(true)};
$("backBtn").onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});$("player").classList.remove("expanded");showCatalog(true)};
$("playBtn").onclick=togglePlay;$("centerPlay").onclick=togglePlay;
$("timeline").addEventListener("input",e=>seek(e.target.value));
$("rewind").onclick=()=>seek((pendingSeek??audio.currentTime)-10);$("forward").onclick=()=>seek((pendingSeek??audio.currentTime)+10);
$("ccBtn").onclick=()=>{state.captions=!state.captions;store();syncBtns()};
$("speedBtn").onclick=()=>{state.rate=rates[(rates.indexOf(state.rate)+1)%rates.length];audio.playbackRate=state.rate;store();syncBtns()};
$("restartBtn").onclick=()=>{seek(0);play()};
$("styleBtn").onclick=()=>{filmRequested=!filmRequested;lastFilmTime=-1;showVisualMode();render(pendingSeek??audio.currentTime,true);};
window.addEventListener("resize",()=>{if(current)render(pendingSeek??audio.currentTime,true)});
$("motionBtn").onclick=()=>{state.reduced=!isReduced();store();syncBtns();render(pendingSeek??audio.currentTime,true)};
$("fullBtn").onclick=async()=>{const p=$("player");if(document.fullscreenElement){await document.exitFullscreen();return}if(p.classList.contains("expanded")){p.classList.remove("expanded");return}try{if(p.requestFullscreen){await p.requestFullscreen();return}}catch{}p.classList.add("expanded")};
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("player").classList.remove("expanded")});
$("shareBtn").onclick=async()=>{const u=new URL(location.href);u.searchParams.set("episode",current.id);u.hash="";try{await navigator.clipboard.writeText(u.toString());notify("Episode link copied!")}catch{window.prompt("Copy this episode link:",u.toString())}};
$("nextBtn").onclick=()=>{const i=episodes.indexOf(current);openEpisode(episodes[(i+1)%episodes.length].id,true,true)};
for(const b of document.querySelectorAll("[data-filter]"))b.onclick=()=>{filter=b.dataset.filter;for(const f of document.querySelectorAll("[data-filter]"))f.setAttribute("aria-pressed",String(f===b));showCards()};
const route=()=>{const id=new URL(location.href).searchParams.get("episode");if(get(id)){if(current?.id!==id)openEpisode(id,false,false)}else showCatalog(false)};
window.addEventListener("popstate",route);reducedSystem.addEventListener?.("change",()=>{syncBtns();if(current)render(pendingSeek??audio.currentTime,true)});
showCards();const first=new URL(location.href).searchParams.get("episode");if(get(first))openEpisode(first,false,false);
})();
