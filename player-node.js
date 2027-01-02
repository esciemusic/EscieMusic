/* ESCIE frameless ghost skull audio player (cuhz 2026-12-28): original
   dark navy and gold skull, AUDIO label, icon bottom-right, movable,
   tap to expand; expanded is a larger skull only — no frame, plinth,
   slab or panel — floating gold controls at the jaw, floating track
   text, teeth progress. Eye sockets are visual only (moving sky).
   Video keeps the same original colours bottom-left (video-node.js);
   the AUDIO / VIDEO labels tell them apart.
   Still-in-the-lab state until an approved drop exists. LISTEN is the
   Audiomack embed, revealed by this skull only from the approved
   projection (drop-projection.js): title/cover/date/Audiomack ID/
   YouTube ID/Spotify link/approval, nothing else. Counts come from
   Audiomack or stay hidden — never invented. */
(function(){
"use strict";
var DROPS=(window.ESCIE_DROP_PROJECTION?window.ESCIE_DROP_PROJECTION.currentDrops():[])
 .filter(function(d){return !!d.audiomack_id;});
var TRACKS=DROPS.length?DROPS.map(function(d){return {title:d.title,src:"",drop:d};})
 :[{title:"Still in the lab",src:""}];
function escDrop(v){return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
var ICON={
 prev:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7h3v18H7zM26 7L14 16l12 9z" fill="#e0aa3e"/></svg>',
 next:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M22 7h3v18h-3zM6 7l12 9L6 25z" fill="#e0aa3e"/></svg>',
 play:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 6l16 10-16 10z" fill="#e0aa3e"/></svg>',
 pause:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 6h5v20H9zM18 6h5v20h-5z" fill="#e0aa3e"/></svg>',
 collapse:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M14 6v5H9v3H6V6zM18 6h8v8h-3v-5h-5zM6 18h3v5h5v3H6zM23 18h3v8h-8v-3h5z" fill="#e0aa3e"/></svg>',
 close:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 6l8 8 8-8 2 2-8 8 8 8-2 2-8-8-8 8-2-2 8-8-8-8z" fill="#e0aa3e"/></svg>'
};
/* One player: the skull player provides the player API app.js uses
   (load / setQueue / attach). The legacy dock no longer loads. */
var pendingQueue=null,pendingLoad=null,pendingPlay=false,pendingPause=false,buildApi=null;
window.ESCIE_UI_PLAYER={
 load:function(track){if(buildApi)return buildApi.load(track);pendingLoad=track;return true;},
 setQueue:function(queue){if(buildApi)buildApi.setQueue(queue);else pendingQueue=queue;},
 /* app.js calls player.play() right after load(); load already starts
    playback, so play() resumes and must never toggle-pause it. */
 play:function(){if(buildApi)return buildApi.play();pendingPlay=true;pendingPause=false;return true;},
 pause:function(){if(buildApi)return buildApi.pause();pendingPause=true;pendingPlay=false;return true;},
 attach:function(){/* skull player owns its audio element */}
};
function build(){
 if(document.querySelector(".player-node"))return;
 var audio=new Audio(); var cur=0;
 var el=document.createElement("div"); el.className="player-node closed"; el.setAttribute("role","region"); el.setAttribute("aria-label","ESCIE player");
 var rows=TRACKS.map(function(t,i){return '<button type="button" class="player-track'+(i===0?" current":"")+'" data-track="'+i+'" aria-current="'+(i===0?"true":"false")+'"><span>0'+(i+1)+'</span>'+escDrop(t.title)+'</button>';}).join("");
 el.innerHTML=
  '<button type="button" class="player-skull-btn" aria-label="Expand player — drag to move" aria-expanded="false" aria-controls="player-body">'+
   '<span class="player-wisp" aria-hidden="true"></span>'+'<span class="player-label" aria-hidden="true">AUDIO</span>'+
   '<span class="player-skull-art">'+
    '<img class="player-skull" alt="" aria-hidden="true" draggable="false" width="520" height="567">'+
    '<span class="player-eye left" aria-hidden="true"><span class="player-eye-layer smoke"></span><span class="player-eye-layer stars"></span><span class="player-eye-layer citylights"></span></span>'+
    '<span class="player-eye right" aria-hidden="true"><span class="player-eye-layer smoke"></span><span class="player-eye-layer stars"></span><span class="player-eye-layer moonglow"></span></span>'+
   '</span>'+
  '</button>'+
  '<button type="button" class="player-close-x" data-a="close" aria-label="Close player">'+ICON.close+'</button>'+
  '<div class="player-body" id="player-body" aria-hidden="true">'+
   '<div class="player-teeth" aria-hidden="true"><i></i></div>'+
   '<div class="player-controls">'+
    '<button type="button" data-a="prev" aria-label="Previous track">'+ICON.prev+'</button>'+
    '<button type="button" data-a="play" class="player-play" aria-label="Play" aria-pressed="false">'+ICON.play+'</button>'+
    '<button type="button" data-a="next" aria-label="Next track">'+ICON.next+'</button>'+
    '<button type="button" class="player-toggle" data-a="minimize" aria-label="Minimize player">'+ICON.collapse+'</button>'+
   '</div>'+
   '<div class="player-tracks" role="list" aria-label="Track list">'+rows+'</div>'+
   '<div class="drop-panel" hidden>'+
    '<p class="drop-kicker">LISTEN</p>'+
    '<img class="drop-cover" alt="" hidden>'+
    '<p class="drop-meta"><b class="drop-title"></b> <span class="drop-date"></span></p>'+
    '<iframe class="drop-embed drop-embed-audio" title="LISTEN on Audiomack" loading="lazy" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>'+
    '<p class="drop-links"><span class="drop-count" hidden></span>'+
    '<a class="drop-spotify" target="_blank" rel="noopener noreferrer" hidden>SPOTIFY</a></p>'+
   '</div>'+
   '<div class="player-times"><span class="player-now">0:00</span><span class="player-state" aria-live="polite">STILL IN THE LAB</span></div>'+
   '<p class="skull-lab-msg">Still in the lab</p>'+
   '<a class="skull-notify" href="mailto:escie.mgmt@gmail.com?subject=ESCIE%20notify%20me">NOTIFY ME</a>'+
   '<a class="skull-door-out" href="https://www.instagram.com/officialescie" target="_blank" rel="noopener noreferrer">FOLLOW @officialescie</a>'+
  '</div>';
 if(DROPS.length)el.classList.add("has-drop"); else el.classList.add("is-lab");
 if(!DROPS.length){el.querySelectorAll("[data-a='play'],[data-a='prev'],[data-a='next'],[data-track]").forEach(function(b){b.disabled=true;b.setAttribute("aria-disabled","true");});}
 document.body.appendChild(el);
 /* Lazy skull image: embedded WebP loads only when the player builds. */
 var img=el.querySelector(".player-skull");
 if(window.ESCIE_SKULL_PLAYER){img.src=window.ESCIE_SKULL_PLAYER;}
 else{var s=document.createElement("script");s.src="player-skull.js?v=nohands1";s.onload=function(){if(window.ESCIE_SKULL_PLAYER)img.src=window.ESCIE_SKULL_PLAYER;};document.head.appendChild(s);}
 /* Eye sky pauses offscreen or when the tab is hidden. */
 if("IntersectionObserver" in window){
   new IntersectionObserver(function(e){el.classList.toggle("eyes-paused",!e[0].isIntersecting);},{threshold:.05}).observe(el);
 }
 document.addEventListener("visibilitychange",function(){el.classList.toggle("eyes-paused",document.hidden);});
 var state=el.querySelector(".player-state"),now=el.querySelector(".player-now"),playBtn=el.querySelector(".player-play"),skullBtn=el.querySelector(".player-skull-btn");
 /* Position: session-remembered dragged spot, clamped on screen. */
 var SKULL=56,SKULL_H=61,KEY="escie-audio-skull-pos",pos=null;
 try{pos=JSON.parse(sessionStorage.getItem(KEY)||"null");}catch(e){}
 if(!pos||typeof pos.x!=="number"||typeof pos.y!=="number")pos={x:window.innerWidth-SKULL-12,y:window.innerHeight-SKULL_H-46};
 function clamp(x,y,w,h){var reserve=h>200?76:30;return{
   x:Math.min(Math.max(4,x),Math.max(4,window.innerWidth-w-4)),
   y:Math.min(Math.max(4,y),Math.max(4,window.innerHeight-h-reserve))};}
 function place(){var c=clamp(pos.x,pos.y,SKULL,SKULL_H+18);pos=c;el.style.left=c.x+"px";el.style.top=c.y+"px";el.style.right="auto";el.style.bottom="auto";}
 function setExpanded(open){
   el.classList.toggle("closed",!open);
   skullBtn.setAttribute("aria-expanded",open?"true":"false");
   skullBtn.setAttribute("aria-label",open?"Player expanded — drag to move":"Expand player — drag to move");
   var body=el.querySelector(".player-body");body.setAttribute("aria-hidden",open?"false":"true");if("inert" in body)body.inert=!open;
   if(open){
     var w=Math.min(el.classList.contains("has-drop")?340:240,window.innerWidth-24);
     el.style.width=w+"px";
     var c=clamp(pos.x,pos.y,w,el.classList.contains("has-drop")?Math.min(800,window.innerHeight-16):380);
     el.style.left=c.x+"px";el.style.top=c.y+"px";
   }else{el.style.width="";place();}
 }
 place();
 window.addEventListener("resize",function(){if(el.classList.contains("closed"))place();});
 function fmt(s){if(!isFinite(s))return "0:00";var m=Math.floor(s/60),x=Math.floor(s%60);return m+":"+(x<10?"0":"")+x;}
 function setPlaying(on){
   playBtn.innerHTML=on?ICON.pause:ICON.play;
   playBtn.setAttribute("aria-label",on?"Pause":"Play");
   playBtn.setAttribute("aria-pressed",on?"true":"false");
   el.classList.toggle("playing",on);
 }
 var dropPanel=el.querySelector(".drop-panel"),dropFrame=el.querySelector(".drop-embed-audio"),
     dropCount=el.querySelector(".drop-count");
 function showDrop(drop){
   var url=window.ESCIE_DROP_PROJECTION?window.ESCIE_DROP_PROJECTION.audiomackEmbedUrl(drop):"";
   if(!url){state.textContent="STILL IN THE LAB";setPlaying(false);return;}
   audio.pause();setPlaying(false);
   dropPanel.hidden=false;
   el.querySelector(".drop-title").textContent=drop.title;
   el.querySelector(".drop-date").textContent=drop.date;
   var cover=el.querySelector(".drop-cover");
   if(drop.cover){cover.src=drop.cover;cover.alt=drop.title+" cover";cover.hidden=false;}else{cover.removeAttribute("src");cover.hidden=true;}
   var spotify=el.querySelector(".drop-spotify");
   if(drop.spotify_url){spotify.href=drop.spotify_url;spotify.hidden=false;}else{spotify.removeAttribute("href");spotify.hidden=true;}
   /* Platform count only; hidden until Audiomack itself returns one. */
   dropCount.hidden=true;dropCount.textContent="";
   if(window.ESCIE_DROP_PROJECTION)window.ESCIE_DROP_PROJECTION.fetchCount(drop,"audiomack").then(function(count){
     var label=window.ESCIE_DROP_PROJECTION.formatCount(count);
     if(label&&TRACKS[cur]&&TRACKS[cur].drop===drop){dropCount.textContent=label+" PLAYS ON AUDIOMACK";dropCount.hidden=false;}
   });
   if(dropFrame.dataset.src!==url){dropFrame.dataset.src=url;dropFrame.src=url;}
   state.textContent="LISTEN — "+drop.title.toUpperCase();
 }
 function play(i){
   cur=(i+TRACKS.length)%TRACKS.length;
   el.querySelectorAll(".player-track").forEach(function(r,j){r.classList.toggle("current",j===cur);r.setAttribute("aria-current",j===cur?"true":"false");});
   if(TRACKS[cur].drop){showDrop(TRACKS[cur].drop);return;}
   if(!TRACKS[cur].src){state.textContent=TRACKS[cur].title.toUpperCase();setPlaying(false);return;}
   if(audio.dataset.i===String(cur)&&!audio.paused){audio.pause();setPlaying(false);return;}
   audio.dataset.i=String(cur);audio.src=TRACKS[cur].src;var attempt=audio.play();if(attempt&&attempt.catch)attempt.catch(function(){setPlaying(false);});setPlaying(true);state.textContent=TRACKS[cur].title.toUpperCase();
 }
 el.addEventListener("click",function(e){
   var row=e.target.closest("[data-track]");if(row){play(+row.dataset.track);return;}
   var b=e.target.closest("[data-a]");if(!b)return;
   if(b.dataset.a==="minimize"||b.dataset.a==="close"){setExpanded(false);skullBtn.focus();return;}
   if(b.dataset.a==="play")play(cur);
   if(b.dataset.a==="next")play(cur+1);
   if(b.dataset.a==="prev")play(cur-1);
 });
 audio.addEventListener("timeupdate",function(){
   now.textContent=fmt(audio.currentTime);
   if(audio.duration){
     el.querySelector(".player-teeth i").style.width=(audio.currentTime/audio.duration*100)+"%";
   }
 });
 audio.addEventListener("ended",function(){play(cur+1);});
 /* Drag the skull anywhere; a tap (no drag) expands when collapsed. */
 var drag=null,moved=false;
 skullBtn.addEventListener("dragstart",function(e){e.preventDefault();});
 skullBtn.addEventListener("pointerdown",function(e){
   if(!el.classList.contains("closed"))return;
   e.preventDefault();
   el.classList.add("touched");el.classList.add("dragging");
   var r=el.getBoundingClientRect();
   drag={dx:e.clientX-r.left,dy:e.clientY-r.top,sx:e.clientX,sy:e.clientY};moved=false;
   try{skullBtn.setPointerCapture(e.pointerId);}catch(err){}
 });
 skullBtn.addEventListener("pointermove",function(e){
   if(!drag)return;
   if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6){moved=true;el.classList.add("dragging");}
   if(!moved)return;
   var c=clamp(e.clientX-drag.dx,e.clientY-drag.dy,el.offsetWidth,el.offsetHeight);
   el.style.left=c.x+"px";el.style.top=c.y+"px";
   if(el.classList.contains("closed"))pos={x:c.x,y:c.y};
 });
 function endDrag(){
   el.classList.remove("dragging");
   setTimeout(function(){el.classList.remove("touched");},600);
   if(moved&&el.classList.contains("closed")){
     try{sessionStorage.setItem(KEY,JSON.stringify(pos));}catch(e){}
   }
   drag=null;
 }
 skullBtn.addEventListener("pointerup",endDrag);
 skullBtn.addEventListener("pointercancel",endDrag);
 skullBtn.addEventListener("click",function(){
   if(moved){moved=false;return;}
   if(el.classList.contains("closed"))setExpanded(true);
 });
 buildApi={
  setQueue:function(queue){
   if(!Array.isArray(queue)||!queue.length)return;
   TRACKS.length=0;
   queue.forEach(function(t){TRACKS.push({title:String(t&&t.title||"Still in the lab"),src:String(t&&(t.src||t.url)||"")});});
   var list=el.querySelector(".player-tracks");
   list.innerHTML=TRACKS.map(function(t,i){return '<button type="button" class="player-track'+(i===0?" current":"")+'" data-track="'+i+'" aria-current="'+(i===0?"true":"false")+'"><span>0'+(i+1)+'</span>'+t.title.replace(/</g,"&lt;")+'</button>';}).join("");
   if(TRACKS.some(function(t){return !!t.src;}))el.classList.remove("is-lab");
   cur=0;
  },
  load:function(track){
   if(!track)return false;
   var drop=window.ESCIE_DROP_PROJECTION?window.ESCIE_DROP_PROJECTION.normalizeDrop(track):null;
   if(drop&&drop.audiomack_id){
     var di=TRACKS.findIndex(function(t){return t.drop&&t.drop.audiomack_id===drop.audiomack_id;});
     if(di<0){TRACKS.push({title:drop.title,src:"",drop:drop});di=TRACKS.length-1;}
     el.classList.add("has-drop");el.classList.remove("is-lab");setExpanded(true);play(di);return true;
   }
   var src=String(track.src||track.url||"");
   var i=TRACKS.findIndex(function(t){return t.src&&t.src===src;});
   if(i<0){TRACKS.push({title:String(track.title||"Still in the lab"),src:src});i=TRACKS.length-1;}
   if(src)el.classList.remove("is-lab");
   setExpanded(true);play(i);
   return !!src;
  },
  play:function(){
   if(TRACKS[cur]&&TRACKS[cur].drop){showDrop(TRACKS[cur].drop);return true;}
   if(!TRACKS[cur]||!TRACKS[cur].src){state.textContent=TRACKS[cur]?TRACKS[cur].title.toUpperCase():"STILL IN THE LAB";setPlaying(false);return false;}
   if(audio.dataset.i!==String(cur)||!audio.src){play(cur);return true;}
   if(audio.paused){var attempt=audio.play();if(attempt&&attempt.catch)attempt.catch(function(){setPlaying(false);});setPlaying(true);}
   return true;
  },
  pause:function(){audio.pause();setPlaying(false);return true;}
 };
 document.addEventListener("keydown",function(e){
   if(e.key==="Escape"&&!el.classList.contains("closed")){setExpanded(false);skullBtn.focus();}
 });
 if(pendingQueue)buildApi.setQueue(pendingQueue);
 if(pendingLoad)buildApi.load(pendingLoad);
 if(pendingPlay)buildApi.play();
 if(pendingPause)buildApi.pause();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
