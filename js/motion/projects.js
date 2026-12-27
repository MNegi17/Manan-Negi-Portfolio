(function(M){
'use strict';
const {config:c,on}=M;
if(!M.ready)return;
const sticky=$('.sticky'),grid=$('.projects'),heading=$('#work .sect-head'),cards=all('.projects article');
let dest,range,w,h,left,top,width,height,radius,trigger,small,contactTop;
const brand=$('header'),copy=$('.hero-copy'),reel=$('#reel');

function measure(){
 small=getComputedStyle(grid).gridTemplateColumns.split(' ').length===1;
 dest=cards[small?0:1];
 const p=dest.querySelector('.poster');
 contactTop=$('#contact').offsetTop;w=sticky.clientWidth;h=sticky.clientHeight;
 range=home.offsetHeight-h;left=dest.getBoundingClientRect().left;
 // Card transforms are vertical only. Local offsets exclude the compensating scroll translation.
 top=grid.offsetTop+dest.offsetTop+p.offsetTop;
 width=p.offsetWidth;height=p.offsetHeight;radius=parseFloat(getComputedStyle(p).borderRadius);
}
function paint(t){
 const cut=clamp((t-.17)/.78),ease=cut*cut*(3-2*cut),exit=clamp(t/.24);
 const clip=[top,w-left-width,h-top-height,left].map(n=>n*ease+'px');
 view.style.clipPath='inset('+clip.join(' ')+' round '+radius*ease+'px)';
 view.style.opacity=1-clamp((t-.908)/.061);
 view.style.pointerEvents=t>.24?'none':'';
 swap.style.pointerEvents=t>.24?'none':'';
 stage.style.transform='translateX('+(-ease*(small?0:w*.17))+'px) scale('+(1+.085*ease)+')';

 copy.style.clipPath='inset(0 0 0 '+exit*101+'%)';
 copy.style.transform='translateX('+(-exit*74)+'px)';
 copy.style.opacity=1-exit;
 reel.style.opacity=1-exit;
 reel.style.translate=exit*92+'px 0';
 const enter=clamp((t-.57)/.27),shift=-range*(1-t);
 heading.style.transform='translateY('+(shift-(1-enter)*44)+'px)';
 heading.style.opacity=enter;
 grid.style.transform='translateY('+shift+'px)';
 cards.forEach((card,i)=>{
  const center=card===dest,p=clamp((t-(center ? .865 : .55+i*.035))/(center ? .09 : .33));
  card.style.opacity=p;
  card.style.transform='translateY('+(center?0:(1-p)*Math.min(h*.28,180))+'px)';
  card.querySelector('h3').style.translate='0 '+(1-p)*28+'px';
 });
 work.classList.toggle('transitioning',t>.38&&t<=.95);
 work.classList.toggle('settled',t>.95);
 brand.classList.toggle('ink',t>.36&&scrollY<contactTop-50);
}
function reset(){
 trigger?.kill();
 M.root.classList.toggle('scrub',!M.simple);
 if(M.simple){
  swap.style.pointerEvents='';
  [view,stage,$('.hero-copy'),$('#reel'),heading,grid,...cards,...all('.projects h3')].forEach(el=>el.removeAttribute('style'));
  work.classList.add('settled');
  return;
 }
 M.root.style.setProperty('--travel',100*(matchMedia('(max-width:800px)').matches?c.compact:c.travel)+'svh');
 measure();
 trigger=ScrollTrigger.create({trigger:home,start:'top top',end:()=>'+='+(home.offsetHeight-sticky.offsetHeight),
  onRefresh:s=>{measure();paint(s.progress)},onUpdate:s=>paint(s.progress)});
 paint(trigger.progress);
}
reset();on(reduced,'change',reset);
on(matchMedia('(max-width:800px)'),'change',reset);
const size=new ResizeObserver(()=>{if(!M.simple)M.refresh()});[grid,sticky,heading].forEach(e=>size.observe(e));M.cleanup(()=>size.disconnect());
on(work,'focusin',e=>{if(!work.classList.contains('settled')&&e.target!==work)window.scrollTo({top:work.offsetTop,behavior:'instant'})});
on(home,'focusin',()=>{if(scrollY>50)window.scrollTo({top:0,behavior:'instant'})});
ScrollTrigger.create({trigger:$('#contact'),start:'top 60px',end:'bottom top',onToggle:s=>$('header').classList.toggle('ink',!s.isActive&&scrollY>innerHeight*.35),onRefresh:s=>$('header').classList.toggle('ink',!s.isActive&&scrollY>innerHeight*.35)});
ScrollTrigger.create({trigger:$('.album'),start:'top 90px',end:'bottom top',onToggle:s=>brand.classList.toggle('on-album',s.isActive)});
ScrollTrigger.create({trigger:work,start:'top 50px',end:'bottom top',onEnter:()=>brand.classList.add('ink'),onLeaveBack:()=>{if(M.simple)brand.classList.remove('ink')}});
for(const card of cards){
 const poster=card.querySelector('.poster');
 on(card,'pointermove',e=>{
  if(M.quiet||!M.fine.matches||!work.classList.contains('settled'))return;
  const r=card.getBoundingClientRect();
  poster.style.setProperty('--rx',((e.clientY-r.top)/r.height-.5)*-9+'deg');
  poster.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*10+'deg');
 });
 on(card,'pointerleave',()=>{poster.style.removeProperty('--rx');poster.style.removeProperty('--ry')});
}
// The shared artwork stays in the dialog top layer for the entire flight.
const sheet=document.createElement('div');sheet.className='sheet';
sheet.append(...panel.children);panel.append(sheet);panel.classList.add('enhanced');
let opener,source,fly,animation,closing=false;
function artwork(){
 fly?.remove();
 fly=source.cloneNode(true);fly.classList.add('flight');fly.removeAttribute('data-demo');fly.removeAttribute('style');
 fly.setAttribute('aria-hidden','true');fly.inert=true;panel.append(fly);
}
function coords(el){
 const b=el.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height};
}
function clean(){
 fly?.remove();fly=null;if(source)source.style.visibility='';
 gsap.set(sheet,{clearProps:'transform,opacity,clipPath'});
}
M.showPanel=button=>{
 animation?.kill();clean();closing=false;
 const first=!panel.open;
 if(first){
  opener=button||document.activeElement;
  source=button?.closest('article')?.querySelector('.poster')||button?.querySelector('.lab-art');
  panel.showModal();
 }
 sheet.scrollTop=0;$('#panel .close').focus({preventScroll:true});
 if(M.simple)return;
 animation=gsap.timeline({onComplete:clean});
 if(first&&source){
  artwork();const from=coords(source),to=coords(sheet);
  source.style.visibility='hidden';
  animation.fromTo(fly,from,{...to,duration:.59,ease:'power3.inOut'})
   .to(fly,{clipPath:'inset(0% 0% 100% 0% round 24px)',duration:.38,ease:c.ease},.42)
   .fromTo(sheet,{clipPath:'inset(100% 0% 0% 0% round 24px)'},{clipPath:'inset(0% 0% 0% 0% round 24px)',duration:.38,ease:c.ease},.42);
 }else animation.fromTo(sheet,{y:24,opacity:.5},{y:0,opacity:1,duration:.3,ease:c.ease});
 animation.from('.content>*',{y:25,opacity:0,stagger:.048,duration:.36,ease:c.ease,clearProps:'opacity,transform'},first && source ? .55 : .04);
};
M.closePanel=()=>{
 if(closing||!panel.open)return;
 closing=true;animation?.kill();clean();
 if(!source||M.simple){panel.close();return}
 artwork();const to=coords(source);source.style.visibility='hidden';
 animation=gsap.timeline({onComplete:()=>panel.close()})
  .fromTo(fly,{...coords(sheet),clipPath:'inset(0% 0% 100% 0% round 24px)'},{clipPath:'inset(0% 0% 0% 0% round 24px)',duration:.19})
  .to(sheet,{opacity:0,duration:.16},0)
  .to(fly,{...to,duration:.45,ease:'power3.inOut'},.12);
};
on(panel,'cancel',e=>{e.preventDefault();M.closePanel()});
on(panel,'click',e=>{if(e.target===panel)M.closePanel()});
on(panel,'close',()=>{
 animation?.kill();clean();source=null;closing=false;
 if(opener?.isConnected&&!$('dialog[open]'))opener.focus({preventScroll:true});
 opener=null;
});
on(panel,'click',e=>{
 if(e.target.closest('#clean,.chips button,#expense button')&&!M.simple){
 const out=panel.querySelector('output');
 gsap.fromTo(out,{y:8,opacity:.55},{y:0,opacity:1,duration:.34,ease:c.ease,overwrite:true});
 }
});
on($('.skills'),'toggle',e=>{
 M.refresh();
 if(e.target.open&&!M.simple)gsap.from(e.target.querySelector('div'),{y:-10,opacity:0,duration:.36,ease:c.ease,clearProps:'transform,opacity'});
},{capture:true});
})(window.Motion);
