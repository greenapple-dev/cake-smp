(()=>{
 const form=document.querySelector('#idea-form'),field=form.querySelector('textarea');
 field.oninput=()=>document.querySelector('#char-count').textContent=field.value.length+' / 500';
 form.onsubmit=e=>{
  e.preventDefault();
  const body=field.value.trim();
  if(!body)return field.focus();
  const url=new URL('https://github.com/greenapple-dev/cake-smp/issues/new');
  url.searchParams.set('title','Suggestion: '+body.split('\n')[0].slice(0,70));
  url.searchParams.set('body',body);
  location.assign(url.href);
 };
})();
