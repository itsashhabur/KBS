'use strict';
const menuButton=document.querySelector('.menu');
const menu=document.querySelector('#menu');
function setMenu(open){menuButton.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open);}
if(menuButton&&menu){
  menuButton.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true'));
  menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){setMenu(false);menuButton.focus();}});
  matchMedia('(max-width:680px)').addEventListener('change',()=>setMenu(false));
}
const form=document.querySelector('#requestForm');
if(form){
  const choice=form.elements.namedItem('service');
  const requiredDate=form.elements.namedItem('date');
  const d=new Date();
  requiredDate.min=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const hint=document.querySelector('#quoteHint');
  const details=form.elements.namedItem('message');
  const name=form.elements.namedItem('name');
  const originalHint=hint.textContent;
  const tips={dtf:'Include garment colours, size breakdown, print placement and design.',sublimation:'Include the product type, quantities, print size and design or photograph.',gifts:'Include the item, occasion, idea or personalisation.',cctv:'Include your locality, the areas you want covered and whether there is an existing setup.',repairs:'Include the model and symptoms, or the upgrade you need. Do not include passwords.'};
  function setHint(){hint.textContent=tips[choice.value]||originalHint;}
  const requested=new URLSearchParams(location.search).get('service');
  if([...choice.options].some(o=>o.value===requested))choice.value=requested;
  setHint();
  choice.addEventListener('change',setHint);
  const preview=document.querySelector('#messagePreview');
  const waSend=document.querySelector('#waSend');
  const reviewButton=form.querySelector('button[type=submit]');
  const edit=document.querySelector('#editMessage');
  const qty=form.elements.namedItem('quantity');
  for(const field of [name,details])field.addEventListener('input',()=>field.setCustomValidity(''));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    for(const f of [name,details]){
      f.setCustomValidity(f.value.trim()?'':'Please enter a value.');
      if(!f.reportValidity())return;
    }
    const lines=['Hello KBS Computer!','Name: '+name.value.trim(),'Service: '+choice.selectedOptions[0].text];
    if(qty.value)lines.push('Quantity: '+qty.value);
    if(requiredDate.value)lines.push('Needed by: '+requiredDate.value);
    lines.push('Requirements: '+details.value.trim());
    const message=lines.join('\n');
    document.querySelector('#messageText').textContent=message;
    waSend.href='https://wa.me/918641904526?text='+encodeURIComponent(message);
    preview.hidden=false;waSend.focus();
  });
  form.addEventListener('input',()=>{preview.hidden=true;});
  edit.addEventListener('click',()=>{preview.hidden=true;reviewButton.focus();});
}
const filters=document.querySelector('.filters');
if(filters){
  filters.hidden=false;
  const cards=[...document.querySelectorAll('[data-example]')];
  filters.addEventListener('click',event=>{
    const button=event.target.closest('button[data-filter]');if(!button)return;
    const filter=button.dataset.filter;
    for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    for(const card of cards)card.hidden=filter!=='all'&&card.dataset.example!==filter;
    const n=cards.filter(c=>!c.hidden).length;
    document.querySelector('#filterStatus').textContent=n+' example'+(n===1?'':'s')+' shown.';
  });
}

const finder=document.querySelector('.finder');
if(finder){
 const items={
  dtf:['DTF Printing','Good for graphic T-shirts, hoodies and teamwear. Have your artwork and sizes ready.','Get a DTF quote'],
  sublimation:['Sublimation & Printing','Ask about printed mugs, ID cards and badges. Share your artwork, quantity and product type.','Get a printing quote'],
  gifts:['Customised Gifts','Tell us the occasion and the item you want personalised, such as a bottle, cushion or keyring.','Get a gift quote'],
  cctv:['CCTV Solutions','Tell us your locality and which indoor or outdoor areas you want covered.','Get a CCTV quote'],
  repairs:['Computer Sales & Repairs','Share the device model, the issue or the upgrade you need. Do not send passwords.','Get a computer quote']
 };
 finder.addEventListener('click',event=>{
  const btn=event.target.closest('button[data-pick]');
  if(!btn||!finder.contains(btn)||!Object.hasOwn(items,btn.dataset.pick))return;
  const id=btn.dataset.pick,[title,copy,action]=items[id];
  for(const x of finder.querySelectorAll('button[data-pick]'))x.setAttribute('aria-pressed',String(btn===x));
  finder.querySelector('#finder-title').textContent=title;
  finder.querySelector('#finder-copy').textContent=copy;
  const primary=finder.querySelector('#finder-quote');primary.href='quote.html?service='+id;primary.textContent=action;
  finder.querySelector('#finder-details').href=id+'.html';
  const result=finder.querySelector('.finder-result');result.classList.remove('in-view');requestAnimationFrame(()=>result.classList.add('in-view'));
 });
}
const photoDialog=document.querySelector('#photoDialog');
if(photoDialog&&typeof photoDialog.showModal==='function'){
 const zoom=document.querySelector('#zoomImage');
 let trigger;
 document.querySelectorAll('.zoom-target').forEach(a=>a.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  trigger=a;
  zoom.src=a.href;zoom.alt=a.querySelector('img').alt;
  photoDialog.querySelector('#photoTitle').textContent=zoom.alt;
  photoDialog.showModal();
 }));
 photoDialog.addEventListener('close',()=>{if(trigger)trigger.focus();});
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduced.matches){
 const indicator=document.querySelector('.scroll-meter');
 if(indicator){
  let queued=false;
  function setProgress(){
   queued=false;
   const scrollable=document.documentElement.scrollHeight-innerHeight;
   const progress=scrollable>0?Math.max(0,Math.min(1,scrollY/scrollable)):0;
   indicator.style.setProperty('--progress',String(progress));
  }
  function queueProgress(){if(!queued){queued=true;requestAnimationFrame(setProgress);}}
  addEventListener('scroll',queueProgress,{passive:true});
  addEventListener('resize',queueProgress,{passive:true});
  setProgress();
 }
 if('IntersectionObserver' in window){
  const motionObserver=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('in-view');motionObserver.unobserve(entry.target);}
  },{threshold:.12});
  document.querySelectorAll('.finder,.print-card,.workflow-grid li,.card,.studio-tech .wrap,.mini-grid article,.action-panel').forEach(el=>motionObserver.observe(el));
 }
}
