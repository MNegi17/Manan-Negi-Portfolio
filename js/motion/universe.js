(function(M){
 'use strict';
 const section=$('#universe'),sky=$('.cosmos'),canvas=$('.starlight'),ctx=canvas.getContext('2d');
 const floater=$('.drifter'),planet=$('.saturn'),moon=$('.moon'),header=$('header');
 const profiles=$('.profiles');
 if(profiles){
  M.on(document,'keydown',event=>{
   if(event.key==='Escape')for(const link of profiles.querySelectorAll('a:hover,a:focus-visible'))link.dataset.dismissed='';
  });
  for(const link of profiles.children){
   const reset=()=>delete link.dataset.dismissed;
   M.on(link,'blur',reset);
   M.on(link,'pointerenter',reset);
   M.on(link,'focus',reset);
  }
 }
 // Avoid painting the fixed wordmark over a heading or a second copy of the name.
 if(M.ready){
  const sync=s=>{
   // Escape can leave focus on Menu. Hand it to the footer before hiding that bar.
   if(s.isActive&&!M.locked&&!header.classList.contains('docked')&&header.contains(document.activeElement)){
    section.tabIndex=-1;
    section.focus({preventScroll:true});
   }
   // Before the first scroll, ScrollTrigger can report undefined on refresh.
   header.classList.toggle('docked',Boolean(s.isActive));
  };
  ScrollTrigger.create({trigger:section,start:'top 88px',end:'bottom top',onToggle:sync,onRefresh:sync});
  // The work heading is moved up behind the sticky hero while it is invisible.
  // Use its resting layout position so that loading the hero cannot hide the wordmark.
  const titles=all('#work h2,.journey-title h2,.skills h2,.lab h2');
  function updateBrand(){
   header.classList.toggle('over-title',titles.some(title=>title.getBoundingClientRect().bottom>20 &&
    title.getBoundingClientRect().top<82 && (!work.contains(title)||work.classList.contains('settled'))));
  }
  for(const title of titles){
   const workTitle=work.contains(title);
   const y=()=>work.getBoundingClientRect().top+scrollY+parseFloat(getComputedStyle(work).paddingTop);
   ScrollTrigger.create({trigger:title,start:workTitle?()=>y()-82:'top 82px',
    end:workTitle?()=>y()+title.offsetHeight-20:'bottom 20px',onToggle:updateBrand,onRefresh:updateBrand});
  }
 }
 if(!ctx)return;
 let w=0,h=0,stars=[],time=0,x=0,y=0,aimX=0,aimY=0,frameTime=0;
 const tau=Math.PI*2;
 const colors=['#fff7ec','#b7aeff','#ffa4f6','#ffee9d'];
 function size(){
  w=sky.clientWidth;h=sky.clientHeight;
  const dpr=Math.min(devicePixelRatio||1,1.6);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  let seed=2017;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  stars=Array.from({length:Math.min(455,Math.max(95,Math.round(w*h/4100)))},(_,i)=>({
   u:random(),v:random(),z:.25+.75*random(),p:random()*tau,c:colors[i%4],shine:i%21===0
  }));
  draw();
 }
 function draw(){
  ctx.clearRect(0,0,w,h);
  for(const s of stars){
   const sx=((s.u*w+time*s.z*3+x*15*s.z+w)%w);
   const sy=((s.v*h-time*s.z*1.7+y*13*s.z)%h+h)%h;
   const pulse=.5+.5*Math.sin(s.p+time*(s.z+.65));
   ctx.fillStyle=s.c;
   ctx.globalAlpha=.28+.65*pulse;
   if(s.shine){
    const r=(4+s.z*7)*(.76+pulse*.5);
    ctx.beginPath();ctx.moveTo(sx,sy-r);
    ctx.quadraticCurveTo(sx+.08*r,sy-.08*r,sx+.7*r,sy);
    ctx.quadraticCurveTo(sx+.08*r,sy+.08*r,sx,sy+r);
    ctx.quadraticCurveTo(sx-.08*r,sy+.08*r,sx-.7*r,sy);
    ctx.quadraticCurveTo(sx-.08*r,sy-.08*r,sx,sy-r);ctx.fill();
   }else{
    ctx.beginPath();ctx.arc(sx,sy,1.45*s.z,0,tau);ctx.fill();
   }
  }
  // Two distant meteor trails cross the sky at different depths.
  for(let i=0;i<2;i++){
   const u=(time+i*4.2)%9/1.6;if(u>1)continue;
   const a=w*(i ? .94 : .54)-u*w*.42,b=h*(i ? .5 : .08)+u*h*.35;
   const grad=ctx.createLinearGradient(a,b,a+100,b-46);
   grad.addColorStop(0,'#fff8d5');grad.addColorStop(1,'#ffadee00');
   ctx.globalAlpha=Math.sin(u*Math.PI)*.93;ctx.fillStyle=grad;
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+100,b-46);ctx.lineTo(a+3,b+1.2);ctx.fill();
  }
  ctx.globalAlpha=1;
 }
 const observer=new ResizeObserver(size);observer.observe(sky);M.cleanup(()=>observer.disconnect());
 M.on(sky,'pointermove',e=>{
  if(!M.fine.matches||M.quiet)return;
  const b=sky.getBoundingClientRect();
  aimX=(e.clientX-b.left)/w-.5;aimY=(e.clientY-b.top)/h-.5;
 },{passive:true});
 M.on(sky,'pointerleave',()=>{aimX=aimY=0});
 M.tick(dt=>{
  if(M.quiet||!section.classList.contains('live')||!w)return;
  time+=dt;frameTime+=dt;
  x+=(aimX-x)*dt*5;y+=(aimY-y)*dt*5;
  const bob=Math.sin(time*.99),sway=Math.sin(time*.73),beat=Math.sin(time*tau/1.65);
  const dx=sway*3+x*4,dy=bob*3.1+beat*.42+y*3;
  floater.style.transform='translate3d('+dx+'%,'+dy+'%,0) rotate('+(sway*4+beat*.85+x*5)+'deg)';
  planet.style.transform='translate3d('+(-x*23)+'px,'+(bob*8-y*16)+'px,0)';
  moon.style.transform='translate3d('+(x*15)+'px,'+(-sway*10+y*18)+'px,0)';
  if(frameTime>=1/30){draw();frameTime=0}
 });
})(window.Motion);
