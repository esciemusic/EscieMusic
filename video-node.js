/* ESCIE video skull node (v9, cuhz approved 2026-12-28): dark navy and
   gold sinister skull, icon bottom-left, frameless. Tap and the hinged
   jaw opens into a full-width mouth screen; the real <video> plays in
   the mouth; fullscreen is the video itself filling the screen, no
   skull. Audio keeps the same original dark/gold colours bottom-right
   (player-node.js); AUDIO / VIDEO labels tell them apart. Still-in-the-lab
   state until an approved drop exists. WATCH is the YouTube embed,
   revealed by this skull only from the approved projection
   (drop-projection.js). Counts come from YouTube or stay hidden. */
(function(){
"use strict";
var DROPS=(window.ESCIE_DROP_PROJECTION?window.ESCIE_DROP_PROJECTION.currentDrops():[])
 .filter(function(d){return !!d.youtube_id;});
var VIDEOS=DROPS.length?DROPS.map(function(d){return {title:d.title,src:"",poster:d.cover||"",drop:d};})
 :[{title:"Still in the lab",src:"",poster:""}];
var pendingQueue=null,pendingLoad=null,buildApi=null;
window.ESCIE_VIDEO_PLAYER={
 load:function(video){if(buildApi)buildApi.load(video);else pendingLoad=video;},
 setQueue:function(queue){if(buildApi)buildApi.setQueue(queue);else pendingQueue=queue;},
 attach:function(){/* video node owns its video element */}
};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
function build(){
 if(document.querySelector(".video-node"))return;
 var cur=0;
 var el=document.createElement("div");
 el.className="video-node closed";
 el.setAttribute("role","region");
 el.setAttribute("aria-label","Video player");
 el.innerHTML=
  '<div class="video-stage" role="button" tabindex="0" aria-label="Open video player — drag to move" aria-expanded="false" aria-controls="video-mouth">'+
   '<canvas class="video-smoke" aria-hidden="true"></canvas>'+
   '<div class="video-mouth" id="video-mouth">'+
    '<video class="video-screen" playsinline preload="none" aria-label="Video screen"></video>'+
    '<iframe class="drop-embed drop-embed-video" title="WATCH on YouTube" loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" hidden></iframe>'+
    '<span class="video-bigplay" aria-hidden="true">&#9654;</span>'+
   '</div>'+
   '<img class="video-openjaw" alt="" aria-hidden="true" draggable="false">'+
   '<img class="video-openjaw video-lowerjaw" alt="" aria-hidden="true" draggable="false">'+
   '<img class="video-skullart video-upper" alt="" aria-hidden="true" draggable="false">'+
   '<img class="video-skullart video-jawart" alt="" aria-hidden="true" draggable="false">'+
   '<span class="video-mouthslit" aria-hidden="true"></span>'+
   '<span class="video-jawplay" aria-hidden="true">&#9654;</span>'+
   '<span class="video-label" aria-hidden="true">VIDEO</span>'+
   '<div class="video-timeline"><input class="video-seek" type="range" min="0" max="0" step="0.1" value="0" aria-label="Seek"></div>'+
   '<div class="video-jaw-controls">'+
    '<button type="button" data-v="close" aria-label="Close video player">&#10005;</button>'+
    '<button type="button" data-v="play" class="video-play" aria-label="Play" aria-pressed="false">&#9654;</button>'+
    '<button type="button" data-v="full" aria-label="Fullscreen">&#9974;</button>'+
   '</div>'+
   '<span class="video-time video-time-cur">0:00</span>'+
   '<span class="video-time video-time-dur">0:00</span>'+
   '<div class="video-title"><b>Still in the lab</b><span class="video-kicker">VIDEO</span>'+
   '<span class="drop-count" hidden></span>'+
   '<a class="drop-spotify" target="_blank" rel="noopener noreferrer" hidden>SPOTIFY</a></div>'+
   '<p class="skull-lab-msg">Still in the lab</p>'+
   '<a class="skull-notify" href="mailto:escie.mgmt@gmail.com?subject=ESCIE%20notify%20me">NOTIFY ME</a>'+
   '<a class="skull-door-out" href="https://www.instagram.com/officialescie" target="_blank" rel="noopener noreferrer">FOLLOW @officialescie</a>'+
  '</div>';
 if(DROPS.length)el.classList.add("has-drop"); else el.classList.add("is-lab");
 if(!DROPS.length){el.querySelectorAll("[data-v='play'],[data-v='full'],.video-seek").forEach(function(b){b.disabled=true;b.setAttribute("aria-disabled","true");});}
 document.body.appendChild(el);
 var stage=el.querySelector(".video-stage"),
     video=el.querySelector(".video-screen"),
     playBtn=el.querySelector(".video-play"),
     seek=el.querySelector(".video-seek"),
     tcur=el.querySelector(".video-time-cur"),
     tdur=el.querySelector(".video-time-dur"),
     title=el.querySelector(".video-title b"),
     dropFrame=el.querySelector(".drop-embed-video"),
     dropCount=el.querySelector(".drop-count");
 /* Lazy skull images: embedded WebP loads only when the node builds. */
 function setArt(){
   if(!window.ESCIE_SKULL_VIDEO_CLOSED)return false;
   el.querySelectorAll(".video-skullart").forEach(function(i){i.src=window.ESCIE_SKULL_VIDEO_CLOSED;});
   el.querySelectorAll(".video-openjaw").forEach(function(i){i.src=window.ESCIE_SKULL_VIDEO_OPEN;});
   return true;
 }
 if(!setArt()){
   var s=document.createElement("script");s.src="video-skull.js?v=nohair1";
   s.onload=setArt;document.head.appendChild(s);
 }
 /* Position: bottom-left by default, session-remembered dragged spot. */
 var KEY="escie-video-skull-pos",pos=null;
 try{pos=JSON.parse(sessionStorage.getItem(KEY)||"null");}catch(e){}
 if(!pos||typeof pos.x!=="number"||typeof pos.y!=="number")pos=null;
 function clamp(x,y,w,h){return{
   x:Math.min(Math.max(4,x),Math.max(4,window.innerWidth-w-4)),
   y:Math.min(Math.max(4,y),Math.max(4,window.innerHeight-h-30))};}
 function place(){
   if(!pos){el.style.left="";el.style.top="";return;}
   var c=clamp(pos.x,pos.y,60,84);pos=c;
   el.style.left=c.x+"px";el.style.top=c.y+"px";
   el.style.right="auto";el.style.bottom="auto";
 }
 function setExpanded(open){
   el.classList.toggle("closed",!open);
   el.classList.toggle("expanded",open);
   stage.setAttribute("aria-expanded",open?"true":"false");
   stage.setAttribute("aria-label",open?"Video player":"Open video player — drag to move");
   if(open){el.style.left="";el.style.top="";el.style.right="";el.style.bottom="";}
   else{if(document.fullscreenElement)document.exitFullscreen();video.pause();if(dropFrame.dataset.src){dropFrame.removeAttribute("src");dropFrame.dataset.src="";}place();}
 }
 place();
 window.addEventListener("resize",function(){if(el.classList.contains("closed"))place();});
 function fmt(s){if(!isFinite(s)||s<0)return "0:00";var m=Math.floor(s/60),x=Math.floor(s%60);return m+":"+(x<10?"0":"")+x;}
 function paint(){
   var d=video.duration||0;
   seek.max=d||0;seek.value=video.currentTime||0;
   seek.style.setProperty("--fill",(d?(video.currentTime/d*100):0)+"%");
   tcur.textContent=fmt(video.currentTime);tdur.textContent=fmt(d);
 }
 function setPlaying(on){
   playBtn.innerHTML=on?"&#10074;&#10074;":"&#9654;";
   playBtn.setAttribute("aria-label",on?"Pause":"Play");
   playBtn.setAttribute("aria-pressed",on?"true":"false");
   el.classList.toggle("playing",on);
 }
 function load(i,autoplay){
   cur=(i+VIDEOS.length)%VIDEOS.length;
   title.textContent=VIDEOS[cur].title;
   if(VIDEOS[cur].drop){showDrop(VIDEOS[cur].drop,autoplay);return;}
   dropFrame.hidden=true;video.hidden=false;
   el.querySelector(".video-kicker").textContent="VIDEO";
   if(VIDEOS[cur].poster)video.poster=VIDEOS[cur].poster;else video.removeAttribute("poster");
   if(!VIDEOS[cur].src){
     video.removeAttribute("src");video.load();
     setPlaying(false);paint();return;
   }
   if(video.dataset.i!==String(cur)){
     video.dataset.i=String(cur);video.src=VIDEOS[cur].src;
   }
   if(autoplay)video.play();
 }
 function showDrop(drop,autoplay){
   var url=window.ESCIE_DROP_PROJECTION?window.ESCIE_DROP_PROJECTION.youtubeEmbedUrl(drop):"";
   if(!url){title.textContent="Still in the lab";setPlaying(false);return;}
   video.pause();video.hidden=true;dropFrame.hidden=false;
   el.querySelector(".video-kicker").textContent="WATCH — "+drop.date;
   var spotify=el.querySelector(".drop-spotify");
   if(drop.spotify_url){spotify.href=drop.spotify_url;spotify.hidden=false;}else{spotify.removeAttribute("href");spotify.hidden=true;}
   /* Platform count only; hidden until YouTube itself returns one.
      The embed shows YouTube's own count either way. */
   dropCount.hidden=true;dropCount.textContent="";
   if(window.ESCIE_DROP_PROJECTION)window.ESCIE_DROP_PROJECTION.fetchCount(drop,"youtube").then(function(count){
     var label=window.ESCIE_DROP_PROJECTION.formatCount(count);
     if(label&&VIDEOS[cur]&&VIDEOS[cur].drop===drop){dropCount.textContent=label+" VIEWS ON YOUTUBE";dropCount.hidden=false;}
   });
   var src=url+(autoplay?"&autoplay=1":"");
   if(dropFrame.dataset.src!==src){dropFrame.dataset.src=src;dropFrame.src=src;}
   setPlaying(!!autoplay);
 }
 function toggle(){
   if(VIDEOS[cur].drop){showDrop(VIDEOS[cur].drop,true);return;}
   if(!VIDEOS[cur].src){title.textContent=VIDEOS[cur].title;setPlaying(false);return;}
   if(video.paused)video.play();else video.pause();
 }
 load(0,false);
 video.addEventListener("play",function(){setPlaying(true);});
 video.addEventListener("pause",function(){setPlaying(false);});
 video.addEventListener("timeupdate",paint);
 video.addEventListener("loadedmetadata",paint);
 video.addEventListener("ended",function(){setPlaying(false);paint();});
 seek.addEventListener("input",function(){
   if(video.duration)video.currentTime=parseFloat(seek.value)||0;
   paint();
 });
 el.addEventListener("click",function(e){
   var b=e.target.closest("[data-v]");if(!b)return;
   e.stopPropagation();
   if(b.dataset.v==="close"){setExpanded(false);stage.focus();}
   if(b.dataset.v==="play")toggle();
   if(b.dataset.v==="full"){
     /* Fullscreen is the video itself, no skull around it. */
     if(document.fullscreenElement)document.exitFullscreen();
     else if(VIDEOS[cur].drop&&dropFrame.requestFullscreen)dropFrame.requestFullscreen();
     else if(video.requestFullscreen)video.requestFullscreen();
     else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
   }
 });
 stage.addEventListener("keydown",function(e){
   if(e.target!==stage)return;
   if(e.key==="Enter"||e.key===" "){
     e.preventDefault();
     if(el.classList.contains("expanded"))toggle();else setExpanded(true);
   }
   if(e.key==="Escape")setExpanded(false);
 });
 /* Drag the collapsed skull anywhere; a tap (no drag) opens the jaw. */
 var drag=null,moved=false;
 stage.addEventListener("dragstart",function(e){e.preventDefault();});
 stage.addEventListener("pointerdown",function(e){
   if(el.classList.contains("expanded"))return;
   if(e.target.closest("[data-v]"))return;
   var r=el.getBoundingClientRect();
   drag={dx:e.clientX-r.left,dy:e.clientY-r.top,sx:e.clientX,sy:e.clientY};
   moved=false;
   try{stage.setPointerCapture(e.pointerId);}catch(err){}
 });
 stage.addEventListener("pointermove",function(e){
   if(!drag)return;
   if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6){moved=true;el.classList.add("dragging");}
   if(!moved)return;
   var c=clamp(e.clientX-drag.dx,e.clientY-drag.dy,60,84);
   pos=c;el.style.left=c.x+"px";el.style.top=c.y+"px";
   el.style.right="auto";el.style.bottom="auto";
 });
 function endDrag(){
   if(!drag)return;
   drag=null;el.classList.remove("dragging");
   if(moved){
     try{sessionStorage.setItem(KEY,JSON.stringify(pos));}catch(e){}
   }else if(el.classList.contains("closed")){
     setExpanded(true);
   }
   moved=false;
 }
 stage.addEventListener("pointerup",endDrag);
 stage.addEventListener("pointercancel",function(){drag=null;moved=false;el.classList.remove("dragging");});
 /* Gold smoke wisps behind the dark skull; pauses offscreen/hidden,
    still frame under reduced motion. */
 var cv=el.querySelector(".video-smoke"),ctx=cv.getContext("2d");
 var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var puffs=[],smokeOn=true;
 function sizeSmoke(){cv.width=Math.max(2,cv.clientWidth*1.5);cv.height=Math.max(2,cv.clientHeight*1.5);}
 sizeSmoke();window.addEventListener("resize",sizeSmoke);
 function spawn(){puffs.push({x:.2+Math.random()*.6,y:1.02,r:.05+Math.random()*.09,
   v:.00035+Math.random()*.0004,sw:Math.random()*6.28,a:0});}
 function smokeFrame(){
   if(smokeOn&&!document.hidden){
     ctx.clearRect(0,0,cv.width,cv.height);
     if(puffs.length<26&&Math.random()<.3)spawn();
     puffs=puffs.filter(function(p){return p.y>-.15;});
     puffs.forEach(function(p){
       p.y-=p.v;p.sw+=.008;p.a=Math.min(.16,p.a+.0015);
       var x=(p.x+Math.sin(p.sw)*.03)*cv.width,y=p.y*cv.height,r=p.r*cv.width*(1.6-p.y);
       var g=ctx.createRadialGradient(x,y,0,x,y,r);
       g.addColorStop(0,"rgba(240,190,80,"+p.a+")");
       g.addColorStop(1,"rgba(240,190,80,0)");
       ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill();
     });
   }
   if(!reduced)requestAnimationFrame(smokeFrame);
 }
 if("IntersectionObserver" in window){
   new IntersectionObserver(function(e){smokeOn=e[0].isIntersecting;},{threshold:.05}).observe(el);
 }
 if(reduced){
   for(var i=0;i<18;i++){spawn();puffs[i].y=Math.random();}
   smokeFrame();
 }else requestAnimationFrame(smokeFrame);
 buildApi={
  setQueue:function(queue){
   if(!Array.isArray(queue)||!queue.length)return;
   VIDEOS.length=0;
   queue.forEach(function(v){
     VIDEOS.push({title:String(v&&v.title||"Still in the lab"),
       src:String(v&&(v.src||v.url)||""),poster:String(v&&v.poster||"")});
   });
   if(VIDEOS.some(function(v){return !!v.src;}))el.classList.remove("is-lab");
   load(0,false);
  },
  load:function(v){
   if(!v)return;
   var drop=window.ESCIE_DROP_PROJECTION?window.ESCIE_DROP_PROJECTION.normalizeDrop(v):null;
   if(drop&&drop.youtube_id){
     var di=VIDEOS.findIndex(function(x){return x.drop&&x.drop.youtube_id===drop.youtube_id;});
     if(di<0){VIDEOS.push({title:drop.title,src:"",poster:drop.cover||"",drop:drop});di=VIDEOS.length-1;}
     el.classList.add("has-drop");el.classList.remove("is-lab");setExpanded(true);load(di,true);return;
   }
   var src=String(v.src||v.url||"");
   var i=VIDEOS.findIndex(function(x){return x.src&&x.src===src;});
   if(i<0){VIDEOS.push({title:String(v.title||"Still in the lab"),src:src,poster:String(v.poster||"")});i=VIDEOS.length-1;}
   if(src)el.classList.remove("is-lab");
   setExpanded(true);load(i,true);
  }
 };
 document.addEventListener("keydown",function(e){
   if(e.key==="Escape"&&el.classList.contains("expanded")){setExpanded(false);stage.focus();}
 });
 if(pendingQueue)buildApi.setQueue(pendingQueue);
 if(pendingLoad)buildApi.load(pendingLoad);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
