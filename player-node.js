/* ESCIE player node: floating B.A.M panel. Honest SOON state until tracks exist.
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
 var audio=new Audio(); var cur=-1;
 var panel=document.createElement("div"); panel.className="player-panel"; panel.setAttribute("role","region"); panel.setAttribute("aria-label","B.A.M player");
 var html='<h4>B.A.M</h4><small>BY ANY MEANS · ESCIE</small>';
 TRACKS.forEach(function(t,i){html+='<button class="player-track" data-i="'+i+'"><span>'+(i+1)+' · '+t.title+'</span><span>'+(t.src?"PLAY":"SOON")+'</span></button>';});
 html+='<div class="player-bar"><i></i></div><div class="player-controls"><button data-a="prev" aria-label="Previous">⏮</button><button data-a="play" aria-label="Play or pause">▶</button><button data-a="next" aria-label="Next">⏭</button></div><div class="player-note">FIRST DROP LOADING</div>';
 panel.innerHTML=html;
 var node=document.createElement("button"); node.className="player-node"; node.setAttribute("aria-label","Open B.A.M player"); node.innerHTML="▶";
 node.addEventListener("click",function(){panel.classList.toggle("open");});
 function play(i){
   if(!TRACKS[i]||!TRACKS[i].src){panel.querySelector(".player-note").textContent="FIRST DROP LOADING — "+TRACKS[i].title.toUpperCase()+" SOON";return;}
   if(cur===i&&!audio.paused){audio.pause();}else{cur=i;audio.src=TRACKS[i].src;audio.play();}
 }
 panel.addEventListener("click",function(e){
   var t=e.target.closest(".player-track"); if(t){play(+t.dataset.i);return;}
   var b=e.target.closest("[data-a]"); if(!b)return;
   if(b.dataset.a==="play")play(cur<0?0:cur);
   if(b.dataset.a==="next")play((cur+1)%TRACKS.length);
   if(b.dataset.a==="prev")play((cur-1+TRACKS.length)%TRACKS.length);
 });
 audio.addEventListener("timeupdate",function(){
   if(audio.duration)panel.querySelector(".player-bar i").style.width=(audio.currentTime/audio.duration*100)+"%";
 });
 document.body.appendChild(panel); document.body.appendChild(node);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
