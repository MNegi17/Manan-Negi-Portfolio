import './check-csp.mjs';
import { sync } from './gallery.mjs';
import { profileLinks } from './profiles.mjs';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, head, robots, sitemap } from './seo.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const output=join(root,'dist');
const preview=['preview','development'].includes(process.env.VERCEL_ENV)||process.argv.includes('--preview');
const read=file=>readFileSync(join(root,file),'utf8');
const files=new Map();
const { photos, portrait } = sync();
for(const page of pages){
  const html=read(page.file);
  if(!html.includes('<!-- metadata -->'))throw Error('Missing metadata marker in '+page.file);
  const document=html.replace(/<!-- metadata -->[\s\S]*?<!-- end metadata -->/,()=>head(page,preview,portrait));
  files.set(page.file,document.replace('<!-- professional profiles -->',profileLinks));
}
files.set('robots.txt',robots);
files.set('sitemap.xml',sitemap);
const assets=['icon.svg','apple-touch-icon.png','manan-negi-portfolio.jpg','room.webp','solo.webp',
  'space-manan.webp','game.png',...readdirSync(join(root,'assets')).filter(f=>/\.woff2$|-license\.txt$/.test(f))];
const scripts=[...read('index.html').matchAll(/<script src="([\w./-]+)"/g)].map(m=>m[1]);
for(const file of ['404.html','site.css','studio.css','motion.css','MananNegi-Resume.pdf',
  'js/vendor/lenis-license.txt',...scripts,...assets.map(f=>'assets/'+f),...photos.map(p=>decodeURIComponent(p.src))]){
  files.set(file,null);
}
// Only allow runtime assets into the published directory. Never serve reports or draft art.
// In incremental local builds, remove obsolete copies listed in the previous generated gallery.
const manifest=join(output,'gallery.js');
if(existsSync(manifest)){
  const previous=readFileSync(manifest,'utf8');
  for(const [,encoded] of previous.matchAll(/"src": "photos\/([^"]+)"/g)){
    const name=decodeURIComponent(encoded);
    if(!/^[^.][^/\\:]*\.(?:jpe?g|png|webp|avif|gif)$/i.test(name)||/[\\/:]/.test(name))continue;
    const file='photos/'+name;
    if(!files.has(file)&&existsSync(join(output,file)))unlinkSync(join(output,file));
  }
}
for(const [file,contents] of files){
  const dest=join(output,file);
  mkdirSync(dirname(dest),{recursive:true});
  if(contents===null)copyFileSync(join(root,file),dest);
  else writeFileSync(dest,contents);
}
console.log('Built',files.size,'files in dist for',preview?'preview':'production');
