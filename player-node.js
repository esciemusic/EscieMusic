/* ESCIE skull player: realistic gold and blue skull, moving sky in the eye
   sockets (visual only), controls on the plinth beneath the jaw, track list
   slab drops beneath the plinth when expanded. Still-in-the-lab state until
   audio exists. Add audio URLs to TRACKS when recorded and play becomes real. */
(function(){
"use strict";
var TRACKS=[
 {title:"Still in the lab",src:""}
];
var ICON={
 prev:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7h3v18H7zM26 7L14 16l12 9z" fill="#e0aa3e"/></svg>',
 next:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M22 7h3v18h-3zM6 7l12 9L6 25z" fill="#e0aa3e"/></svg>',
 play:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 6l16 10-16 10z" fill="#e0aa3e"/></svg>',
 pause:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 6h5v20H9zM18 6h5v20h-5z" fill="#e0aa3e"/></svg>',
 expand:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 6h8v3H9v5H6zM26 6v8h-3V9h-5V6zM6 26v-8h3v5h5v3zM26 26h-8v-3h5v-5h3z" fill="#7fb0ff"/></svg>',
 collapse:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M14 6v5H9v3H6V6zM18 6h8v8h-3v-5h-5zM6 18h3v5h5v3H6zM23 18h3v8h-8v-3h5z" fill="#7fb0ff"/></svg>',
 close:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 6l8 8 8-8 2 2-8 8 8 8-2 2-8-8-8 8-2-2 8-8-8-8z" fill="#7fb0ff"/></svg>'
};
function build(){
 if(document.querySelector(".player-node"))return;
 var audio=new Audio(); var cur=0;
 var el=document.createElement("div"); el.className="player-node closed"; el.setAttribute("role","region"); el.setAttribute("aria-label","ESCIE player");
 var rows=TRACKS.map(function(t,i){return '<button type="button" class="player-track'+(i===0?" current":"")+'" data-track="'+i+'" aria-current="'+(i===0?"true":"false")+'"><span>0'+(i+1)+'</span>'+t.title+'</button>';}).join("");
 el.innerHTML=
  '<button type="button" class="player-reopen" aria-label="Open player" hidden>ESCIE</button>'+
  '<div class="player-skull-wrap">'+
   '<img class="player-skull" alt="Realistic gold and blue skull player, sky moving in the eye sockets" width="880" height="726">'+
   '<div class="player-eye left" aria-hidden="true"><div class="player-eye-layer smoke"></div><div class="player-eye-layer stars"></div><div class="player-eye-layer citylights"></div></div>'+
   '<div class="player-eye right" aria-hidden="true"><div class="player-eye-layer smoke"></div><div class="player-eye-layer stars"></div><div class="player-eye-layer moonglow"></div></div>'+
   '<div class="player-teeth" aria-hidden="true"><i></i></div>'+
  '</div>'+
  '<div class="player-plinth">'+
   '<button type="button" class="player-close" data-a="close" aria-label="Close player">'+ICON.close+'</button>'+
   '<button type="button" data-a="prev" aria-label="Previous track">'+ICON.prev+'</button>'+
   '<button type="button" data-a="play" class="player-play" aria-label="Play" aria-pressed="false">'+ICON.play+'</button>'+
   '<button type="button" data-a="next" aria-label="Next track">'+ICON.next+'</button>'+
   '<button type="button" class="player-toggle" data-a="toggle" aria-label="Expand player" aria-expanded="false" aria-controls="player-body">'+ICON.expand+'</button>'+
  '</div>'+
  '<div class="player-body" id="player-body">'+
   '<div class="player-marquee"><div>ESCIE · MONTRÉAL · STILL IN THE LAB ·&nbsp;</div></div>'+
   '<div class="player-slab" role="list" aria-label="Track list">'+rows+'</div>'+
   '<div class="player-bar"><i></i></div>'+
   '<div class="player-times"><span class="player-now">0:00</span><span class="player-state" aria-live="polite">STILL IN THE LAB</span></div>'+
  '</div>';
 document.body.appendChild(el);
 /* Lazy skull image: embedded WebP loads only when the player builds. */
 var img=el.querySelector(".player-skull");
 if(window.ESCIE_SKULL_PLAYER){img.src=window.ESCIE_SKULL_PLAYER;}
 else{var s=document.createElement("script");s.src="player-skull.js";s.onload=function(){if(window.ESCIE_SKULL_PLAYER)img.src=window.ESCIE_SKULL_PLAYER;};document.head.appendChild(s);}
 /* Eye sky pauses offscreen or when the tab is hidden. */
 if("IntersectionObserver" in window){
   new IntersectionObserver(function(e){el.classList.toggle("eyes-paused",!e[0].isIntersecting);},{threshold:.05}).observe(el);
 }
 document.addEventListener("visibilitychange",function(){el.classList.toggle("eyes-paused",document.hidden);});
 var state=el.querySelector(".player-state"),now=el.querySelector(".player-now"),playBtn=el.querySelector(".player-play"),toggle=el.querySelector(".player-toggle"),reopen=el.querySelector(".player-reopen");
 function fmt(s){if(!isFinite(s))return "0:00";var m=Math.floor(s/60),x=Math.floor(s%60);return m+":"+(x<10?"0":"")+x;}
 function setPlaying(on){
   playBtn.innerHTML=on?ICON.pause:ICON.play;
   playBtn.setAttribute("aria-label",on?"Pause":"Play");
   playBtn.setAttribute("aria-pressed",on?"true":"false");
 }
 function play(i){
   cur=(i+TRACKS.length)%TRACKS.length;
   el.querySelectorAll(".player-track").forEach(function(r,j){r.classList.toggle("current",j===cur);r.setAttribute("aria-current",j===cur?"true":"false");});
   if(!TRACKS[cur].src){state.textContent=TRACKS[cur].title.toUpperCase();setPlaying(false);return;}
   if(audio.dataset.i===String(cur)&&!audio.paused){audio.pause();setPlaying(false);return;}
   audio.dataset.i=String(cur);audio.src=TRACKS[cur].src;audio.play();setPlaying(true);state.textContent=TRACKS[cur].title.toUpperCase();
 }
 el.addEventListener("click",function(e){
   if(e.target.closest(".player-reopen")){el.classList.remove("hidden-player");reopen.hidden=true;return;}
   var row=e.target.closest("[data-track]");if(row){play(+row.dataset.track);return;}
   var b=e.target.closest("[data-a]");if(!b)return;
   if(b.dataset.a==="toggle"){
     var opening=el.classList.contains("closed");el.classList.toggle("closed");
     var closed=el.classList.contains("closed");
     toggle.innerHTML=closed?ICON.expand:ICON.collapse;
     toggle.setAttribute("aria-expanded",closed?"false":"true");
     toggle.setAttribute("aria-label",closed?"Expand player":"Collapse player");
     if(opening){el.style.left="auto";el.style.top="auto";el.style.right="16px";el.style.bottom="16px";}
     return;
   }
   if(b.dataset.a==="close"){audio.pause();setPlaying(false);el.classList.add("hidden-player");reopen.hidden=false;reopen.focus();return;}
   if(b.dataset.a==="play")play(cur);
   if(b.dataset.a==="next")play(cur+1);
   if(b.dataset.a==="prev")play(cur-1);
 });
 audio.addEventListener("timeupdate",function(){
   now.textContent=fmt(audio.currentTime);
   if(audio.duration){
     var pct=(audio.currentTime/audio.duration*100)+"%";
     el.querySelector(".player-bar i").style.width=pct;
     el.querySelector(".player-teeth i").style.width=pct;
   }
 });
 audio.addEventListener("ended",function(){play(cur+1);});
 /* Drag to move (touch + mouse), ignoring controls. */
 var drag=null;
 el.addEventListener("pointerdown",function(e){
   if(e.target.closest("select,button"))return;
   var r=el.getBoundingClientRect();
   drag={x:e.clientX-r.left,y:e.clientY-r.top};
   el.style.left=r.left+"px";el.style.top=r.top+"px";el.style.right="auto";el.style.bottom="auto";
   el.setPointerCapture(e.pointerId);
 });
 el.addEventListener("pointermove",function(e){
   if(!drag)return;
   var x=Math.min(Math.max(0,e.clientX-drag.x),window.innerWidth-el.offsetWidth);
   var y=Math.min(Math.max(0,e.clientY-drag.y),window.innerHeight-el.offsetHeight);
   el.style.left=x+"px";el.style.top=y+"px";
 });
 el.addEventListener("pointerup",function(){drag=null;});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
