(function(M){
 'use strict';
 const button=$('#reel'),face=$('.reel-face'),band=$('.reel-band'),type=$('.reel-type');
 if(!M.ready||!button||!band)return;

 // A single, fixed field of specks sits inside the rounded play triangle.
 let seed=303;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const dust=$('.reel-dust'),specks=['','','',''];
 for(let i=0;i<580;i++){
  const x=(25+random()*155).toFixed(1),y=(6+random()*150).toFixed(1);
  specks[i%4]+='M'+x+' '+y+'h.1';
 }
 dust.innerHTML=specks.map((d,i)=>'<path d="'+d+'" stroke="'+(i<2?'#200873':'#fff7f5')+'" stroke-linecap="round" stroke-width="'+(.65+i*.24)+'" opacity="'+(i===3 ? .44 : .27)+'"/>').join('');
 // Position each letter along a rotating cylinder with a small visible side wall.
 // Measure once per font load. The width of the button is tracked separately.
 const word='REEL PLAY ',turn=Math.PI*2,sector=turn/3,letters=[];
 const measure=document.createElement('canvas').getContext('2d');
 for(const ch of word.repeat(3)){
  const el=document.createElement('i');el.textContent=ch;
  letters.push({ch,el,angle:0});
 }
 band.replaceChildren(...letters.map(l=>l.el));
 let width=button.clientWidth,phase=0,travel=1;
 function layout(){
  measure.font='900 100px Display, sans-serif';
  let run=0;
  for(const item of letters){
   const advance=item.ch===' '?31:measure.measureText(item.ch).width+2;
   item.angle=run+advance/2;run+=advance;
  }
  for(const item of letters)item.angle=item.angle/run*turn-sector/2;
  paint();
 }
 function paint(){
  for(const item of letters){
   if(item.ch===' ')continue;
   const a=item.angle-phase,z=Math.cos(a);
   if(z<.06){item.el.hidden=true;continue}
   item.el.hidden=false;
   const x=Math.sin(a)*width*.489;
   item.el.style.transform='translate3d('+x+'px,'+((z-1)*width*.02)+'px,0) scale('+z+','+(.78+.22*z)+')';
   item.el.style.opacity=Math.min(1,(z-.06)*3.5);
  }
 }
 layout();document.fonts.ready.then(layout);
 const size=new ResizeObserver(()=>{width=button.clientWidth;paint()});size.observe(button);
 const pulse=gsap.timeline({paused:true,repeat:-1});
 pulse.fromTo('.sweep',{x:0,opacity:1},{x:288,duration:.51,ease:'power1.inOut'},.05)
  .fromTo('.streak',{strokeDashoffset:1,opacity:0},{strokeDashoffset:0,opacity:.95,duration:.23,stagger:.04,ease:'power2.out'},.01)
  .to('.streak',{strokeDashoffset:-1,opacity:0,duration:.28,stagger:.035,ease:'power2.in'},.29)
  .fromTo('.twinkle',{transformOrigin:'50% 50%',scale:.04,rotation:-26,opacity:0},{scale:1,rotation:0,opacity:1,stagger:.06,duration:.24,ease:'back.out(2)'},.02)
  .to('.twinkle',{scale:.74,rotation:10,duration:.37,yoyo:true,repeat:1,stagger:.046,ease:'sine.inOut'},.42)
  .to('.twinkle',{scale:0,rotation:24,opacity:0,stagger:.065,duration:.26,ease:'power2.in'},1.23)
  .set('.sweep',{opacity:0},1.82);
 const tilt=gsap.timeline({paused:true})
  .to(type,{rotate:'1deg',scale:1.085,duration:.31,ease:'power3.out'},0)
  .to(face,{rotate:'-2deg',scale:1.075,duration:.4,ease:'back.out(1.5)'},0);
 let mouse=false,keyboard=false,playing=false;
 function react(){
  const next=(mouse||keyboard)&&!M.quiet&&home.classList.contains('live');
  if(playing===next)return;
  playing=next;
  if(next){tilt.play();pulse.restart()}
  else{tilt.reverse();pulse.pause(0);gsap.set('.twinkle,.streak,.sweep',{opacity:0})}
 }
 M.on(button,'pointerenter',e=>{mouse=e.pointerType==='mouse';react()});
 M.on(button,'pointerleave',()=>{mouse=false;react()});
 M.on(button,'focus',()=>{keyboard=button.matches(':focus-visible');react()});
 M.on(button,'blur',()=>{keyboard=false;react()});
 M.on(window,'blur',()=>{mouse=false;react()});
 M.on(reduced,'change',()=>{phase=0;paint();react()});
 M.tick(dt=>{
  react();
  if(M.quiet||!home.classList.contains('live'))return;
  travel+=((playing ? .45 : 1)-travel)*(1-Math.exp(-dt*8));
  phase=(phase+dt*sector*travel/3.9)%turn;
  paint();
 });
 M.cleanup(()=>{pulse.kill();tilt.kill();size.disconnect()});
})(window.Motion);
