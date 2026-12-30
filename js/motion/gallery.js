(function(M){
'use strict';
const {config:c,on}=M,album=$('.album'),track=$('#photos');
const mod=(n,w)=>(n%w+w)%w;
const texts=['MANAN NEGI • DATA ANALYST • POWER BI • SQL • PYTHON • AUTOMATION • AI • ','MY JOURNEY • PEOPLE • PLACES • PROJECTS • EXPERIENCES • MEMORIES • LEARNING • BUILDING • '];
let waves=[],entries=[],panels=[],offset=0,period=0,press,drift=0,hover=false,rate=1;
const regions=all('.wave');
function ribbons(){
 waves=regions.map((el,i)=>{
  const w=el.clientWidth,h=el.clientHeight,base=h*.5,amp=h*.17,stroke=h*.65;
  const wave=w<650?w*1.35:w;
  const id='curve'+i,old=waves[i]?.phase||0;
  let path='M'+(-wave)+' '+base;
  for(let j=0;j<3;j++)path+=' c '+[wave/6,amp*1.34,wave/3,amp*1.34,wave/2,0,wave/6,-amp*1.34,wave/3,-amp*1.34,wave/2,0].join(' ');
  const size=Math.min(stroke*.8,Math.max(36,w*.052));
  el.innerHTML='<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'"><path id="'+id+'" stroke="var(--electric)" stroke-width="'+stroke+'" fill="none" d="'+path+'"/><text xml:space="preserve" style="font-size:'+size+'px"><textPath href="#'+id+'"></textPath></text></svg>';
  const text=el.querySelector('textPath'),line=el.querySelector('text');
  const token='<tspan fill="var(--sun)">'+texts[i].split(' • ')[0]+'</tspan>'+texts[i].slice(texts[i].indexOf(' • '));
  // Measure one exact run, including the space after the separator.
  line.insertAdjacentHTML('beforeend','<tspan class="sample">'+token+'</tspan>');
  const sample=line.querySelector('.sample'),length=sample.getComputedTextLength()||size*40;sample.remove();
  text.innerHTML=token.repeat(Math.ceil(w*1.3/length)+2);
  line.setAttribute('dy',size*.35);
  const start=el.querySelector('path').getTotalLength()/3;
  const render=phase=>text.setAttribute('startOffset',start-(i?1-phase:phase)*length);
  render(old);return {render,phase:old};
 });
}
function place(){
 if(!period)return;
 for(const panel of panels){
  const pos=mod(panel.left-offset+panel.width,period)-panel.width;
  panel.slide.style.transform='translate3d('+pos.toFixed(2)+'px,0,0)';
 }
}
function build(reset=false){
 const w=track.clientWidth,h=track.clientHeight;
 if(!w||!h)return;
 const ratio=period?offset/period:0;
 panels=[];period=0;track.replaceChildren();
 const empty=!entries.length;track.classList.toggle('empty',empty);
 $('.journey-title p').textContent=empty?'A preview from my portfolio while I put together my photo collection.':'Photos of the people, places and projects that shaped my work.';
 const list=empty?[{src:'assets/room.webp',ratio:2.07,caption:'Manan coding at his desk'},{src:'assets/solo.webp',ratio:2.07,caption:'A racing break after work'},{src:'assets/game.png',ratio:2,caption:'Bug Run preview'}]:entries;
 const widths=list.map(p=>Math.ceil(c.fullBleed||empty?w:p.ratio<.96?Math.min(w*.84,h*.79):Math.min(w*.86,Math.max(w*.65,h*p.ratio))));
 const cycle=widths.reduce((a,v)=>a+v,0),reps=Math.ceil((w+Math.max(...widths)+1)/cycle);
 for(let j=0;j<reps;j++)list.forEach((p,i)=>{
  const slide=document.createElement('div'),img=new Image();
  slide.className='slide';slide.style.width=widths[i]+'px';
  if(empty)img.style.objectPosition=['67% 50%','56% 50%','18% 65%'][i];
  img.alt=p.caption||'Journey photograph '+(i+1);img.draggable=false;img.src=p.src;
  if(p.width){img.width=p.width;img.height=p.height}
  if(j)slide.setAttribute('aria-hidden','true');
  slide.append(img);track.append(slide);
  panels.push({slide,left:period,width:widths[i]});period+=widths[i];
 });
 offset=reset?(widths[0]-w)/2:ratio*period;
 place();M.refresh();
}
async function loadPhotos(items=[]){
 // Defer full-size photos until the visitor approaches Journey.
 if(items.length)await new Promise(resolve=>{
  const near=new IntersectionObserver(records=>{
   if(records.some(r=>r.isIntersecting)){near.disconnect();resolve()}
  },{rootMargin:'100% 0px'});
  near.observe(album);M.cleanup(()=>near.disconnect());
 });
 const loaded=await Promise.all(items.map(async p=>{
  const img=new Image();img.alt='';img.src=p.src;
  try{await img.decode()}catch{if(!img.naturalWidth)return null}
  return {...p,width:img.naturalWidth,height:img.naturalHeight,ratio:img.naturalWidth/img.naturalHeight};
 }));
 entries=loaded.filter(Boolean);drift=0;press=null;build(true);
}
loadPhotos(window.journeyPhotos);
on(track,'keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();drift=0;
 offset+=(e.key==='ArrowRight'?1:-1)*track.clientWidth*.5;
 place();
});
on(track,'pointerenter',e=>hover=e.pointerType==='mouse');
on(track,'pointerleave',()=>hover=false);
on(track,'pointerdown',e=>{
 if(e.button!==0||!entries.length||press)return;
 press={id:e.pointerId,startX:e.clientX,startY:e.clientY,last:e.clientX,t:e.timeStamp,drag:false};drift=0;
 track.setPointerCapture(e.pointerId);
});
on(track,'pointermove',e=>{
 if(press?.id!==e.pointerId)return;
 const dx=e.clientX-press.startX,dy=e.clientY-press.startY;
 if(!press.drag&&Math.abs(dx)<7&&Math.abs(dy)<7)return;
 if(!press.drag&&Math.abs(dy)>Math.abs(dx)){press=null;return}
 press.drag=true;const delta=press.last-e.clientX;
 drift=Math.max(-1700,Math.min(1700,delta*1000/Math.max(12,e.timeStamp-press.t)));
 offset+=delta;press.last=e.clientX;press.t=e.timeStamp;place();
});
on(track,'pointerup',e=>{
 if(press?.id!==e.pointerId)return;
 if(M.quiet||e.timeStamp-press.t>95)drift=0;
 press=null;
});
on(track,'lostpointercapture',()=>press=null);on(track,'pointercancel',()=>{press=null;drift=0});
M.watch(album);
const size=new ResizeObserver(()=>{ribbons();build()});
size.observe(album);M.cleanup(()=>size.disconnect());document.fonts.ready.then(ribbons);
let time=0;
M.tick(dt=>{
 if(M.quiet||!album.classList.contains('live')||!period)return;
 if(!press){
  rate+=((hover && entries.length ? .14 : 1)-rate)*dt*6;
  offset=mod(offset+dt*((entries.length?c.photoSpeed:18)*rate+drift+Math.max(-430,Math.min(430,M.velocity*.19))),period);
  drift*=Math.exp(-dt*5);place();
 }
 time+=dt;
 if(time<1/42)return;
 waves.forEach((wave,i)=>{wave.phase=(wave.phase+time/c.ribbonSeconds[i])%1;wave.render(wave.phase)});
 time=0;
});
})(window.Motion);
