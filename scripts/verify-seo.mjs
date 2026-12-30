// Zero-dependency checks for this site's generated static markup.
// Default is offline. Pass --url=https://manannegi.in only after publishing.
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, name, origin, graph } from './seo.mjs';
import { profiles, profileLinks } from './profiles.mjs';
import { readGallery } from './gallery.mjs';

const { photos, portrait }=readGallery();
const destinations=profiles.map(p=>p.url);
assert.equal(new Set(destinations).size,4);
assert.deepEqual(profiles.map(p=>p.name),['LinkedIn','GitHub','HackerRank','CodeChef']);
assert.equal(pages[0].title,'Manan Negi | Data Analyst & Automation Developer');
assert.equal(pages[0].description,"Explore Manan Negi's portfolio featuring Power BI dashboards, Python and SQL data analytics, workflow automation, AI applications and interactive projects.");
assert.deepEqual(pages.map(p=>p.path),['/','/myprofile']);

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url)));
assert.equal(config.outputDirectory,'dist','Vercel must publish the generated SEO files from dist');
assert.equal(config.buildCommand,'node scripts/build.mjs && node scripts/verify-seo.mjs');
const base=process.argv.find(arg=>arg.startsWith('--url='))?.slice(6);
const preview=['preview','development'].includes(process.env.VERCEL_ENV)||process.argv.includes('--preview');
const sections=['/about','/work','/journey','/lab','/contact','/universe'];
const cache=new Map();

async function read(path,expected=200){
  if(!cache.has(path)){
    assert(path.startsWith('/')&&!path.startsWith('//')&&!path.includes('..'),path);
    if(base){
      const r=await fetch(new URL(path,base),{redirect:'manual',signal:AbortSignal.timeout(20000)});
      cache.set(path,{status:r.status,headers:r.headers,data:Buffer.from(await r.arrayBuffer())});
    }else{
      const redirect=config.redirects.find(r=>r.source===path);
      const rewrite=config.rewrites.find(r=>new RegExp('^'+r.source+'$').test(path));
      const file=join(root,decodeURIComponent((rewrite?.destination||path).slice(1)||'index.html'));
      const ok=existsSync(file)&&statSync(file).isFile();
      cache.set(path,{status:redirect?308:ok?200:404,headers:new Headers({location:redirect?.destination||''}),
        data:ok?readFileSync(file):Buffer.alloc(0)});
    }
  }
  const result=cache.get(path);
  assert.equal(result.status,expected,path+' response');
  if(expected===200)assert(result.data.length>0,path+' empty response');
  return result;
}
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m=>[m[1],m[2].replaceAll('&amp;','&')]));
const tags=(html,tag)=>[...html.matchAll(new RegExp('<'+tag+'\\b[^>]*>','gi'))].map(m=>attrs(m[0]));
function one(values,label){
  assert.equal(values.length,1,label+' count');
  assert(values[0],label+' empty');
  return values[0];
}
function mime(item,pattern){
  if(base)assert.match(item.headers.get('content-type')||'',pattern);
}
const titles=new Set(), descriptions=new Set();
const assets=new Set();
for(const page of pages){
  const res=await read(page.path),html=res.data.toString();
  mime(res,/^text\/html/);
  assert(!/localhost|127\.0\.0\.1|example\.(com|org)|\.vercel\.app|MANNAN|YOUR_VERIFICATION/i.test(html),'Incorrect identity or placeholder');
  assert.match(html,/<html lang="en">/);
  assert.equal(tags(html,'h1').length,1);
  const title=one([...html.matchAll(/<title>(.*?)<\/title>/g)].map(m=>m[1].replaceAll('&amp;','&')),'title');
  assert.equal(title,page.title);
  assert(title.startsWith('Manan Negi | '));
  titles.add(title);
  const links=tags(html,'link');
  const canonical=one(links.filter(a=>a.rel==='canonical').map(a=>a.href),'canonical');
  assert.equal(canonical,origin+page.path);
  const meta=tags(html,'meta');
  const field=k=>one(meta.filter(a=>(a.name||a.property)===k).map(a=>a.content),k);
  assert.equal(meta.filter(m=>m.charset==='utf-8').length,1);
  assert.match(field('viewport'),/width=device-width/);
  assert.equal(field('author'),name);
  assert.equal(field('description'),page.description);
  descriptions.add(field('description'));
  assert(!meta.some(m=>m.name==='keywords'));
  const robot=field('robots');
  if(preview)assert.match(robot,/noindex/);
  else{
    assert.match(robot,/^index, follow, max-image-preview:large/);
    assert(!/noindex|nofollow|\bnone\b/i.test(res.headers.get('x-robots-tag')||''));
    assert(!meta.some(m=>/^(robots|googlebot|bingbot)$/i.test(m.name)&&/noindex|nofollow|\bnone\b/i.test(m.content)));
  }
  for(const prefix of ['og','twitter']){
    assert.equal(field(prefix+':title'),title);
    assert.equal(field(prefix+':description'),page.description);
    assert.equal(field(prefix+':image'),origin+'/assets/manan-negi-portfolio.jpg');
    assert(field(prefix+':image:alt').includes(name));
  }
  assert.equal(field('og:url'),canonical);
  assert.equal(field('og:site_name'),name);
  assert.equal(field('og:type'),page.path==='/'?'website':'profile');
  assert.equal(field('og:image:width'),'1200');
  assert.equal(field('og:image:height'),'630');
  assert.equal(field('twitter:card'),'summary_large_image');
  const json=one([...html.matchAll(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/g)].map(m=>JSON.parse(m[1])),'JSON-LD');
  assert.deepEqual(json,graph(page,portrait));
  const nodes=json['@graph'];
  const person=one(nodes.filter(n=>n['@type']==='Person'),'Person');
  assert.equal(person.name,name);
  assert.equal(person['@id'],'https://manannegi.in/#person');
  assert.deepEqual(person.sameAs,destinations);
  assert.equal(nodes.find(n=>n['@type']==='WebSite').publisher['@id'],person['@id']);
  assert.equal(nodes.find(n=>n['@id']===canonical+'#webpage')['@type'],page.path==='/'?'WebPage':'ProfilePage');
  for(const work of nodes.filter(n=>n['@type']==='CreativeWork'))assert.equal(work.creator['@id'],person['@id']);
  if(portrait){
    const image=one(nodes.filter(n=>n['@id']===person.image['@id']),'Person image');
    assert.equal(image.contentUrl,origin+'/'+portrait.src);
    mime(await read('/'+portrait.src),/^image\/webp/);
  }else assert(!person.image,'Do not associate an unconfirmed photograph');
  assert.equal(nodes.find(n=>n['@id']===canonical+'#webpage').mainEntity['@id'],origin+'/#person');
  assert.equal(new Set(nodes.map(n=>n['@id'])).size,nodes.length);
  const body=html.split('</head>')[1];
  for(const term of ['Power BI','Margin Monitor','Approval Flow','Ask Sales','Python','SQL'])assert(body.includes(term),term);
  if(page.path==='/'){
    const footer=one([...body.matchAll(/<nav aria-label="Footer">([\s\S]*?)<\/nav>/g)].map(m=>m[1]),'footer');
    assert(footer.includes(profileLinks()),'Missing or altered professional profile markup');
    const links=tags(footer,'a').slice(-4);
    assert.deepEqual(links.map(a=>a.href),destinations);
    for(const [i,link] of links.entries()){
      assert.equal(link.target,'_blank');
      assert.equal(link.rel,'noopener noreferrer');
      assert.equal(link['aria-label'],'Manan Negi on '+profiles[i].name+', opens in a new tab');
    }
    assert.deepEqual(tags(body,'a').filter(a=>/^https?:/.test(a.href)).map(a=>a.href),destinations);
    for(const path of [...sections.filter(p=>p!=='/universe'),'/myprofile','/game','/arcade'])
      assert(tags(body,'a').some(a=>a.href===path),'Missing navigation to '+path);
    assert.match(body,/Manan Negi home/);
    assert.match(body,/I make data do the work\./);
    assert.match(body,/class="wordmark" aria-hidden="true">MA<span class="cut"><b>N<\/b><b><\/b><\/span>AN/);
  }
  for(const img of tags(body,'img')){
    assert('alt' in img&&+img.width>0&&+img.height>0,img.src);
    if(img.src==='assets/game.png'||img.loading==='lazy'&&img.src==='assets/solo.webp')assert(img.alt.trim().length>8);
    if(img.src==='assets/room.webp')assert(img.loading!=='lazy'&&img.fetchpriority==='high');
  }
  for(const a of [...tags(html,'a').filter(a=>page.path!=='/'||!destinations.includes(a.href)),...tags(html,'script'),...tags(html,'img'),...links]){
    const dest=a.src||a.href;
    if(!dest||/^(?:tel:|mailto:|#)/.test(dest))continue;
    const url=new URL(dest,canonical);
    assert.equal(url.origin,origin);
    assets.add(url.pathname);
  }
}
assert(titles.size===2&&descriptions.size===2);
for(const path of sections){
  const item=await read(path);
  assert(item.data.equals((await read('/')).data),path+' must serve the same document');
  if(!preview)assert(!/noindex/i.test(item.headers.get('x-robots-tag')||''));
}
function checkGame(item){
  const html=item.data.toString();
  assert.match(html,/name="robots" content="noindex"/);
  assert.match(one(tags(html,'meta').filter(m=>m.name==='description').map(m=>m.content),'game description'),/Bug Run.*Manan Negi/);
  assert.equal(tags(html,'h1').length,1);
  assert.match(html,/<h1 id="game-title">Bug Run<\/h1>/);
  assert.match(html,/<canvas id="stage"/);
  for(const image of tags(html,'img'))assert('alt' in image);
}
for(const path of ['/game','/arcade'])checkGame(await read(path));
for(const redirect of config.redirects){
  const r=await read(redirect.source,308);
  assert.equal(new URL(r.headers.get('location'),origin).pathname,redirect.destination);
}
const missing=await read('/random-invalid-page',404);
if(base)checkGame(missing);
const robots=await read('/robots.txt'),sitemap=await read('/sitemap.xml');
mime(robots,/^text\/plain(?:;|$)/);mime(sitemap,/^application\/xml(?:;|$)/);
assert.equal(robots.data.toString().trim(),'User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml');
// Strict grammar for this generator's XML subset, including the namespace and closing tags.
const xml=sitemap.data.toString().trim();
assert.match(xml,/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">(?:\s*<url><loc>https:\/\/manannegi\.in\/[a-z]*<\/loc><\/url>)+\s*<\/urlset>$/);
const locations=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(locations,[origin+'/',origin+'/myprofile']);
for(const loc of locations)await read(new URL(loc).pathname);
const entries=JSON.parse((await read('/gallery.js')).data.toString().split('window.journeyPhotos = ')[1].trim().slice(0,-1));
assert.deepEqual(entries,JSON.parse(JSON.stringify(photos)),'Journey manifest');
for(const entry of entries){
  if(!entry.caption)console.warn('Review alternative text for new Journey photo:',entry.src);
  assets.add('/'+entry.src);
}
for(const path of assets){
  const item=await read(path);
  if(path.endsWith('.css'))for(const match of item.data.toString().matchAll(/url\(['"]?(assets\/[^'")]+)/g))assets.add('/'+match[1]);
}
const card=await read('/assets/manan-negi-portfolio.jpg');
mime(card,/^image\/jpeg/);
const sof=card.data.indexOf(Buffer.from([255,192]));
assert(sof>0&&card.data.readUInt16BE(sof+5)===630&&card.data.readUInt16BE(sof+7)===1200,'Preview JPEG dimensions');
const icon=(await read('/assets/apple-touch-icon.png')).data;
assert.equal(icon.readUInt32BE(16),180);assert.equal(icon.readUInt32BE(20),180);
console.log('SEO checks passed',base||'local dist with Vercel route model',preview?'preview':'production',cache.size,'paths');
