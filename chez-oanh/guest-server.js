/* Real server adapter for Chez Oanh only. Sun&Sea has its own independent cart. */
(()=>{'use strict';
const hash=new URLSearchParams(location.hash.slice(1)),incoming=hash.get('table'),valid=x=>/^[a-f0-9]{64}$/.test(x||'');
let visitSecret=null,serverRows=[],hasLive=false,serverQuotes=[],polling=false,serviceQueue=null,serviceContext=null,publicData={},lastContext=0,serviceSending=false,allowNewVisit=valid(incoming);
let token=valid(incoming)?incoming:sessionStorage.getItem('rp_chez_table'),testTable=!valid(incoming)&&!valid(sessionStorage.getItem('rp_chez_table'))?sessionStorage.getItem('rp_chez_test_table')||'':'',context=null,outbox=null,working=false;
testTable='';
if(valid(incoming)){sessionStorage.setItem('rp_chez_table',incoming);history.replaceState(null,'',location.pathname+location.search)}
const api=guestApi.create(),random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const ui=()=>lang==='ru'?{scan:'Отсканируйте QR на столе, чтобы отправить заказ.',wait:'Отправляем заказ…',saved:'Спасибо за ваш заказ!',retry:'Повторить отправку',back:'Вернуться к меню',pay:'Обратитесь к официанту для оплаты или запроса счёта. Оплата здесь автоматически не подтверждается.'}:lang==='vi'?{scan:'Quét mã QR trên bàn để gửi món.',wait:'Đang gửi…',saved:'Cảm ơn bạn đã đặt món!',retry:'Thử lại',back:'Về thực đơn',pay:'Vui lòng liên hệ nhân viên để thanh toán hoặc yêu cầu hóa đơn.'}:{scan:'Scan the QR on your table to send your order.',wait:'Sending your order…',saved:'Thank you for your order!',retry:'Retry sending',back:'Back to menu',pay:'Please contact your waiter for payment or the bill. Payment is not confirmed here.'};
const dialogStyle=document.createElement('style');dialogStyle.textContent=`#guest-server-dialog{box-sizing:border-box;max-width:480px;width:calc(100% - 32px);padding:30px;border:1px solid #896837;border-top:4px solid var(--amber,#e39a3b);border-radius:20px;background:linear-gradient(145deg,#282018,#1b1611 72%);color:var(--ink,#f3ead9);font-family:var(--f-body,Montserrat,sans-serif);box-shadow:0 24px 70px #080603aa}#guest-server-dialog::backdrop{background:#080603b3;backdrop-filter:blur(5px)}#guest-server-dialog h2{margin:0 0 12px;color:var(--amber-2,#f2b65c);font:600 clamp(28px,6vw,36px)/1.1 var(--f-display,Georgia,serif)}#guest-server-dialog h2:empty{display:none}#guest-server-dialog p{margin:0 0 22px;color:var(--ink,#f3ead9);font-size:15px;line-height:1.6}#guest-server-dialog .guest-dialog-actions{display:flex;gap:10px;flex-wrap:wrap}#guest-server-dialog button{min-height:46px;padding:12px 20px;border-radius:12px;border:1px solid var(--amber,#e39a3b);background:var(--amber,#e39a3b);color:#21170e;font:600 14px var(--f-body,Montserrat,sans-serif);cursor:pointer;transition:transform .18s ease,background .18s ease,box-shadow .18s ease}#guest-server-dialog button:hover{transform:translateY(-2px);background:var(--amber-2,#f2b65c);box-shadow:0 8px 18px #0005}#guest-server-dialog button:focus-visible{outline:3px solid var(--amber-2,#f2b65c);outline-offset:3px}#guest-server-dialog button:disabled{opacity:.6;cursor:wait}#guest-server-dialog button[hidden]{display:none}@media(max-width:390px){#guest-server-dialog{padding:24px}#guest-server-dialog .guest-dialog-actions button{width:100%}}@media(prefers-reduced-motion:reduce){#guest-server-dialog button{transition:none}#guest-server-dialog button:hover{transform:none}}`;document.head.append(dialogStyle);
const d=document.createElement('dialog');d.id='guest-server-dialog';const title=document.createElement('h2'),text=document.createElement('p'),actions=document.createElement('div'),retry=document.createElement('button'),back=document.createElement('button');actions.className='guest-dialog-actions';text.setAttribute('role','status');retry.type=back.type='button';actions.append(retry,back);d.append(title,text,actions);document.body.append(d);
function pending(){try{return outbox?.pending()}catch{return true}}
function show(message,canRetry=false){d.querySelectorAll('.service-retry').forEach(b=>b.remove());title.textContent=message===ui().saved?(lang==='ru'?'Заказ отправлен':lang==='vi'?'Đã gửi đơn':'Order sent'):'';text.textContent=message;retry.textContent=ui().retry;back.textContent=ui().back;retry.hidden=!canRetry;back.hidden=!!pending();retry.disabled=working;if(!d.open)d.showModal()}
d.addEventListener('cancel',e=>{if(working||pending())e.preventDefault()});back.onclick=()=>d.close();retry.onclick=()=>sendOrder();
function error(e){if(lang==='ru')return guestApi.message(e);if(e.message==='ITEM_UNAVAILABLE')return lang==='vi'?'Một món đã hết hoặc cần hỏi giá. Giỏ hàng vẫn được giữ.':'An item is unavailable or needs a confirmed price. Your basket is saved.';return lang==='vi'?'Chưa nhận được xác nhận. Giỏ hàng vẫn được giữ. Vui lòng thử lại.':'No server confirmation yet. Your basket is saved. Please retry.'}
async function connect(){if(!valid(token)&&!/^[1-9][0-9]{0,2}$/.test(testTable))throw Error('TEST_TABLE_UNAVAILABLE');const storageKey='rp_chez_visit:'+(valid(token)?token:'test:'+testTable);let secret=sessionStorage.getItem(storageKey);if(!valid(secret)){secret=random();sessionStorage.setItem(storageKey,secret)}
 const open=()=>valid(token)?api.open(token,secret):api.testOpen(testTable,secret);
 try{context=await open()}catch(e){const cached=JSON.parse(sessionStorage.getItem(storageKey+':context')||'null');const pendingKey=cached?'rp_guest_pending:'+cached.cafe_id+'/'+cached.visit_id:'',serviceKey=cached?'rp_guest_service:'+cached.cafe_id+'/'+cached.visit_id:'';
 if(e.message==='VISIT_CLOSED'&&cached&&(sessionStorage.getItem(pendingKey)||sessionStorage.getItem(serviceKey))){context=cached}
 else if(e.message==='VISIT_CLOSED'&&allowNewVisit){allowNewVisit=false;secret=random();sessionStorage.setItem(storageKey,secret);context=await open()}else throw e}
 allowNewVisit=false;visitSecret=secret;sessionStorage.setItem(storageKey+':context',JSON.stringify(context));outbox=guestOutbox.createGuestOutbox({storage:sessionStorage,scope:context.cafe_id+'/'+context.visit_id,uuid:()=>crypto.randomUUID(),transport:r=>api.submit(secret,r)});serviceQueue=guestServices.createQueue({storage:sessionStorage,scope:context.cafe_id+'/'+context.visit_id,uuid:()=>crypto.randomUUID(),transport:r=>api.service(secret,r)});return context}

const notesKey='rp_chez_item_notes';let lineNotes={};try{lineNotes=JSON.parse(sessionStorage.getItem(notesKey)||'{}')}catch{}
const notesId=(ck,k)=>(ck||'Общий счёт')+'\n'+k,saveNotes=()=>sessionStorage.setItem(notesKey,JSON.stringify(lineNotes));
const originalSheet=renderSheet;renderSheet=()=>{originalSheet();$('chips').hidden=true;$('wishL').hidden=true;for(const li of $('sheet').querySelectorAll('.lines li')){const control=li.querySelector('[data-k]');if(!control)continue;const k=control.dataset.k,ck=control.dataset.c||'',id=notesId(ck,k),value=lineNotes[id]||{flags:[],text:''},group=SEC[k.split('|')[0]]?.g||'food';const box=document.createElement('details');box.className='line-wishes';box.style.cssText='flex-basis:100%;width:100%;padding:8px 0';const summary=document.createElement('summary');summary.textContent=(lang==='ru'?'Пожелания к позиции':lang==='vi'?'Ghi chú cho món':'Item preferences')+(guestLineOptions.note(value)?' ✓':'');box.append(summary);const tags=document.createElement('div');tags.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:10px 0';for(const option of guestLineOptions.options(group)){const button=document.createElement('button');button.type='button';button.className='chip';button.textContent=option[lang]||option.en;button.setAttribute('aria-pressed',value.flags.includes(option.k));button.onclick=()=>{value.flags=guestLineOptions.toggle(value.flags,option.k);lineNotes[id]=value;saveNotes();for(const b of tags.children)b.setAttribute('aria-pressed',value.flags.includes(b.dataset.option));summary.textContent=(lang==='ru'?'Пожелания к позиции':lang==='vi'?'Ghi chú cho món':'Item preferences')+' ✓'};button.dataset.option=option.k;tags.append(button)}box.append(tags);const input=document.createElement('textarea');input.maxLength=240;input.value=value.text;input.placeholder=lang==='ru'?'Комментарий к этому блюду или напитку':lang==='vi'?'Ghi chú cho món này':'Comment for this item';input.setAttribute('aria-label',input.placeholder);input.style.cssText='width:100%;box-sizing:border-box;padding:10px;border-radius:10px;font:inherit';input.oninput=()=>{value.text=input.value;lineNotes[id]=value;saveNotes()};box.append(input);li.style.flexWrap='wrap';li.append(box)}};
serverIsOut=key=>STOP.has(key)||STOP.has(key.split('|').slice(0,2).join('|'));
TABLE=()=>context?.table||0;
PUB=()=>({...publicData,ord:context?{[context.table]:serverRows}:{},t:context&&serviceContext?.waiters?.length?{[context.table]:serviceContext.waiters[0].id}:{}});
liveOrders=()=>serverRows;
billState=()=>hasLive||serviceContext&&!serviceContext.closed&&serviceContext.total>0?(serviceContext?.service_pending?'sent':'on'):'';
billSum=name=>guestServices.displayTotal(serviceContext,serverQuotes,name);
serverPaidChecks=()=>serviceContext&&!serviceContext.closed?(serviceContext.checks||[]).map(c=>c.label).filter(Boolean):[...new Set(serverQuotes.map(c=>c.label).filter(Boolean))];
checkClosed=()=>{};
const requestKey=()=>context?'rp_chez_requests:'+context.visit_id:'';
function remember(id){const k=requestKey();const ids=JSON.parse(sessionStorage.getItem(k)||'[]');if(!ids.includes(id))sessionStorage.setItem(k,JSON.stringify(ids.concat(id)))}
const sync=document.createElement('p');sync.hidden=true;sync.style.cssText='padding:10px 18px;margin:0;background:#fff0d0;color:#56351b;font-size:14px';$('stick')?.after(sync);
async function poll(){if(polling||!context||!visitSecret||document.hidden)return;polling=true;try{const ids=JSON.parse(sessionStorage.getItem(requestKey())||'[]');const data=await Promise.all(ids.map(id=>api.status(visitSecret,id)));if(Date.now()-lastContext>15000){const next=await api.context(visitSecret);applyServiceContext(next);if(loadStop()&&lang)render();if(next.closed&&hasLive&&lang)askReview();}hasLive=data.some(g=>!g.closed&&!g.rejected);serverQuotes=data.filter(g=>!g.closed&&!g.rejected).flatMap(g=>g.checks||[]);serverRows=data.filter(g=>!g.rejected&&!g.closed).flatMap(g=>g.accepted?(g.states||[]).map(o=>({st:o.status,w:o.waiter,no:o.number,ck:o.check,at:Date.parse(g.created_at)})):(g.checks||[]).map(c=>({st:'new',w:'',no:'',ck:c.label,at:Date.parse(g.created_at)})));sync.hidden=!data.some(g=>g.rejected);if(!sync.hidden)sync.textContent=lang==='ru'?'Заказ отклонён. Уточните причину у официанта.':lang==='vi'?'Đơn đã bị từ chối. Vui lòng hỏi nhân viên.':'Your order was declined. Please contact your waiter.';if(lang){renderBar();if(!$('tbl').hidden)renderTbl()}}catch{sync.hidden=false;sync.textContent=lang==='ru'?'Нет связи с сервером. Показанный статус может быть устаревшим.':lang==='vi'?'Mất kết nối. Trạng thái có thể chưa được cập nhật.':'Connection lost. The displayed status may be outdated.'}finally{polling=false}}
setInterval(poll,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});

// Non-table visits share the web-order endpoint. A table QR stays on the signed guest flow.
const remoteKey='chez_online_request';
const remoteTTL=30*60*1000;
let remotePending=null;
function readRemoteRequest(){
 if(remotePending && remotePending.expires>Date.now())return remotePending.request;
 try{
  const entry=JSON.parse(sessionStorage.getItem(remoteKey)||'null');
  const request=entry?.request || (entry?.body ? entry : null);
  if((entry?.expires>Date.now() || entry?.body) && request?.body?.slug==='chez-oanh-test' &&
     request.body.channel==='online' && request.body.r &&
     Array.isArray(request.body.items) && request.quantities){
   if(entry.body)saveRemoteRequest(request);
   else remotePending=entry;
   return request;
  }
 }catch{/* Storage may be unavailable. */}
 clearRemoteRequest();
 return null;
}
function saveRemoteRequest(request){
 remotePending={request,expires:Date.now()+remoteTTL};
 try{sessionStorage.setItem(remoteKey,JSON.stringify(remotePending))}catch{/* In-memory retry remains available. */}
}
function clearRemoteRequest(){
 remotePending=null;
 try{sessionStorage.removeItem(remoteKey)}catch{/* Storage may be unavailable. */}
}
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
 const previous=readRemoteRequest();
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
   let request=readRemoteRequest();
   if(!request && input.readOnly){
    input.readOnly=false;
    msg.textContent=ru?'Срок восстановления истёк. Уточните статус у кафе перед новым заказом.':vi?'Vui lòng xác nhận với quán trước khi gửi đơn mới.':'Confirm the previous order with the cafe before submitting again.';
    submit.disabled=false;
    return;
   }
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
    saveRemoteRequest(request);
   }
   if(!(await webRpc('rp_web_submit',request.body))?.ok)throw Error('NETWORK');
   clearRemoteRequest();
   for(const [k,n] of Object.entries(request.quantities)){
    if(cart[k]>n)cart[k]-=n;else {delete cart[k];delete lineNotes[notesId('',k)]}
   }
   saveNotes();save();$('sheet').hidden=true;render();dialog.close();show(ui().saved);
  }catch(err){
   const definitive=/ITEM_OR_PRICE_CHANGED|INVALID_|ONLINE_DISABLED|SUBSCRIPTION_INACTIVE|RATE_LIMIT/.test(err.message);
   if(definitive){clearRemoteRequest();input.readOnly=false}
   msg.textContent=definitive?(ru?'Заказ не принят. Проверьте доступность блюд и обратитесь в кафе.':'Order unavailable. Contact the café.'):(ru?'Нет подтверждения. Повторите отправку.':'No confirmation. Please retry.');
  }finally{submit.disabled=false;dialog.removeAttribute('aria-busy')}
 };
 dialog.showModal();
}

openPick=()=>valid(token)?sendOrder():openRemote();
sendOrder=async()=>{if(working)return;if(!valid(token)){openRemote();return}working=true;let request;try{show(ui().wait);await connect();request=outbox.pending();if(!request){if(!allTotals().n){d.close();return}const note=WISH.filter(w=>wish[w.k]).map(w=>w.vi).join('; ');const checks=allCarts().map(([name,c])=>({label:name||'Общий счёт',items:totals(c).L.map(l=>({key:'chez|'+(Array.isArray(l.it[5])?l.k:l.k.split('|').slice(0,2).join('|')),cart_key:l.k,quantity:l.q,note:guestLineOptions.note(lineNotes[notesId(name,l.k)])||note}))})).filter(c=>c.items.length);request=outbox.prepare(checks,lang||'ru')}await outbox.send();
 const applied=CK.serverApplied||{};if(!applied[request.request_id]){for(const c of request.checks){const entry=allCarts().find(([name])=>(name||'Общий счёт')===c.label);if(entry)for(const i of c.items){const k=i.cart_key||i.key.slice(5);const n=Math.max(0,Number(entry[1][k]||0)-i.quantity);if(n)entry[1][k]=n;else delete entry[1][k]}guestMark('ord',0,c.label==='Общий счёт'?'':c.label)}wish={};CK.serverApplied={...applied,[request.request_id]:true};CK.serverCommon=structuredClone(cart);save();const recorded=JSON.parse(ls.get('co_ck')||'null');if(!recorded?.serverApplied?.[request.request_id])throw Error('CART_STORAGE_FAILED')}else if(!SPLIT()&&CK.serverCommon){cart=structuredClone(CK.serverCommon);save()}for(const ck of request.checks)for(const i of ck.items)delete lineNotes[notesId(ck.label,i.cart_key||i.key.slice(5))];saveNotes();remember(request.request_id);outbox.acknowledge(request.request_id);poll();$('sheet').hidden=true;render();show(ui().saved);
}catch(e){if(e.message==='ITEM_UNAVAILABLE'&&request)outbox.discardRejected(request.request_id,e.message);show(error(e),!!pending())}finally{working=false;retry.disabled=false}};
// Keep the original translated payment/tip sheets. Replace only their transport.
function applyServiceContext(next){publicData=guestServices.publicModel(next);serviceContext=next;lastContext=Date.now();if(next.closed&&!pending()&&!allTotals().n){CK={mode:'',names:[],act:'',carts:{},at:0,serverApplied:CK.serverApplied||{}};cart={};wish={};save()}}
async function updateServices(){if(!visitSecret)await connect();applyServiceContext(await api.context(visitSecret));return serviceContext}
async function requestBill(body){if(serviceSending)return;serviceSending=true;try{await updateServices();show(lang==='ru'?'Передаём просьбу официанту…':lang==='vi'?'Đang báo nhân viên…':'Contacting your waiter…');const r=await serviceQueue.send(body);if(r.ok){serviceContext.service_pending=true;$('pay').hidden=$('qrs').hidden=true;show(lang==='ru'?'Официант получил уведомление. Он проверит оплату и закроет счёт.':lang==='vi'?'Đã báo nhân viên. Nhân viên sẽ kiểm tra thanh toán và đóng hóa đơn.':'Your waiter has been notified and will verify payment before closing the bill.');renderBar()}}catch(e){const terminal=['VISIT_CLOSED','CHECK_UNAVAILABLE','NO_ACCEPTED_ORDERS'].includes(e.message);if(terminal&&serviceQueue?.pending())serviceQueue.discardRejected(serviceQueue.pending().request_id,e.message);show(error(e));if(terminal)return;retry.hidden=true;back.hidden=false;const again=document.createElement('button');again.type='button';again.className='service-retry';again.textContent=ui().retry;again.onclick=()=>{again.remove();requestBill(body)};text.after(again);if(!d.open)d.showModal()}finally{serviceSending=false}}
for(const [id,open] of [['billBtn',()=>openPay()],['qrBtn',()=>openQr()],['tipF',()=>openTips()],['tipP',()=>openTips()],['tipQ',()=>openTips()],['tipT',()=>openTips()]])$(id)?.addEventListener('click',async e=>{e.preventDefault();e.stopImmediatePropagation();try{await updateServices();if(serviceContext.closed){show(lang==='ru'?'Счёт закрыт. Для нового визита отсканируйте QR стола.':ui().scan);return}$('tbl').hidden=true;open()}catch(e){show(error(e))}},true);
$('pays')?.addEventListener('click',e=>{const b=e.target.closest('[data-pay]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();requestBill({method:b.dataset.pay,check:paidChecks().length>1?payCk:'',paid:false})},true);
$('qrPaid')?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();requestBill({method:'qr_transfer',check:qrCk||'',paid:true})},true);
if(valid(token)||testTable)connect().then(()=>{poll();renderBar();if(pending())show(error(Error('PENDING')),true);else if(serviceQueue?.pending())requestBill(serviceQueue.pending())}).catch(e=>{if(testTable&&e.message==='TEST_TABLE_UNAVAILABLE'){sessionStorage.removeItem('rp_chez_test_table');testTable=''}else show(error(e))});
})();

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
})('chez-oanh-test');
