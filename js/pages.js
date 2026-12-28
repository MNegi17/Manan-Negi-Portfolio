// Preserve the standalone preview when opening the HTML files directly.
(()=>{
 const local=location.protocol==='file:';
 if(local){
  const pages={'/myprofile':'profile.html','/game':'404.html','/arcade':'404.html#arcade'};
  const portfolio=document.querySelector('main>section#home')?'':'index.html';
  document.querySelectorAll('a[href^="/"]').forEach(a=>{
   const path=a.getAttribute('href');
   a.href=pages[path]||portfolio+'#'+(path.slice(1)||'home');
  });
 }
 document.getElementById('print-profile')?.addEventListener('click',()=>window.print());
 const simple=matchMedia('(prefers-reduced-motion:reduce)');
 let cover,leaving=false;
 function curtain(){
  cover?.remove();cover=document.createElement('div');cover.setAttribute('aria-hidden','true');
  cover.style.cssText='position:fixed;inset:0;z-index:99;pointer-events:none;background:#fffbe9;display:grid;place-items:center';
  const mark=new Image();mark.src='assets/icon.svg';mark.alt='';mark.style.width='clamp(72px,10vw,148px)';cover.append(mark);document.body.append(cover);
  mark.animate([{transform:'rotate(-25deg) scale(.7)'},{transform:'rotate(12deg) scale(1)'}],{duration:410,fill:'both'});
  return cover;
 }
 function arrive(){
  leaving=false;cover?.remove();
  if(simple.matches)return;
  const overlay=curtain();
  overlay.animate([{clipPath:'ellipse(110% 145% at 50% 0%)'},{clipPath:'ellipse(100% 0% at 50% 0%)'}],{duration:540,easing:'cubic-bezier(.68,0,.22,1)'}).onfinish=()=>overlay.remove();
 }
 let internal=false;
 try{internal=sessionStorage.getItem('manan-arrival')===location.href;sessionStorage.removeItem('manan-arrival')}catch{}
 if(internal)arrive();
 addEventListener('pageshow',e=>{if(e.persisted)arrive()});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||simple.matches||e.defaultPrevented||e.button||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||a.hasAttribute('download')||a.target)return;
  const url=new URL(a.href);
  if(url.protocol!==location.protocol||url.origin!==location.origin||url.pathname===location.pathname)return;
  if(!local&&!a.getAttribute('href').startsWith('/'))return;
  e.preventDefault();if(leaving)return;leaving=true;
  const overlay=curtain();
  overlay.animate([{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(74% at 50% 50%)'}],{duration:370,easing:'cubic-bezier(.58,0,.25,1)',fill:'both'}).onfinish=()=>{
   try{sessionStorage.setItem('manan-arrival',url.href)}catch{}
   location.assign(url.href);setTimeout(()=>{overlay.remove();leaving=false},2000);
  };
 });
})();
