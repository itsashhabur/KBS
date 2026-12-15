(() => {
'use strict';
const products = Object.freeze({
 tee:['DTF Printing','dtf','T-shirts','Include garment colours, sizes and where the design goes.'],
 hoodie:['DTF Printing','dtf','Hoodies','Include garment colours, sizes and where the design goes.'],
 team:['DTF Printing','dtf','Teamwear','List sizes and any individual names or numbers.'],
 mug:['Sublimation & Printing','sublimation','Mugs','Mention if each mug needs different text or a different photo.'],
 ids:['Sublimation & Printing','sublimation','ID cards','Mention whether designs are identical or vary by person. Do not include personal data here.'],
 badges:['Sublimation & Printing','sublimation','Badges','Mention approximate size and any design variations.'],
 bottle:['Customised Gifts','gifts','Bottles','Describe the name, artwork or occasion.'],
 cushion:['Customised Gifts','gifts','Cushions','Describe the photo or artwork and approximate size.'],
 keyring:['Customised Gifts','gifts','Keyrings','Mention individual names or design variations.']
});
const artLabels = {ready:'Artwork ready',idea:'I have an idea',help:'I need help preparing it'};
const lookup=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key)?obj[key]:null;
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const visual=document.querySelector('#print-proof');
const motion=visual?.querySelector('.studio-motion');
if(motion){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 motion.hidden=reduced.matches;
 motion.addEventListener('click',()=>{
  const off=visual.dataset.motion!=='off';
  visual.dataset.motion=off?'off':'on';
  motion.textContent=off?'Play animation':'Pause animation';
 });
 reduced.addEventListener('change',e=>{motion.hidden=e.matches;});
}
const plan=document.querySelector('#studio-plan-form');
if(plan){
 const summary=document.querySelector('#studio-plan-summary');
 plan.elements.namedItem('due').min=today();
 const update=()=>{
  const item=lookup(products,plan.elements.namedItem('product').value);
  const quantity=plan.elements.namedItem('qty');
  summary.textContent=[item[0],quantity.value&&quantity.validity.valid?quantity.value+' units':'',item[3]].filter(Boolean).join(' · ');
 };
 update();summary.hidden=false;
 plan.addEventListener('input',update);
}
const quote=document.querySelector('#requestForm');
if(quote){
 const params=new URLSearchParams(location.search);
 const item=lookup(products,params.get('product'));
 if(item){
  const control=quote.elements.namedItem('service');
  control.value=item[1];control.dispatchEvent(new Event('change'));
  const details=quote.elements.namedItem('message');
  const qty=params.get('qty')??'';
  if(/^[1-9][0-9]{0,5}$/.test(qty)&&Number(qty)<=100000)quote.elements.namedItem('quantity').value=qty;
  const due=params.get('due')??'';
  if(/^\d{4}-\d{2}-\d{2}$/.test(due)&&due>=today())quote.elements.namedItem('date').value=due;
  const art=lookup(artLabels,params.get('art'));
  details.value='Product: '+item[2]+(art?'\nArtwork: '+art:'');
  details.setAttribute('aria-describedby','studio-brief-help');
  const p=document.querySelector('#studio-brief-help');
  p.textContent='Print brief added. '+item[3];
  p.hidden=false;
 }
}
})();
