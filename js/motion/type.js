(function(M){
'use strict';
if(!M.ready)return;
const {config:c,on}=M;
const shapes={
 A:'<path fill="currentColor" fill-rule="evenodd" d="M0 100 28 0H72L100 100H69L65 85H35L31 100ZM31 68H69L50 16Z"/><g fill="var(--accent)"><rect x="36" y="55" width="7" height="16"/><rect x="46" y="44" width="7" height="27"/><rect x="56" y="50" width="7" height="21"/></g>',
 I:'<g fill="currentColor"><path d="M0 0H100Q95 28 50 31Q5 28 0 0"/><ellipse cx="50" cy="50" rx="49" ry="19"/><path d="M0 100H100Q95 72 50 69Q5 72 0 100"/></g>',
 O:'<circle cx="50" cy="50" r="49" fill="currentColor"/><circle cx="50" cy="50" r="25" fill="var(--eye,#fffbe9)"/><circle class="pupil" cx="50" cy="50" r="14" fill="var(--iris,#25014e)"/><circle class="ring" cx="50" cy="50" r="37" fill="none" stroke="var(--accent)" stroke-dasharray="59 180" stroke-width="24"/>',
 N:'<path fill="currentColor" d="M0 100V0H30L70 50V0H100V100H70L30 50V100Z"/><path stroke="var(--accent)" stroke-width="3" fill="none" d="M15 85V18L85 82V15"/><g fill="var(--accent)"><circle cx="15" cy="85" r="7"/><circle cx="15" cy="18" r="7"/><circle cx="85" cy="82" r="7"/><circle cx="85" cy="15" r="7"/></g><circle class="signal" cx="15" cy="85" r="6" fill="#fff"/>',
 E:'<g fill="currentColor"><path d="M0 0H100V28H0Z"/><path d="M0 36H85V64H0Z"/><path d="M0 72H100V100H0Z"/><path d="M0 0H33V100H0Z"/></g>',
 '.':'<circle cx="50" cy="50" r="48" fill="currentColor"/><path fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" d="M27 57Q50 79 73 57M34 30V36M66 30V36"/>'
};
const glyphs=[];
function decorate(el,ch){
 if(!el||!shapes[ch])return;
 el.classList.add('glyph');el.dataset.shape=ch;
 el.innerHTML='<span class="measure">'+el.textContent+'</span><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+shapes[ch]+'</svg>';
 const art=el.querySelector('svg'),tl=gsap.timeline({paused:true,defaults:{ease:c.settle,duration:.42}});
 const get=s=>art.querySelector(s);
 if(ch==='N'){
  const dot=get('.signal');
  for(const [cx,cy] of [[15,18],[85,82],[85,15]])tl.to(dot,{attr:{cx,cy},duration:.28,ease:'power1.inOut'});
  tl.to(dot,{opacity:0,duration:.14});
 }else if(ch==='O'){
  tl.to(get('.ring'),{rotation:360,svgOrigin:'50 50',duration:.87,ease:c.ease})
   .to(get('.pupil'),{scaleY:.1,transformOrigin:'center',duration:.09,repeat:1,yoyo:true},.35);
 }else if(ch==='A'||ch==='E'){
  tl.to(art.querySelectorAll(ch==='A'?'rect':'g path:not(:last-child)'),{[ch==='A'?'scaleY':'scaleX']:.3,transformOrigin:'left bottom',stagger:.07,duration:.28,repeat:1,yoyo:true,ease:'power2.inOut'});
 }else if(ch==='I'){
  tl.to(get('path'),{y:-15,rotation:-14,transformOrigin:'center',repeat:1,yoyo:true}).to(get('ellipse'),{scaleX:.6,transformOrigin:'center',repeat:1,yoyo:true},.05);
 }else tl.to(art,{yPercent:-85,rotation:25,repeat:1,yoyo:true,ease:'power2.out',duration:.29});
 const play=()=>{if(!M.quiet&&!tl.isActive())tl.restart()};
 on(el,'pointerenter',play);glyphs.push({el,play,tl,section:el.closest('section')});
}
function heroGlyph(row,ch){decorate(all(row+' .char').find(x=>x.textContent.toUpperCase()===ch),ch)}
heroGlyph('#opening .data','A');heroGlyph('#opening .code','O');heroGlyph('#verb .data','O');heroGlyph('#verb .code','.');
const headings=[['#work h2','O'],['.intro h2','IN'],['.skills h2','I'],['.journey-title h2','O'],['.lab h2','E'],['.end h2','A.'],['.finish','N']];
const reveals=new IntersectionObserver(entries=>{
 for(const {isIntersecting,target} of entries)if(isIntersecting){
  reveals.unobserve(target);
  if(M.simple)continue;
  const letters=target.querySelectorAll('.letter');
  if(letters.length)gsap.from(letters,{yPercent:i=>i%4===1?-116:115,rotation:i=>i%2?6:-6,stagger:c.stagger,duration:.72,ease:c.settle,clearProps:'transform'});
  else if(target.matches('.intro p')&&window.SplitText){
   const lines=SplitText.create(target,{type:'lines',mask:'lines',aria:'auto'});
   gsap.from(lines.lines,{yPercent:110,stagger:.08,duration:.68,ease:c.ease,onComplete:()=>lines.revert()});
  }else gsap.from(target,{opacity:0,y:44,duration:.65,ease:c.ease,clearProps:'opacity,transform'});
 }
},{threshold:.06});
for(const [selector,pattern] of headings){
 const h=$(selector),lines=h.innerHTML.replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').toUpperCase().split('\n');
 if(!h.hasAttribute('aria-label'))h.setAttribute('aria-label',lines.join(' ').replace(/ +/g,' '));
 h.replaceChildren();
 let wanted=pattern;
 for(const str of lines){
  const line=document.createElement('span');line.className='type-line';line.setAttribute('aria-hidden','true');h.append(line);
  for(const ch of str.trim()){
   const l=document.createElement('span');l.className='letter';l.textContent=ch===' '?'\u00a0':ch;line.append(l);
   if(wanted.includes(ch)){decorate(l,ch);wanted=wanted.replace(ch,'')}
  }
 }
 if(!h.closest('#work'))reveals.observe(h);
}
all('.intro p,.portrait,.experiments>*,.sect-head:not(#work *) p,.end>p,.end .address,.contact-actions,footer').forEach(el=>reveals.observe(el));
M.cleanup(()=>reveals.disconnect());
let delay=1.4,index=0,near=null,lastHeading;
function centerEye(h){h?.querySelectorAll('.pupil').forEach(p=>gsap.to(p,{x:0,y:0,duration:.3,overwrite:true}))}
M.tick(dt=>{
 if(M.quiet)return;
 delay-=dt;if(delay>0)return;
 const visible=glyphs.filter(g=>g.section.classList.contains('live')&&g.el.getBoundingClientRect().top<innerHeight&&g.el.getBoundingClientRect().bottom>0);
 if(visible.length)visible[index++%visible.length].play();
 delay=2.6;
});
on(document,'pointermove',e=>{
 if(!M.fine.matches||M.quiet)return;
 const heading=e.target.closest('h1,h2,.finish');
 if(lastHeading!==heading){centerEye(lastHeading);lastHeading=heading}
 if(heading===null&&!near)return;
 const candidates=glyphs.filter(g=>heading?.contains(g.el));
 let hit;
 for(const g of candidates){
  const r=g.el.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2,d=Math.hypot(dx,dy);
  if(d<r.height*.91)hit=g;
  const pupil=g.el.querySelector('.pupil');
  if(pupil){const f=10/Math.max(d,40);gsap.to(pupil,{x:dx*f,y:dy*f,duration:.18,overwrite:'auto'})}
 }
 if(hit&&near!==hit)hit.play();
 near=hit;
},{passive:true});
M.on(document,'pointerleave',()=>centerEye(lastHeading));
M.cleanup(()=>glyphs.forEach(g=>g.tl.kill()));
})(window.Motion);
