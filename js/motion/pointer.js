(function(M){
'use strict';
if(!M.ready)return;
const dot=document.createElement('div');dot.id='pointer';dot.setAttribute('aria-hidden','true');dot.innerHTML='<div><b></b><i></i></div>';document.body.append(dot);
let x=0,y=0,tx=0,ty=0,shown=false,mode,magnet,box;
const hide=()=>{shown=false;dot.hidden=true;reset()};
function reset(){if(magnet){
 const items=[magnet,...magnet.querySelectorAll('.letters,.icon')];
 gsap.to(items,{x:0,y:0,duration:.5,ease:'back.out(1.6)',overwrite:'auto'});magnet=null;
}}
M.on(document,'pointermove',e=>{
 if(M.quiet||e.pointerType!=='mouse'||!M.fine.matches||e.target.closest('input,textarea,select,dialog,p,summary,form,#reel'))return hide();
 tx=e.clientX;ty=e.clientY;if(!shown){x=tx;y=ty;dot.hidden=false;shown=true}
 const action=e.target.closest('.projects article,.experiments>*,#photos:not(.empty)');
 const next=action?.id==='photos'?'Drag':action?'View':'';
 if(next!==mode){dot.classList.toggle('big',!!next);dot.querySelector('b').textContent=next;dot.querySelector('i').textContent=next==='Drag'?'↔':'↗';mode=next}
 const button=e.target.closest('#menuButton,.pill,#copy');
 if(magnet!==button){reset();magnet=button;if(button)box=button.getBoundingClientRect()}
 if(magnet){
  const dx=(tx-box.x-box.width/2),dy=(ty-box.y-box.height/2);
  gsap.to(magnet,{x:dx*.13,y:dy*.15,duration:.32,overwrite:'auto'});
  const icon=magnet.querySelector('.letters,.icon');if(icon)gsap.to(magnet.querySelectorAll('.letters,.icon'),{x:dx*.09,y:dy*.12,duration:.23,overwrite:'auto'});
 }
},{passive:true});
M.on(document,'pointerdown',()=>{if(shown)dot.classList.add('down')});
M.on(document,'pointerup',()=>{dot.classList.remove('down');if(shown&&!M.quiet){
 const ripple=document.createElement('i');ripple.className='ripple';document.body.append(ripple);
 gsap.fromTo(ripple,{x:tx,y:ty,scale:.3},{scale:2,opacity:0,duration:.42,onComplete:()=>ripple.remove()});
}});
M.on(document,'pointerleave',hide);M.on(window,'scroll',()=>{if(shown)hide()},{passive:true});M.on(window,'blur',hide);hide();
M.tick(dt=>{
 if(!shown)return;
 if(M.quiet||!M.fine.matches)return hide();
 const k=1-Math.exp(-dt*32);x+=(tx-x)*k;y+=(ty-y)*k;
 dot.style.transform='translate3d('+x+'px,'+y+'px,0)';
});
const lab=$('.lab-art');
for(let i=0;i<9;i++){
 const bit=document.createElement('i');bit.className='bit';bit.textContent=['0','1','+'][i%3];
 bit.style.cssText='left:'+(6+i*10)+'%;top:'+(i%2?12:79)+'%;animation-delay:'+(-i*.22)+'s';lab.append(bit)
}
M.on(lab,'pointermove',e=>{
 if(M.quiet||!M.fine.matches)return;
 const b=lab.getBoundingClientRect();
 gsap.to('.bit',{x:i=>(i+1)*(e.clientX-b.left-b.width/2)*.012,y:i=>(i%3+1)*(e.clientY-b.top-b.height/2)*.05,overwrite:'auto',duration:.35});
});
M.on(lab,'pointerleave',()=>gsap.to('.bit',{x:0,y:0,duration:.35,overwrite:true}));
})(window.Motion);
