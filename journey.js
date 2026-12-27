(async()=>{
'use strict';
const id=s=>document.getElementById(s);
const viewer=id('viewer');
let index=0;
const items=await Motion.album(window.journeyPhotos,view);
function view(n){
 if(!items.length)return;
 index=(n+items.length)%items.length;
 const img=viewer.querySelector('img');
 img.src=items[index].src;img.alt=items[index].caption||'Journey photo '+(index+1);
 id('caption').textContent=(index+1)+' / '+items.length+'   '+(items[index].caption||'');
 img.onerror=()=>{img.removeAttribute('src');id('caption').textContent='Photo unavailable. '+(items[index].caption||'')};
 if(viewer.open&&!Motion.simple)img.animate([{opacity:.25,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:320});
 id('older').hidden=id('later').hidden=items.length<2;
 if(!viewer.open)viewer.showModal();
}
id('older').onclick=()=>view(index-1);
id('later').onclick=()=>view(index+1);
viewer.onkeydown=e=>{
 if(e.key==='ArrowRight')view(index+1);
 if(e.key==='ArrowLeft')view(index-1);
};
let startX=0;
viewer.ontouchstart=e=>{startX=e.touches[0].clientX};
viewer.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>60)view(index-Math.sign(dx))};
})();
