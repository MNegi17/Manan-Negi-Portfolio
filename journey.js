(()=>{
'use strict';
const id=s=>document.getElementById(s);
const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const viewer=id('viewer'),photos=id('editGrid'),files=id('photoFiles'),status=id('galleryStatus');
const initial=Array.isArray(window.journeyPhotos)?window.journeyPhotos:[];
let items=initial.slice(),index=0,db,updated=false;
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
function save(){
 updated=true;
 if(!db){status.textContent='These changes are temporary. Export your gallery before leaving this page.';return}
 try{
  const tx=db.transaction('gallery','readwrite');
  tx.objectStore('gallery').put(items,location.pathname);
  tx.oncomplete=()=>status.textContent='Saved in this browser. Export the gallery and replace gallery.js in your site folder to share these photos.';
  tx.onabort=()=>status.textContent='Browser storage is full. Export now to keep your photos.';
 }catch{status.textContent='Storage unavailable. Export your gallery before leaving this page.'}
}
function render(){
 photos.replaceChildren();
 Motion.album?.(items,view);
 if(!local&&Motion.album)return;
 id('saveGallery').hidden=!items.length&&!initial.length;
 items.forEach((photo,i)=>{
  const fig=document.createElement('figure'),thumb=document.createElement('button'),img=new Image();
  thumb.className='photo';img.src=photo.src;img.loading='lazy';img.alt=photo.caption||'View photo '+(i+1);
  thumb.append(img);thumb.onclick=()=>view(i);fig.append(thumb);
  if(local){
   const desc=document.createElement('input'),del=document.createElement('button');
   desc.placeholder='Add a caption or date';desc.maxLength=180;desc.value=photo.caption||'';
   desc.setAttribute('aria-label','Photo '+(i+1)+' caption');
   desc.oninput=()=>{photo.caption=desc.value;img.alt=desc.value||'View photo '+(i+1)};
   desc.onchange=()=>{save();Motion.album?.(items,view)};
   del.className='remove';del.textContent='×';del.setAttribute('aria-label','Remove photo '+(i+1));
   del.onclick=()=>{if(confirm('Remove this photo from the local gallery? Your original file stays on your device.')){items.splice(i,1);render();save()}};
   fig.append(desc,del);
  }else{
   const desc=document.createElement('figcaption');desc.textContent=photo.caption;fig.append(desc);
  }
  photos.append(fig);
 });
}
render();
if(!local){
 if(!Motion.album)id('photo-editor').hidden=!items.length;
 return;
}
const manage=id('manage');
manage.hidden=false;
manage.onclick=()=>{
 const editor=id('photo-editor');
 editor.hidden=!editor.hidden;
 manage.setAttribute('aria-expanded',String(!editor.hidden));
 manage.textContent=editor.hidden?'Manage photos':'Close editor';
 Motion.refresh();
 if(!editor.hidden)editor.scrollIntoView({block:'nearest',behavior:Motion.simple?'instant':'smooth'});
};
const choose=id('choosePhotos');
choose.onclick=()=>files.click();
try{
 const request=indexedDB.open('manan-journey',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('gallery');
 request.onsuccess=()=>{
  db=request.result;
  const get=db.transaction('gallery').objectStore('gallery').get(location.pathname);
  get.onsuccess=()=>{if(!updated&&Array.isArray(get.result)&&!files.files.length&&items.length===initial.length){items=get.result;render()}};
 };
}catch{status.textContent='Export before leaving. Local storage is unavailable.'}
files.onchange=async()=>{
 const selection=Array.from(files.files);
 if(!selection.length)return;
 choose.disabled=true;
 let failed=0;
 for(const file of selection){
  try{
   const formats={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',avif:'image/avif'};
   const inferred=formats[file.name.split('.').pop().toLowerCase()];
   const type=Object.values(formats).includes(file.type)?file.type:inferred;
   if(!Object.values(formats).includes(type))throw Error('format');
   const img=new Image();
   img.src=await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(file.slice(0,file.size,type));
   });
   await img.decode();
   const canvas=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   items.push({src:canvas.toDataURL('image/webp',.91),caption:''});
  }catch{failed++}
 }
 files.value='';choose.disabled=false;render();save();Motion.refresh();
 if(failed)alert(failed+' image(s) could not be read. Try JPEG, PNG or WebP.');
};
id('saveGallery').onclick=()=>{
 const contents='window.journeyPhotos = '+JSON.stringify(items)+';';
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([contents],{type:'text/javascript'}));a.download='gallery.js';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
})();
