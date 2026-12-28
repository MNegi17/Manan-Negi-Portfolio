'use strict';
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const home=$('#home'), stage=$('.stage'), menu=$('#menu'), panel=$('#panel');
const work=$('#work'),view=$('.hero'),swap=$('#swap'),menuButton=$('#menuButton');
const clamp=x=>Math.min(1,Math.max(0,x));
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog')===panel?closePanel():b.closest('dialog').close());
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
all('.skills details').forEach(d=>d.addEventListener('toggle',()=>{
 if(d.open)all('.skills details').forEach(other=>{if(other!==d)other.open=false});
}));
$('#copy').onclick=async()=>{
 const address=$('.address a');
 try{await navigator.clipboard.writeText(address.textContent);$('#notice').textContent='Copied!'}
 catch{const range=document.createRange();range.selectNodeContents(address);getSelection().removeAllRanges();getSelection().addRange(range);$('#notice').textContent='Email selected'}
 setTimeout(()=>$('#notice').textContent='',2300);
};

// Both sales demos use the same fictional ledger. Each pair is revenue and cost in thousands of rupees.
const ledger={
 North:[[120,81],[140,91],[138,91],[160,108],[170,120],[187,139]],
 South:[[86,62],[105,74],[119,83],[135,94],[157,110],[165,105]],
 West:[[98,76],[108,78],[121,89],[130,91],[133,95],[148,102]]
};
const regions=Object.keys(ledger),months=['Jan','Feb','Mar','Apr','May','Jun'];
const rupees=n=>'₹'+(n*1000).toLocaleString('en-IN');
function series(region){
 return months.map((_,i)=>(ledger[region]?[region]:regions).reduce(([r,c],name)=>[r+ledger[name][i][0],c+ledger[name][i][1]],[0,0]));
}
function totals(rows){return rows.reduce(([r,c],[a,b])=>[r+a,c+b],[0,0])}
function margin([r,c]){return 100*(r-c)/r}
all('.bars i').forEach((el,j)=>el.style.setProperty('--bar',series()[j][0]/5+'%'));
$('.mini-title').firstChild.textContent='Sales · Margin ';
const cases=[
 ['Margin Monitor','Business intelligence','Revenue is up. Is profit keeping pace? Compare monthly gross margins, then filter by region to find where costs grew faster than sales.','This browser demo uses six months of sample revenue and cost data. Gross margin is revenue minus cost, divided by revenue. In Power BI, I would use a measure over the filtered totals so each region is weighted by its sales.'],
 ['Approval Flow','Automation','Who should review an expense? Try sending one through a simple approval policy, with or without its receipt.','A missing receipt sends the request back. With a receipt, amounts up to ₹5,000 are eligible for automatic approval. Larger requests go to a manager up to ₹25,000, then to finance. These are sample rules simulated locally. No request is sent.'],
 ['Ask Sales','AI interface','Choose a question and check the numbers behind the answer. This is a guided prototype with local calculations, without a connected language model.','Each preset question maps to a calculation on the same sales records as Margin Monitor. An AI implementation could map free text to approved questions while keeping the calculation and supporting records visible.'],
 ['Data Cleanup','Lab','Paste a small comma-separated list with a header, or use the sample. This tool trims surrounding spaces, skips blank lines and removes identical rows.','Rows are compared after trimming. Capitalization and row order are preserved. This demo supports simple, unquoted fields with the same number of columns per line. All processing happens in your browser.']
];
const tools=[
 '<label for="region">Sales region</label><select id="region"><option>All regions</option>'+regions.map(n=>'<option>'+n+'</option>').join('')+'</select><output id="report" aria-live="polite"></output>',
 '<form id="expense"><label for="amount">Expense in rupees</label><input id="amount" type="number" value="12500" min="1" max="10000000" required><label><input type="checkbox" id="receipt" checked>Receipt attached</label><button class="pill">Run workflow →</button></form><output id="route" aria-live="polite"></output>',
 '<div class="chips">'+['Top sales region?','Best month for margin?','What changed in June?'].map(q=>'<button>'+q+'</button>').join('')+'</div><output id="answer" aria-live="polite"></output>',
 '<label for="clean-input">Input data</label><textarea id="clean-input" maxlength="15000" rows="6" spellcheck="false">ID, Region, Sales\n01, North, 120\n02,South, 86\n01,North,120\n\n03, West,98</textarea><button class="pill" id="clean">Clean rows →</button><output id="result" aria-live="polite"></output><pre id="csv" hidden></pre><button id="download" hidden>Download cleaned CSV ↓</button>'
];
function openDemo(i,source){
 const [name,cat,brief,method]=cases[i];
 $('#category').textContent=cat+(i===3?'':' / Sample data');
 $('.content').innerHTML='<h2 id="panel-title">'+name+'</h2><p>'+brief+'</p><div class="demo">'+tools[i]+'</div><details><summary>How it works</summary><p>'+method+'</p></details><button class="next">Next · '+cases[(i+1)%4][0]+' →</button>';
 $('.next').onclick=()=>openDemo((i+1)%4);
 if(i===0){
  const region=$('#region');
  region.onchange=()=>{
   const rows=series(region.value),[r,c]=totals(rows);
   $('#report').innerHTML='<span class="metric">'+margin([r,c]).toFixed(1)+'%</span> gross margin<div class="plot">'+rows.map((row,j)=>'<div style="height:'+margin(row)*2.35+'%"><span>'+margin(row).toFixed(1)+'%</span><b>'+months[j]+'</b></div>').join('')+'</div><p>Sales '+rupees(r)+' · Gross profit '+rupees(r-c)+'</p>'+['Overall margin rose from May to June. Select North to find the region where sales rose but profit fell.','In June, sales grew by ₹17,000 while costs rose by ₹19,000. Gross profit fell by ₹2,000.','South earned ₹60,000 in June, its highest gross profit this period.','From January to June, gross profit more than doubled, from ₹22,000 to ₹46,000.'][region.selectedIndex];
  };region.onchange();
 }else if(i===1){
  $('#expense').onsubmit=e=>{
   e.preventDefault();const amount=$('#amount').valueAsNumber,receipt=$('#receipt').checked;
   const steps=['Submitted',receipt?'Receipt found':'Missing receipt',!receipt?'Return to sender':amount<=5000?'Approved':amount<=25000?'Manager review':'Finance review'];
   $('#route').innerHTML='<span class="flow">'+steps.map((s,n)=>'<b style="animation-delay:'+n*.24+'s">'+s+'</b>').join(' → ')+'</span>';
  };
  $('#expense').oninput=()=>$('#route').replaceChildren();
 }else if(i===2){
  const rows=series(),ranking=regions.map(n=>[n,totals(ledger[n])[0]]).sort((a,b)=>b[1]-a[1]);
  const top=rows.map(margin).indexOf(Math.max(...rows.map(margin)));
  const answers=[
   ranking[0][0]+' led with '+rupees(ranking[0][1])+' in sales.\n\nJanuary–June totals\n'+ranking.map(([n,r])=>n+'  ·  '+rupees(r)).join('\n'),
   months[top]+' had the highest gross margin at '+margin(rows[top]).toFixed(1)+'%.\n\nSales were '+rupees(rows[top][0])+' and costs were '+rupees(rows[top][1])+'.',
   'Sales grew by '+rupees(rows[5][0]-rows[4][0])+'. Gross margin moved from '+margin(rows[4]).toFixed(1)+'% to '+margin(rows[5]).toFixed(1)+'%.\n\n'+[4,5].map(j=>months[j]+'  ·  '+rupees(rows[j][0])+' sales, '+rupees(rows[j][1])+' costs').join('\n')
  ];
  const chips=all('.chips button');
  chips.forEach((b,j)=>b.onclick=()=>{chips.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));$('#answer').textContent=answers[j]});
  chips[0].click();
 }else{
  const field=$('#clean-input'),out=$('#result'),csv=$('#csv'),download=$('#download');
  field.oninput=()=>{out.textContent='';csv.hidden=download.hidden=true;csv.textContent=''};
  $('#clean').onclick=()=>{
   field.oninput();
   const lines=field.value.trim().split(/\r?\n/).filter(s=>s.trim()).map(line=>line.split(',').map(s=>s.trim()));
   if(lines.length<2||lines.some(r=>r.length!==lines[0].length)||field.value.includes('"')){
    out.textContent='Use a header and at least one row. Check for uneven columns or quoted fields.';return;
   }
   const header=lines.shift(),unique=[...new Set(lines.map(r=>r.join(',')))];
   out.textContent=unique.length+' rows kept · '+(lines.length-unique.length)+' duplicates removed';
   csv.textContent=[header.join(','),...unique].join('\n');csv.hidden=false;
   download.hidden=[header,...lines].some(r=>r.some(cell=>/^[=+@-]/.test(cell)));
   if(download.hidden)out.textContent+=' · Export disabled for formula-like values.';
  };
  download.onclick=()=>{
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv.textContent],{type:'text/csv'}));link.download='cleaned.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
 }
 showPanel(source);
}
function closePanel(){if(window.Motion?.closePanel)Motion.closePanel();else panel.close()}
function showPanel(source){
 if(window.Motion?.showPanel)return Motion.showPanel(source);
 if(!panel.open)panel.showModal();panel.scrollTop=0;$('#panel .close').focus({preventScroll:true})
}
all('[data-demo]').forEach(b=>b.onclick=()=>openDemo(+b.dataset.demo,b));
$('#brief').onclick=()=>{
 $('#category').textContent='Contact Manan';
 $('.content').replaceChildren($('#contact-form').content.cloneNode(true));
 const form=$('#mail'),actions=$('.draft-actions'),status=$('#draft-status'),fallback=$('#draft-text');
 const recipient=$('.content a[href^="mailto:"]').getAttribute('href').slice(7);
 if(matchMedia('(pointer:coarse)').matches)actions.prepend(actions.querySelector('[value="app"]'));
 form.oninput=()=>{status.textContent='';fallback.hidden=true;fallback.value=''};
 form.onsubmit=async e=>{
  e.preventDefault();
  const method=e.submitter?.value||actions.firstElementChild.value;
  const subject=$('#subject').value.trim(),body=$('#note').value.trim()+'\n\n'+$('#sender').value.trim();
  if(method==='gmail'){
   const query=new URLSearchParams({view:'cm',fs:'1',to:recipient,su:subject,body});
   window.open('https://mail.google.com/mail/?'+query,'_blank','noopener,noreferrer');
  }else if(method==='app'){
   location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  }else{
   const draft='To: '+recipient+'\nSubject: '+subject+'\n\n'+body;
   try{
    await navigator.clipboard.writeText(draft);
    status.textContent='Draft copied. Paste it into your email app to send.';
   }catch{
    status.textContent='Select and copy your draft below.';
    fallback.value=draft;fallback.hidden=false;fallback.focus();fallback.select();
   }
  }
 };
 showPanel();
};
const cinema=$('#cinema'),screenEl=$('#screen');
let reelIndex=0,cycle,paused;
function showSlide(index){
 clearTimeout(cycle);
 reelIndex=(index+3)%3;
 screenEl.replaceChildren();
 const demo=all('.projects .poster')[reelIndex].cloneNode(true);demo.removeAttribute('style');
 demo.disabled=true;demo.removeAttribute('data-demo');demo.setAttribute('aria-hidden','true');
 const caption=document.createElement('div');
 caption.innerHTML='<p>0'+(reelIndex+1)+' / 03 &nbsp; · &nbsp; SAMPLE DATA</p><h2>'+cases[reelIndex][0]+'</h2><p>'+cases[reelIndex][2]+'</p>';
 screenEl.append(demo,caption);
 $('#hold').textContent=paused?'Play':'Pause';
 if(!paused)cycle=setTimeout(()=>showSlide(reelIndex+1),4800);
}
$('#reel').onclick=()=>{paused=reduced.matches;cinema.showModal();showSlide(0)};
$('#prev').onclick=()=>showSlide(reelIndex-1);
$('#forward').onclick=()=>showSlide(reelIndex+1);
$('#hold').onclick=()=>{paused=!paused;clearTimeout(cycle);if(!paused)cycle=setTimeout(()=>showSlide(reelIndex+1),4800);$('#hold').textContent=paused?'Play':'Pause'};
cinema.onclose=()=>clearTimeout(cycle);
$('#tryDemo').onclick=()=>{cinema.close();openDemo(reelIndex)};


