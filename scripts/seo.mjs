import { profiles } from './profiles.mjs';

export const origin = 'https://manannegi.in';
export const name = 'Manan Negi';
const role = 'Data Analyst & Automation Developer';
const card = origin + '/assets/manan-negi-portfolio.jpg';
const cardAlt = name + ', ' + role + ', with an illustration of his coding desk';
export const pages = [
  {
    file: 'index.html', path: '/',
    title: name + ' | ' + role,
    description: "Explore Manan Negi's portfolio featuring Power BI dashboards, Python and SQL data analytics, workflow automation, AI applications and interactive projects."
  },
  {
    file: 'profile.html', path: '/myprofile',
    title: name + ' | Professional Profile, Power BI & Automation',
    description: "Read Manan Negi's professional profile and explore his skills in Power BI, SQL, Python, ETL and Power Automate through three interactive business demos."
  }
];
const id = suffix => ({ '@id': origin + '/#' + suffix });
const person = {
  '@type':'Person', ...id('person'), name, givenName:'Manan', familyName:'Negi',
  url:origin+'/', jobTitle:role,
  description:'Manan Negi builds interactive dashboards, automates business workflows and develops AI applications.',
  knowsAbout:['Data analytics','Business intelligence','Power BI','Data visualization','Dashboard development','SQL','Python','ETL','Power Automate','Workflow automation','AI applications'],
  mainEntityOfPage:{'@id':origin+'/myprofile#webpage'},
  sameAs:profiles.map(profile=>profile.url)
};
const works = [
  ['margin-monitor','Margin Monitor','Power BI dashboard concept exploring sales, costs and gross margin on sample data.'],
  ['approval-flow','Approval Flow','Interactive workflow concept for routing expense requests and checking receipts.'],
  ['ask-sales','Ask Sales','Guided Q&A prototype using local calculations on sample sales data.']
].map(([slug,name,description])=>({
  '@type':'CreativeWork', ...id(slug), name, description, creator:id('person'), url:origin+'/work'
}));

export function graph(page,portrait) {
  const profile=page.path==='/myprofile', url=origin+page.path;
  const website={'@type':'WebSite', ...id('website'),name,alternateName:'Manan Negi Portfolio',url:origin+'/',inLanguage:'en',publisher:id('person')};
  const current={
    '@type':profile?'ProfilePage':'WebPage','@id':url+'#webpage',url,
    name:page.title,description:page.description,inLanguage:'en',
    isPartOf:id('website'),about:id('person'),mainEntity:id('person'),author:id('person'),
    mentions:works.map(work=>({'@id':work['@id']}))
  };
  // The illustrated gaming scene is on the homepage. It isn't a portrait or headshot.
  const image={'@type':'ImageObject',...id('illustration'),contentUrl:origin+'/assets/solo.webp',
    width:1804,height:872,caption:'Manan unwinding with a racing game beside his code editor'};
  if(!profile)current.image=id('illustration');
  const identity={...person}, images=profile?[]:[image];
  if(portrait){
    identity.image=id('portrait');
    images.push({'@type':'ImageObject',...id('portrait'),contentUrl:origin+'/'+portrait.src,
      width:1440,height:1920,caption:portrait.caption});
  }
  return {'@context':'https://schema.org','@graph':[identity,website,current,...works,...images]};
}

const escape = s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function head(page,preview,portrait) {
  const {title,description,path}=page,url=origin+path;
  const meta={
    description,author:name,'application-name':name+' Portfolio',
    robots:preview?'noindex, nofollow':'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    'og:title':title,'og:description':description,'og:url':url,'og:site_name':name,
    'og:type':path==='/'?'website':'profile','og:image':card,'og:image:type':'image/jpeg',
    'og:image:width':'1200','og:image:height':'630','og:image:alt':cardAlt,
    'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,
    'twitter:image':card,'twitter:image:alt':cardAlt
  };
  if(!preview&&path==='/')for(const [key,value] of [
    ['google-site-verification',process.env.GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01',process.env.BING_SITE_VERIFICATION]
  ])if(value){
    if(!/^[a-zA-Z0-9_-]+$/.test(value))throw Error('Supply only the public verification value for '+key);
    meta[key]=value;
  }
  return [
    '<title>'+escape(title)+'</title>',
    '<link rel="canonical" href="'+url+'">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">',
    ...Object.entries(meta).map(([key,value])=>'<meta '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escape(value)+'">'),
    '<script type="application/ld+json">'+JSON.stringify(graph(page,portrait)).replaceAll('<','\\u003c')+'</script>'
  ].join('\n');
}

export const robots='User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n';
export const sitemap=['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(page=>'  <url><loc>'+origin+page.path+'</loc></url>'),
  '</urlset>',''].join('\n');
