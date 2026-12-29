/* ESCIE parent skull (cuhz 2026-12-29): one speak-no-evil skull
   containing the other two — video see-no-evil, audio hear-no-evil,
   same dark navy/gold skull, AUDIO / VIDEO labels kept. Resting,
   only the parent shows, ghost-faded while scrolling or idle and
   solid on touch. Tap it and the two children come out beside it;
   tap a child and it expands as before; minimize/close returns to
   the open pair; tap the parent again, tap outside, press Escape,
   or leave it alone and they go back inside. Drag the parent to
   move the whole family. */
(function(){
"use strict";
function build(){
 if(document.querySelector(".parent-skull"))return;
 var audio=document.querySelector(".player-node");
 var video=document.querySelector(".video-node");
 if(!audio||!video)return;
 var el=document.createElement("button");
 el.type="button";
 el.className="parent-skull";
 el.setAttribute("aria-label","Open audio and video players");
 el.setAttribute("aria-expanded","false");
 el.innerHTML='<img class="parent-skull-art" alt="" aria-hidden="true" draggable="false" width="520" height="567">'+
  '<span class="parent-skull-dots" aria-hidden="true"><i></i><i></i></span>';
 document.body.appendChild(el);
 var img=el.querySelector(".parent-skull-art");
 if(window.ESCIE_SKULL_PARENT){img.src=window.ESCIE_SKULL_PARENT;}
 else{var s=document.createElement("script");s.src="parent-skull-art.js?v=skull2";
  s.onload=function(){if(window.ESCIE_SKULL_PARENT)img.src=window.ESCIE_SKULL_PARENT;};
  document.head.appendChild(s);}
 /* Family position: bottom-right by default, session-remembered.
    CSS places the children from these two variables. */
 var KEY="escie-parent-skull-pos-v2",pos=null;
 try{pos=JSON.parse(sessionStorage.getItem(KEY)||"null");}catch(e){}
 function clamp(x,y){return{
  x:Math.min(Math.max(58,x),Math.max(58,window.innerWidth-52)),
  y:Math.min(Math.max(72,y),Math.max(72,window.innerHeight-76))};}
 if(!pos||typeof pos.x!=="number"||typeof pos.y!=="number")
  pos={x:window.innerWidth-52,y:window.innerHeight-76};
 function place(){var c=clamp(pos.x,pos.y);pos=c;
  document.documentElement.style.setProperty("--skull-parent-x",c.x+"px");
  document.documentElement.style.setProperty("--skull-parent-y",c.y+"px");}
 place();
 window.addEventListener("resize",place);
 var open=false,closeTimer=null;
 function expanded(){return !audio.classList.contains("closed")||video.classList.contains("expanded");}
 function syncInert(){
  [audio,video].forEach(function(n){
   var hide=!open&&n.classList.contains("closed");
   if("inert" in n)n.inert=hide;
   if(hide)n.setAttribute("aria-hidden","true");else n.removeAttribute("aria-hidden");
  });
 }
 function armAutoClose(){
  clearTimeout(closeTimer);
  if(open)closeTimer=setTimeout(function(){if(!expanded())setOpen(false);},6000);
 }
 function setOpen(on){
  open=on;
  document.body.classList.toggle("parent-skull-open",on);
  el.setAttribute("aria-expanded",on?"true":"false");
  el.setAttribute("aria-label",on?"Hide audio and video players":"Open audio and video players");
  syncInert();armAutoClose();
 }
 setOpen(false);
 /* Child expands: family folds away. Child collapses back: the
    pair comes back out so nothing vanishes mid-use. */
 var wasExpanded=false;
 function onChildChange(){
  var now=expanded();
  el.classList.toggle("playing",audio.classList.contains("playing")||video.classList.contains("playing"));
  if(now&&!wasExpanded){setOpen(false);}
  else if(!now&&wasExpanded){setOpen(true);}
  wasExpanded=now;syncInert();
 }
 if("MutationObserver" in window){
  var mo=new MutationObserver(onChildChange);
  mo.observe(audio,{attributes:true,attributeFilter:["class"]});
  mo.observe(video,{attributes:true,attributeFilter:["class"]});
 }
 onChildChange();
 /* Tap toggles; drag moves the family. */
 var drag=null,moved=false;
 el.addEventListener("dragstart",function(e){e.preventDefault();});
 el.addEventListener("pointerdown",function(e){
  el.classList.add("touched");
  var r=el.getBoundingClientRect();
  drag={dx:e.clientX-r.left,dy:e.clientY-r.top,sx:e.clientX,sy:e.clientY};
  moved=false;
  try{el.setPointerCapture(e.pointerId);}catch(err){}
 });
 el.addEventListener("pointermove",function(e){
  if(!drag)return;
  if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)moved=true;
  if(!moved)return;
  pos=clamp(e.clientX-drag.dx,e.clientY-drag.dy);place();
 });
 function endDrag(){
  if(!drag)return;drag=null;
  setTimeout(function(){el.classList.remove("touched");},600);
  if(moved){try{sessionStorage.setItem(KEY,JSON.stringify(pos));}catch(e){}}
 }
 el.addEventListener("pointerup",endDrag);
 el.addEventListener("pointercancel",function(){drag=null;moved=false;el.classList.remove("touched");});
 el.addEventListener("click",function(){
  if(moved){moved=false;return;}
  setOpen(!open);
 });
 document.addEventListener("pointerdown",function(e){
  if(!open||expanded())return;
  if(e.target.closest(".parent-skull,.player-node,.video-node")){armAutoClose();return;}
  setOpen(false);
 },true);
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&open&&!expanded()){setOpen(false);el.focus();}
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
