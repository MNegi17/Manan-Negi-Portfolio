'use strict';
window.Motion=(()=>{
 const root=document.documentElement,controller=new AbortController(),tasks=new Set(),cleanups=[];
 const config={ease:'power3.out',settle:'back.out(1.38)',stagger:.032,enter:.56,exit:.34,
  lerp:.135,travel:1.08,compact:.85,photoSpeed:39,fullBleed:false,ribbonSeconds:[29,36]};
 const on=(node,event,fn,options={})=>node.addEventListener(event,fn,{...options,signal:controller.signal});
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('live',e.isIntersecting)));
 function watch(el){observer.observe(el);return el}
 const ready=!!(window.gsap&&window.ScrollTrigger);
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const api={config,on,watch,ready,fine,root,tick:fn=>tasks.add(fn),cleanup:fn=>cleanups.push(fn),
  get simple(){return !ready||reduced.matches},locked:false,velocity:0,
  get quiet(){return this.simple||this.locked||document.hidden}};
 if(ready){
  gsap.registerPlugin(ScrollTrigger);
  if(window.SplitText)gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ignoreMobileResize:true});
  gsap.ticker.lagSmoothing(500,33);
  gsap.ticker.add(clock);
 }
 let lenis,last=scrollY,refresh;
 function clock(time,delta){
  if(document.hidden)return;
  lenis?.raf(time*1000);
  const dt=Math.min(delta||16,64)*.001;
  api.velocity+=((scrollY-last)/dt-api.velocity)*(1-Math.exp(-dt*8));last=scrollY;
  for(const fn of tasks)fn(dt,time);
 }
 function scrollMode(){
  lenis?.destroy();lenis=null;
  if(!api.simple&&fine.matches&&window.Lenis){
   lenis=new Lenis({lerp:config.lerp,autoRaf:false,syncTouch:false,stopInertiaOnNavigate:true});
   lenis.on('scroll',ScrollTrigger.update);
  }
  api.lock();api.refresh();
 }
 api.refresh=()=>{clearTimeout(refresh);refresh=setTimeout(()=>{lenis?.resize();window.ScrollTrigger?.refresh()},85)};
 api.lock=()=>{
  const locked=!!$('dialog[open],.navigating');
  api.locked=locked;root.classList.toggle('locked',locked);
  if(locked)lenis?.stop();else lenis?.start();
 };
 const modalObserver=new MutationObserver(api.lock);
 all('dialog').forEach(d=>modalObserver.observe(d,{attributes:true,attributeFilter:['open']}));
 api.go=el=>{
  if(!el)return;
  el.setAttribute('tabindex','-1');el.focus({preventScroll:true});
  if(lenis)lenis.scrollTo(el,{duration:1.05,easing:t=>1-(1-t)**4});
  else el.scrollIntoView({behavior:api.simple?'instant':'smooth'});
 };
 on(document,'click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const el=document.getElementById(a.hash.slice(1));if(!el)return;
  e.preventDefault();
  const navigate=()=>{if(location.hash!==a.hash)history.pushState(null,'',a.hash);api.go(el)};
  if(api.closeMenu&&a.closest('#menu'))api.closeMenu(navigate);else navigate();
 });
 function state(){
  root.classList.toggle('still',api.simple);
  if(api.simple)api.stop?.();
 }
 on(reduced,'change',()=>{state();scrollMode()});on(fine,'change',scrollMode);
 on(document,'visibilitychange',()=>root.classList.toggle('tab-hidden',document.hidden));
 on(window,'pageshow',e=>{if(e.persisted){api.lock();api.refresh()}});
 on(window,'pagehide',e=>{
  if(e.persisted)return;
  controller.abort();observer.disconnect();modalObserver.disconnect();clearTimeout(refresh);
  cleanups.forEach(f=>f());lenis?.destroy();tasks.clear();
  if(ready){gsap.ticker.remove(clock);ScrollTrigger.getAll().forEach(t=>t.kill());gsap.globalTimeline.clear()}
 });
 all('main>section').forEach(watch);state();scrollMode();document.fonts.ready.then(api.refresh);
 return api;
})();
