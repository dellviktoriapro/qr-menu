// Non-table visits share the web-order endpoint. A table QR stays on the signed guest flow.
const remoteKey='chez_online_request';
async function webRpc(method,body){
 const response=await fetch('https://vppgtrbewgqigfinknex.supabase.co/rest/v1/rpc/'+method,{
  method:'POST',headers:{'Content-Type':'application/json',apikey:'sb_publishable_02aoSyGU3H5SXUbsqwzeow_TyaxYKtq'},body:JSON.stringify(body)
 });
 const result=await response.json();
 if(!response.ok)throw Error(result.message||'NETWORK');
 return result;
}
function openRemote(){
 const ru=lang==='ru',vi=lang==='vi';
 const dialog=document.createElement('dialog');
 dialog.style.cssText='box-sizing:border-box;width:min(420px,92vw);padding:20px;background:#211c16;color:#fff7ea;border:1px solid #725737';
 dialog.innerHTML=`<h3>${ru?'Заказать онлайн':vi?'Đặt món trực tuyến':'Order online'}</h3>
 <form><label>${ru?'Телефон для связи':vi?'Số điện thoại':'Phone number'}
 <input type="tel" required autocomplete="tel" placeholder="+84 90 123 45 67" maxlength="25" style="width:100%;box-sizing:border-box;margin:12px 0;padding:12px;font:inherit"></label>
 <p role="status"></p><button type="submit" style="padding:14px;background:#f4b55d;color:#211c16;font-weight:bold">${ru?'Отправить заказ':vi?'Gửi đơn':'Send order'}</button></form>`;
 dialog.addEventListener('cancel',e=>{if(dialog.getAttribute('aria-busy')==='true')e.preventDefault()});
 document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 const input=dialog.querySelector('input'),msg=dialog.querySelector('p'),submit=dialog.querySelector('[type=submit]');
 const previous=JSON.parse(sessionStorage.getItem(remoteKey)||'null');
 if(previous){
  input.value=previous.body.phone;input.readOnly=true;
  submit.textContent=ru?'Повторить отправку предыдущего заказа':'Retry previous order';
 }
 dialog.querySelector('form').onsubmit=async e=>{
  e.preventDefault();
  const phone=input.value.replace(/[ ()-]/g,'');
  if(!/^\+[1-9][0-9]{7,14}$/.test(phone)){msg.textContent=ru?'Укажите телефон с кодом страны':'Include country code (+84)';return}
  submit.disabled=true;
  dialog.setAttribute('aria-busy','true');
  try{
   let request=JSON.parse(sessionStorage.getItem(remoteKey)||'null');
   if(!request){
    const slug='chez-oanh-test',menu=await webRpc('rp_web_menu',{slug});
    const quantities={};
    const items=allCarts().flatMap(([group,contents])=>totals(contents).L.map(l=>{
     const key='chez|'+(Array.isArray(l.it[5])?l.k:l.k.split('|').slice(0,2).join('|'));
     const item=menu?.items?.find(m=>m.key===key&&m.price===l.p);
     if(!item)throw Error('ITEM_OR_PRICE_CHANGED');
     quantities[l.k]=(quantities[l.k]||0)+l.q;
     return {id:item.id,price:l.p,quantity:l.q,note:guestLineOptions.note(lineNotes[notesId(group,l.k)])};
    }));
    request={body:{slug,r:crypto.randomUUID(),channel:'online',phone,items},quantities};
    sessionStorage.setItem(remoteKey,JSON.stringify(request));
   }
   if(!(await webRpc('rp_web_submit',request.body))?.ok)throw Error('NETWORK');
   sessionStorage.removeItem(remoteKey);
   for(const [k,n] of Object.entries(request.quantities)){
    if(cart[k]>n)cart[k]-=n;else {delete cart[k];delete lineNotes[notesId('',k)]}
   }
   saveNotes();save();$('sheet').hidden=true;render();dialog.close();show(ui().saved);
  }catch(err){
   const definitive=/ITEM_OR_PRICE_CHANGED|INVALID_|ONLINE_DISABLED|SUBSCRIPTION_INACTIVE|RATE_LIMIT/.test(err.message);
   if(definitive){sessionStorage.removeItem(remoteKey);input.readOnly=false}
   msg.textContent=definitive?(ru?'Заказ не принят. Проверьте доступность блюд и обратитесь в кафе.':'Order unavailable. Contact the café.'):(ru?'Нет подтверждения. Повторите отправку.':'No confirmation. Please retry.');
  }finally{submit.disabled=false;dialog.removeAttribute('aria-busy')}
 };
 dialog.showModal();
}
