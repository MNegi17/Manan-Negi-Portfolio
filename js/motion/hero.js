(function(M){
'use strict';
const {on,config:c}=M;
const title=$('.hero-copy h1'),loader=$('#loader'),scene=$('.scene'),solo=$('.solo');
const pan=$('.room-pan'),portrait=matchMedia('(max-aspect-ratio:1/1)');
let active=false,locked=false,switcher;
// Keep the face near the left third and leave the rest of the desk reachable by swiping.
function frameRoom(animate=false){
 const face=active ? .505 : .59;
 const left=portrait.matches?scene.offsetWidth*face-pan.clientWidth*.31:0;
 pan.scrollTo({left,behavior:animate&&!M.simple?'smooth':'instant'});
}
const size=new ResizeObserver(()=>frameRoom());
size.observe(pan);
M.cleanup(()=>size.disconnect());
frameRoom();
function changeScene(next){
 if(next===active)return;
 active=next;
 if(portrait.matches)frameRoom(true);
 title.setAttribute('aria-label',next?'I make code feel like play.':'I make data do the work.');
 swap.setAttribute('aria-label',next?'Play. Switch to work':'Work. Switch to play');
 swap.setAttribute('aria-pressed',String(next));
 if(!switcher){
  stage.classList.toggle('playing',next);
  title.classList.toggle('alternate',next);
 }else if(M.simple)switcher.progress(+next).pause();
 else if(next)switcher.play();else switcher.reverse();
}
on(swap,'pointerenter',e=>{if(e.pointerType==='mouse'&&M.fine.matches&&!locked)changeScene(true)});
on(swap,'pointerleave',e=>{if(e.pointerType==='mouse'&&!locked)changeScene(false)});
on(swap,'click',e=>{
 if(e.detail&&M.fine.matches&&e.pointerType!=='touch'){locked=!locked;changeScene(locked)}
 else{locked=!active;changeScene(locked)}
});
// Touch scrolling is native. Support the same gesture with a mouse in a narrow window.
let drag,dragged=false;
on(pan,'pointerdown',e=>{
 dragged=false;
 if(!portrait.matches||e.pointerType!=='mouse'||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,left:pan.scrollLeft};
 pan.setPointerCapture(e.pointerId);
});
on(pan,'pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(dx)>5)dragged=true;
 if(dragged)pan.scrollLeft=drag.left-dx;
});
on(pan,'lostpointercapture',()=>{drag=null});
on(pan,'click',()=>{
 if(portrait.matches&&!dragged){locked=!active;changeScene(locked)}
});
if(!M.ready){loader.remove();return}
if(!CSS.supports('mask-image','linear-gradient(90deg,black,transparent)'))solo.classList.add('fade-only');
const skip=M.deepLink||location.hash||M.simple||performance.getEntriesByType('navigation')[0]?.type==='back_forward';
if(skip)loader.remove();
const emergency=setTimeout(()=>{loader.remove();entrance?.progress(1)},5500);
let entrance;
const illuminate=()=>Promise.allSettled([document.fonts.load('900 70px Display'),document.fonts.load('900 80px Mark'),document.fonts.ready,$('.stage img').decode()]);
function reveal(){
 if(!loader.isConnected||M.simple||scrollY>40){loader.remove();return}
 entrance=gsap.timeline({onComplete:()=>{clearTimeout(emergency);loader.remove()}});
 entrance.fromTo('#loader .wordmark i',{yPercent:i=>i%2?-119:115,rotation:i=>i*7-14,scaleX:.75,scaleY:1.26},{yPercent:0,rotation:0,scale:1,duration:.61,ease:c.settle,stagger:.052},.04)
 .to('#loader .cut b',{xPercent:i=>i?6:-6,yPercent:i=>i?17:-17,rotation:i=>i?6:-6,ease:c.ease,duration:.36},.63)
 .fromTo('#loader svg',{scale:0,rotation:-120},{scale:1,rotation:0,duration:.4,ease:'back.out(2)'},.75)
 .to('#loader .wordmark',{scale:.83,opacity:0,duration:.28,ease:'power2.in'},1.15)
 .to(loader,{clipPath:'ellipse(90% 0% at 50% -1%)',duration:.76,ease:'power3.inOut'},1.18)
 .from('.hero-copy .shared .char,.hero-copy .data .char',{translate:"0 130%",duration:.57,stagger:.021,ease:c.ease,clearProps:'translate'},1.47)
 .from('.hero-copy p,header .signature,#menuButton,#reel .reel-art',{y:28,opacity:0,stagger:.055,duration:.52,ease:c.ease,clearProps:'transform,opacity'},1.81);
}
const split=(el)=>{
 const chars=[...el.textContent];el.replaceChildren();
 chars.forEach(ch=>{const s=document.createElement('span');s.className='char';s.textContent=ch===' '?'\u00a0':ch;el.append(s)});
};
split($('.shared'));
all('.stack>.code,.stack>.data').forEach(row=>{
 const ink=row.querySelector('em');
 if(row.dataset.copy){
  row.prepend(document.createTextNode(row.dataset.copy));delete row.dataset.copy;
  if(ink)ink.textContent=ink.dataset.copy;
 }
 if(ink){const verb=document.createElement('span');verb.append(row.firstChild);row.prepend(verb);split(verb);split(ink)}
 else split(row)
});
scene.insertAdjacentHTML('beforeend',`<svg class="details" viewBox="0 0 1804 872" fill="none" stroke-linecap="round">
 <defs><radialGradient id="lamp"><stop stop-color="#ff964a" stop-opacity=".55"/><stop offset="1" stop-color="#ff55bf" stop-opacity="0"/></radialGradient></defs>
 <circle class="glow" cx="525" cy="200" r="97" fill="url(#lamp)"/>
 <g class="terminal" stroke-width="4" transform="translate(1344 395) rotate(2)">
 <path d="M0 0h41" stroke="#ce8afa"/><path d="M0 12h27" stroke="#ff9aaf"/><path class="caret" d="M33 8v8" stroke="#fff" stroke-width="2"/>
 </g>
 <g class="steam" stroke="#ffcdf2" stroke-width="2.5" transform="translate(1514 493)"><path d="M0 0q-12-13 0-26t0-26"/><path d="M16 1q13-14 0-26t1-26"/></g>
 </svg>`);
const terminal=$('.terminal'),light=$('.glow');
for(const path of all('.terminal path:not(.caret)'))path.style.strokeDasharray=path.getTotalLength();
const ambient=gsap.timeline({paused:true,repeat:-1})
 .fromTo(light,{opacity:.2},{opacity:.94,duration:2.8,yoyo:true,repeat:1,ease:'sine.inOut'},0)
 .fromTo('.steam path',{y:5,opacity:0},{keyframes:[{y:-9,opacity:.42,duration:1.1},{y:-28,opacity:0,duration:1.55}],stagger:.63},0)
 .fromTo('.terminal path:not(.caret)',{strokeDashoffset:80},{strokeDashoffset:0,stagger:.52,duration:.65},.3)
 .to('.caret',{opacity:0,duration:.35,repeat:13,yoyo:true,ease:'steps(1)'},0);
gsap.set(terminal,{opacity:.76});
gsap.set('.code',{visibility:'visible'});
switcher=gsap.timeline({paused:true});
for(const [i,row] of all('.stack>.data').entries()){
 const next=row.nextElementSibling,delay=i*.045;
 switcher.to(row.querySelectorAll('.char'),{yPercent:-122,scaleX:.75,rotation:-7,duration:c.exit,stagger:c.stagger,ease:'power2.in'},delay)
 .fromTo(next.querySelectorAll('.char'),{yPercent:123,rotation:8,scaleX:.78},{yPercent:0,rotation:0,scaleX:1,duration:c.enter,stagger:c.stagger,ease:c.settle},delay+.195);
}
// Hide the wisps while the wipe crosses the desk, then re-anchor them to the moved mug.
gsap.set(solo,{opacity:solo.classList.contains('fade-only')?0:1,'--reveal':'-16%'});
switcher.to(solo,{opacity:1,'--reveal':'101%',duration:.82,ease:'power2.inOut'},0)
 .to(terminal,{opacity:0,duration:.18},.26)
 .to('.steam',{opacity:0,duration:.13},.32)
 .set('.steam',{attr:{transform:'translate(1736 531)'}},.52)
 .to('.steam',{opacity:1,duration:.18},.63)
 .fromTo('.code em',{color:'#ffadee'},{color:'#ffc400',duration:.42},.44);
M.stop=()=>{entrance?.progress(1);switcher.progress(+active).pause()};
let px=0,py=0;

on(home,'pointermove',e=>{if(e.pointerType==='mouse'){px=(e.clientX/innerWidth-.5)*-10;py=(e.clientY/innerHeight-.5)*-7}});
on(home,'pointerleave',()=>px=py=0);
let x=0,y=0;
M.tick(dt=>{
 const play=!M.quiet&&home.classList.contains('live');
 if(play===ambient.paused())ambient.paused(!play);
 if(!play||!M.fine.matches||portrait.matches)return;
 if(Math.abs(px-x)+Math.abs(py-y)<.05)return;
 x+=(px-x)*dt*9;y+=(py-y)*dt*9;
 scene.style.transform='translate3d('+x+'px,'+y+'px,0) scale(1.019)';
 $('.light').style.transform='translate('+x*2.5+'px,'+y*2.5+'px)';
});
if(!skip)Promise.race([illuminate(),new Promise(resolve=>setTimeout(resolve,2050))]).then(reveal);
else clearTimeout(emergency);
})(window.Motion);
