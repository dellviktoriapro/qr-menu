// Public menus must also respond when an already open cafe is paused.
(function watchCafe(venue){
 const endpoint='https://vppgtrbewgqigfinknex.supabase.co/rest/v1/rpc/rp_menu_features';
 let blocked=false,reading=false;
 async function check(){
  if(document.hidden||reading)return;
  reading=true;
  try{
   const response=await fetch(endpoint,{method:'POST',
    headers:{'Content-Type':'application/json',apikey:'sb_publishable_02aoSyGU3H5SXUbsqwzeow_TyaxYKtq'},
    body:JSON.stringify({venue}),signal:AbortSignal.timeout(10000)});
   if(!response.ok)return;
   const flags=await response.json();
   if(!flags)return;
   if(flags.enabled===false&&!blocked){
    blocked=true;
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    const message=document.createElement('main');
    message.textContent=({ru:'Кафе временно недоступно',vi:'Quán tạm thời không phục vụ'})[document.documentElement.lang]||'Café temporarily unavailable';
    message.style.cssText='position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;text-align:center;background:#192d23;color:#fff5dd;font:600 20px system-ui';
    document.body.append(message);
    for(const child of document.body.children)if(child!==message)child.inert=true;
   }else if(blocked&&flags.enabled===true)location.reload();
   if(!blocked){
    const leads=document.getElementById('publicLeads');
    if(leads){
     for(const b of leads.querySelectorAll('button')){
      const disabled=b.id==='sunsea-online-order'?flags.online===false:flags.booking===false;
      if(disabled)b.style.setProperty('display','none','important');else b.style.removeProperty('display');
     }
     if(!flags.online&&!flags.booking)leads.style.setProperty('display','none','important');
     else leads.style.removeProperty('display');
    }
   }
  }catch{/* Keep the last state on network failure. The server checks every new order. */}
  finally{reading=false}
 }
 check();
 document.addEventListener('visibilitychange',check);
 setInterval(check,30000);
})('__CAFE_SLUG__');
