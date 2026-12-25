/* ESCIE movable player: collapsible, blue bandana background, gold trim,
   scrolling text, dropdown tracks. Honest SOON state until audio exists.
   Add audio URLs to TRACKS when recorded and play becomes real. */
(function(){
"use strict";
var TRACKS=[
 {title:"I Need A Flex",src:""},
 {title:"Sana Sana",src:""},
 {title:"Pumpy To The Chest",src:""}
];
function build(){
 if(document.querySelector(".player-node"))return;
 var audio=new Audio(); var cur=0;
 var el=document.createElement("div"); el.className="player-node closed"; el.setAttribute("role","region"); el.setAttribute("aria-label","B.A.M player");
 var opts=TRACKS.map(function(t,i){return '<option value="'+i+'">0'+(i+1)+' · '+t.title+(t.src?"":" — SOON")+'</option>';}).join("");
 el.innerHTML=
  '<div class="player-band"><b>B.A.M</b><span>ESCIE · MONTRÉAL</span><button class="player-toggle" aria-label="Expand player" aria-expanded="false" aria-controls="player-body">+</button></div>'+
  '<div class="player-body" id="player-body">'+
  '<div class="player-marquee"><div>BY ANY MEANS · I NEED A FLEX · SANA SANA · PUMPY TO THE CHEST · FIRST DROP LOADING ·&nbsp;</div></div>'+
  '<select class="player-select" aria-label="Choose track">'+opts+'</select>'+
  '<div class="player-bar"><i></i></div>'+
  '<div class="player-times"><span class="player-now">0:00</span><span class="player-state" aria-live="polite">SOON</span></div>'+
  '<div class="player-controls"><button data-a="prev" aria-label="Previous">⏮</button><button data-a="play" class="player-play" aria-label="Play or pause">▶</button><button data-a="next" aria-label="Next">⏭</button></div>'+
  '</div>';
 document.body.appendChild(el);
 var sel=el.querySelector(".player-select"),state=el.querySelector(".player-state"),now=el.querySelector(".player-now"),playBtn=el.querySelector(".player-play");
 function fmt(s){if(!isFinite(s))return "0:00";var m=Math.floor(s/60),x=Math.floor(s%60);return m+":"+(x<10?"0":"")+x;}
 function play(i){
   cur=(i+TRACKS.length)%TRACKS.length; sel.value=String(cur);
   if(!TRACKS[cur].src){state.textContent=TRACKS[cur].title.toUpperCase()+" — SOON";playBtn.textContent="▶";return;}
   if(audio.dataset.i===String(cur)&&!audio.paused){audio.pause();playBtn.textContent="▶";return;}
   audio.dataset.i=String(cur);audio.src=TRACKS[cur].src;audio.play();playBtn.textContent="⏸";state.textContent=TRACKS[cur].title.toUpperCase();
 }
 sel.addEventListener("change",function(){play(+sel.value);});
 el.addEventListener("click",function(e){
   if(e.target.closest(".player-toggle")){var opening=el.classList.contains("closed");el.classList.toggle("closed");e.target.textContent=el.classList.contains("closed")?"+":"—";e.target.setAttribute("aria-expanded",el.classList.contains("closed")?"false":"true");e.target.setAttribute("aria-label",el.classList.contains("closed")?"Expand player":"Collapse player");if(opening){el.style.left="auto";el.style.top="auto";el.style.right="16px";el.style.bottom="16px";}return;}
   var b=e.target.closest("[data-a]");if(!b)return;
   if(b.dataset.a==="play")play(cur);
   if(b.dataset.a==="next")play(cur+1);
   if(b.dataset.a==="prev")play(cur-1);
 });
 audio.addEventListener("timeupdate",function(){
   now.textContent=fmt(audio.currentTime);
   if(audio.duration)el.querySelector(".player-bar i").style.width=(audio.currentTime/audio.duration*100)+"%";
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
