function json(value,status=200){
 return Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname!='/api/suggestions'){if(url.pathname==='/')url.pathname='/index.html';return env.ASSETS.fetch(new Request(url,request));}
  const db=env.DB;
  try{
   if(request.method==='GET'){
    const before=Number(url.searchParams.get('before')||Number.MAX_SAFE_INTEGER);
    if(!Number.isSafeInteger(before)||before<1)return json({error:'Invalid page.'},400);
    const {results}=await db.prepare('SELECT id,message,created FROM suggestions WHERE id < ? ORDER BY id DESC LIMIT 21').bind(before).all();
    return json({items:results.slice(0,20),more:results.length>20});
   }
   if(request.method!=='POST')return json({error:'Method not allowed.'},405);
   if(request.headers.get('Sec-Fetch-Site')==='cross-site'||!/^application\/json\b/i.test(request.headers.get('Content-Type')||''))return json({error:'Use the Wiki form.'},403);
   if(Number(request.headers.get('content-length'))>4096)return json({error:'Post too long.'},413);
   const body=await request.json().catch(()=>null);
   const msg=typeof body?.message==='string'?body.message.trim():'';
   if(!msg||msg.length>500||/[\x00-\x08\x0b-\x1f]/.test(msg))return json({error:'Enter a suggestion of up to 500 characters.'},400);
   const row=await db.prepare(`INSERT INTO suggestions(message) SELECT ? WHERE NOT EXISTS
    (SELECT 1 FROM (SELECT message,created FROM suggestions ORDER BY id DESC LIMIT 100) WHERE message=? AND created>unixepoch()-300)
    RETURNING id,message,created`).bind(msg,msg).first();
   if(!row)return json({error:'That suggestion was just posted.'},409);
   return json(row,201);
  }catch{return json({error:'Suggestions are temporarily unavailable. Try again shortly.'},503)}
 }
};
