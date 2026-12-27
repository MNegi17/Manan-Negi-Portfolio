(function(M){
'use strict';
const {on,config:c}=M,links=all('#menu nav a'),peek=$('.peek');
let timeline,after;
function finish(){
 menu.hidden=true;document.body.classList.remove('navigating');
 $('main').inert=false;$('header .signature').inert=false;$('.skip').inert=false;
 M.lock();menuButton.focus({preventScroll:true});after?.();after=null;
}
function toggleMenu(open){
 menuButton.classList.remove('round');
 menuButton.setAttribute('aria-expanded',String(open));
 menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');
 if(open){
  after=null;menu.hidden=false;document.body.classList.add('navigating');menu.scrollTop=0;
  $('main').inert=true;$('header .signature').inert=true;$('.skip').inert=true;
  menuButton.focus({preventScroll:true});M.lock();
  if(M.simple){timeline?.progress(1).pause();return}
  timeline.timeScale(1).play();
 }else if(M.simple||timeline.progress()===0){timeline?.pause(0,true);finish()}
 else timeline.timeScale(1.85).reverse();
}
M.closeMenu=fn=>{after=fn;toggleMenu(false)};
on(menuButton,'click',()=>toggleMenu(menuButton.getAttribute('aria-expanded')!=='true'));
on(menuButton,'pointerenter',e=>{if(e.pointerType==='mouse')menuButton.classList.add('round')});
on(menuButton,'pointerleave',()=>menuButton.classList.remove('round'));
on(menuButton,'focus',()=>{if(menuButton.matches(':focus-visible'))menuButton.classList.add('round')});
on(menuButton,'blur',()=>menuButton.classList.remove('round'));
on(window,'keydown',e=>{
 if(menu.hidden)return;
 if(e.key==='Escape')M.closeMenu();
 if(e.key==='Tab'){
  const last=links.at(-1);
  if(e.shiftKey&&document.activeElement===menuButton){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();menuButton.focus()}
 }
});
on(window,'pageshow',e=>{if(e.persisted&&!menu.hidden){menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Open menu');timeline?.pause(0,true);finish()}});
if(!M.ready)return;
timeline=gsap.timeline({paused:true,onReverseComplete:finish})
 .fromTo(menu,{clipPath:'circle(0% at 95% 5%)'},{clipPath:'circle(145% at 95% 5%)',duration:.74,ease:'power3.inOut'})
 .from(links,{y:36,rotation:3,opacity:0,stagger:.042,duration:.43,ease:c.ease,clearProps:'transform,opacity'},.24)
 .from('#menu aside>*',{y:12,opacity:0,stagger:.05,duration:.37},.56);
links.forEach((link,i)=>{
 link.setAttribute('aria-label',link.textContent);
 const chars=[...link.textContent].map(t=>{const el=document.createElement('span');el.textContent=t;el.setAttribute('aria-hidden','true');return el});
 link.replaceChildren(...chars);
 function enter(){
  if(M.simple||!M.fine.matches)return;
  gsap.fromTo(chars,{y:0},{yPercent:j=>j%2?6:-9,duration:.28,stagger:.022,ease:c.settle,overwrite:true});
  let item;
  if(i===1){item=$('.projects .p0').cloneNode(true);item.removeAttribute('data-demo');item.tabIndex=-1;item.inert=true}
  else{
   item=new Image();item.alt='';
   item.src=['assets/room.webp','','assets/solo.webp',window.journeyPhotos?.[0]?.src||'assets/room.webp','assets/game.png','assets/icon.svg'][i];
   if(i===2)item.style.objectPosition='58% center';
   if(i===4)item.style.objectPosition='left center';
  }
  peek.replaceChildren(item);
  gsap.fromTo(peek,{opacity:0,scale:.75,rotation:-16},{opacity:1,scale:1,rotation:0,duration:.48,ease:c.settle,overwrite:true});
 }
 function leave(){
  gsap.to(chars,{yPercent:0,duration:.28,ease:c.ease,overwrite:true});
  gsap.to(peek,{opacity:0,scale:.9,duration:.2,overwrite:true});
 }
 on(link,'pointerenter',enter);on(link,'pointerleave',leave);on(link,'focus',enter);on(link,'blur',leave);
});
on($('.finish'),'pointerenter',()=>{if(!M.quiet)gsap.fromTo('.finish .letter',{yPercent:0},{yPercent:-9,duration:.19,repeat:1,yoyo:true,stagger:.03,overwrite:'auto'})});
})(window.Motion);
