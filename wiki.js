const find = selector => document.querySelector(selector);
const dialog = find('dialog');
const spin = find('.spin');
const desk = find('.desk');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const names = {mace:'Cake Smasher', golden:'Golden Apple', web:'Cobweb', egg:'Dragon Egg', rod:'Breeze Rod', ingot:'Netherite Ingot', gold:'Gold Ingot', apple:'Apple', string:'String'};
const recipes = {
  mace:{layout:'IRIRERIRI', materials:{I:'ingot',R:'rod',E:'egg'},enchants:['Density III','Breach II','Wind Burst II','Unbreaking III','Mending'],method:'Place the Dragon Egg in the center. Fill the corners with Netherite Ingots and the four remaining slots with Breeze Rods.'},
  golden:{layout:' G GAG G ',materials:{G:'gold',A:'apple'},method:'Place an Apple in the center. Put Gold Ingots above, below, left and right of it. Leave all four corners empty.'},
  web:{layout:'S S S S S',materials:{S:'string'},method:'Make an X with five pieces of String. Fill the center and all four corners.'}
};
const urlFor = id => './items/'+id+(id==='gold'?'.png':'.webp');
const icon = id => '<img src="'+urlFor(id)+'" alt="'+names[id]+'">';
const slot = (id,qty=1) => id ? '<div class="slot" tabindex="0" data-name="'+names[id]+'"><i></i>'+icon(id)+(qty>1?'<sub>'+qty+'</sub>':'')+'</div>' : '<div class="slot"><i></i></div>';
// Pixel lettering stays sharp at phone and desktop sizes.
const letters = {
 C:[15,16,16,16,16,16,15],h:[16,16,30,17,17,17,17],r:[0,0,22,25,16,16,16],i:[4,0,4,4,4,4,4],s:[0,0,15,16,14,1,30],t:[8,8,30,8,8,8,7],m:[0,0,26,21,21,17,17],a:[0,0,14,1,15,17,15],f:[6,8,30,8,8,8,8],n:[0,0,30,17,17,17,17],g:[0,0,15,17,17,15,1,14],I:[14,4,4,4,4,4,14],v:[0,0,17,17,17,10,4],e:[0,0,14,17,31,16,15],o:[0,0,14,17,17,17,14],y:[0,0,17,17,17,15,1,14]
};
for(const title of document.querySelectorAll('.craft h3')){
  const label=title.textContent, main=title.classList.contains('frostTitle');
  let x=0,d='';
  for(const c of label){
    (letters[c]||[]).forEach((row,y)=>{
      for(let j=0;j<5;j++)if(row&(16>>j))d+='M'+(x+j-(c==='i'?2:0))+' '+y+'h1v1h-1z';
    });
    x+=c==='i'?2:c===' '?4:6;
  }
  title.setAttribute('aria-label',label);
  title.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+x+' 8" shape-rendering="crispEdges"><defs><linearGradient id="winterText'+main+'"><stop stop-color="#368cff"/><stop offset="1" stop-color="#c1f5ff"/></linearGradient></defs><path fill="'+(main?'url(#winterTexttrue)':'#23445e')+'" d="'+d+'"/></svg>';
}
find('.bag').innerHTML=slot().repeat(27);
function fillRecipe(key){
  const r=recipes[key];
  dialog.dataset.key=key;
  spin.src=urlFor(key);
  find('#itemName').textContent=names[key];
  find('#enchants').innerHTML=(r.enchants||[]).map(label=>'<div>'+label+'</div>').join('');
  find('#method').textContent=r.method;
  find('#nerf').innerHTML=key==='mace'?find('.notes .changes').outerHTML:'';
  find('.grid').innerHTML=[...r.layout].map(c=>slot(r.materials[c])).join('');
  find('.result').innerHTML=slot(key);
  const ingredients=Object.entries(r.materials).map(([c,id])=>[id,r.layout.split(c).length-1]);
  find('.hotbar').innerHTML=ingredients.map(([id,n])=>slot(id,n)).join('')+slot().repeat(9-ingredients.length);
  find('#needs').innerHTML=ingredients.map(([id,n])=>'<li>'+icon(id)+n+' × '+names[id]+'</li>').join('');
}
let run=0;
function resetAnimations(){
  run++;
  dialog.getAnimations({subtree:true}).filter(a=>!a.animationName).forEach(a=>a.cancel());
}
function craft(delay=0){
  if(reduced.matches)return;
  const pieces=dialog.querySelectorAll('.grid img');
  pieces.forEach((img,i)=>{
    const from=find('.hotbar img[alt="'+img.alt+'"]').getBoundingClientRect();
    const to=img.getBoundingClientRect();
    img.animate([{transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale(.5)',opacity:0},{opacity:1,offset:.35},{transform:'none',opacity:1}],{duration:820,delay:delay+i*112,easing:'cubic-bezier(.22,.7,.25,1)',fill:'backwards'});
  });
  find('.result img').animate([{opacity:0,transform:'scale(.1) rotate(-35deg)'},{opacity:1,transform:'scale(1.09)',filter:'drop-shadow(0 0 15px gold)'},{opacity:1,transform:'none'}],{duration:950,easing:"cubic-bezier(.25,.65,.25,1)",delay:delay+pieces.length*112+510,fill:'backwards'});
}
async function inspectItem(button){
  resetAnimations();
  const ticket=run;
  const key=button.dataset.item;
  const rect=(button.querySelector('img')||button.closest('article').querySelector('img')).getBoundingClientRect();
  fillRecipe(key);
  dialog.showModal();
  dialog.scrollTop=0;
  if(reduced.matches)return;
  desk.inert=true;
  desk.style.opacity=0;
  const large=key==='mace';
  const w=spin.offsetWidth;
  const x=innerWidth/2-w/2,y=innerHeight/2-w/2;
  const duration=large?2200:1150;
  const startX=rect.x+rect.width/2-w/2,startY=rect.y+rect.height/2-w/2;
  const frames=Array.from({length:101},(_,i)=>{
    const t=i/100, smooth=p=>p*p*(3-2*p), move=smooth(Math.min(1,t/.72));
    const scale=rect.width/w+(Math.max(innerWidth,innerHeight)*1.48/w-rect.width/w)*Math.pow(t,3.3);
    return {transform:'translate3d('+(startX+(x-startX)*move)+'px,'+(startY+(y-startY)*move)+'px,0) rotate('+(large?720*smooth(t):0)+'deg) scale('+scale+')',opacity:1-smooth(Math.max(0,(t-.68)/.32))};
  });
  const flight=spin.animate(frames,{duration});
  desk.style.opacity=1;
  for(const [i,panel] of [...desk.children].entries())panel.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{delay:duration*.79+i*130,duration:950,easing:'cubic-bezier(.22,.7,.25,1)',fill:'backwards'});
  craft(duration*.8+400);
  await flight.finished.catch(()=>{});
  if(ticket===run)desk.inert=false;
}
document.querySelectorAll('button[data-item]').forEach(button=>button.onclick=()=>inspectItem(button));
function closeRecipe(){
  if(reduced.matches)return dialog.close();
  dialog.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease-in'}).finished.then(()=>dialog.close()).catch(()=>{});
}
find('.exit').onclick=closeRecipe;
dialog.oncancel=e=>{e.preventDefault();closeRecipe()};
dialog.onclose=()=>{resetAnimations();desk.inert=false;desk.style.opacity=1};
find('.again').onclick=()=>{resetAnimations();craft()};
