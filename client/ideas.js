(()=>{
 const get=id=>document.getElementById(id);
 const form=get('idea-form'),field=form.querySelector('textarea'),list=get('ideas'),status=get('feed-status'),older=get('older'),post=get('post-status');
 const api='/api/suggestions';
 let pending=0;
 field.oninput=()=>{get('char-count').textContent=field.value.length+' / 500'};
 async function request(url,options){
  const res=await fetch(url,{signal:AbortSignal.timeout(12000),...options});
  if(!res.headers.get('content-type')?.includes('application/json'))throw Error('The board is offline. Try again later.');
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'Please try again.');
  return data;
 }
 async function load(append=false){
  const seq=++pending;
  const before=append?list.lastElementChild?.dataset.id:null;
  older.disabled=true;
  try{
   const data=await request(api+(before?'?before='+before:''));
   if(seq!==pending)return;
   if(!append)list.replaceChildren();
   for(const item of data.items){
    const li=document.createElement('li'),date=document.createElement('time'),text=document.createElement('p');
    li.dataset.id=item.id;
    const when=new Date(item.created*1000);
    date.dateTime=when.toISOString(); date.textContent=when.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
    text.textContent=item.message;li.append(date,text);list.append(li);
   }
   older.hidden=!data.more;
   status.textContent=list.childElementCount?'':'No suggestions yet. Share the first idea!';
   if(!append)list.scrollTop=0;
  }catch(err){if(seq===pending)status.textContent='Cannot load suggestions. Tap Refresh to retry.'}
  finally{if(seq===pending)older.disabled=false}
 }
 form.onsubmit=async ev=>{
  ev.preventDefault();
  if(!field.value.trim()){post.textContent='Write an idea first.';return}
  const submit=form.querySelector('button');submit.disabled=true;field.readOnly=true;
  post.textContent='Posting…';
  try{
   await request(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:field.value})});
   form.reset();field.oninput();post.textContent='Your suggestion is on the board.';await load();
  }catch(err){post.textContent=err.message}
  finally{submit.disabled=false;field.readOnly=false}
 };
 older.onclick=()=>load(true);
 get('refresh-ideas').onclick=()=>load();
 load();
})();
