// Bundled before each checkout. Keep one request ID across retries in this tab.
function orderRecovery(key, slug, channel, migrateLegacy = false) {
  const ttl = 30 * 60 * 1000;
  function persist(order) {
    try {
      if (!order) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify({ order, expires: Date.now() + ttl }));
    } catch {
      // Private browsing may disable storage. The open page still holds the request.
    }
  }
  function read() {
    let entry;
    if (migrateLegacy) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          localStorage.removeItem(key);
          entry = { order: JSON.parse(raw), expires: Date.now() + ttl };
        }
      } catch { /* Ignore malformed legacy data. */ }
    }
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) entry = JSON.parse(raw);
      else if (entry) persist(entry.order);
    } catch { /* Storage unavailable. */ }
    const order = entry?.order;
    if (entry?.expires > Date.now() && order?.slug === slug && order.channel === channel &&
        typeof order.phone === 'string' && typeof order.r === 'string' && order.r &&
        Array.isArray(order.items) && order.items.length && order.items.length <= 100 &&
        order.items.every(i => i?.id && Number.isInteger(i.quantity) && Number.isSafeInteger(i.price))) {
      return order;
    }
    persist(null);
    return null;
  }
  return { read, persist };
}

(()=>{'use strict';
function start(){
 const qr=new URLSearchParams(location.hash.slice(1));
 if(['table','entry'].some(key=>/^[a-f0-9]{64}$/.test(qr.get(key)||''))){
  location.replace('test-order.html'+location.search+location.hash);
  return;
 }
 const host=document.getElementById('publicLeads');if(!host||document.getElementById('sunsea-online-order'))return;
 const selected=new Map(),catalog=new Map(),store='sunsea_web_order_online';let active=false,busy=false,pending=null;
 const recovery=orderRecovery(store,'sun-sea','online',true);
 pending=recovery.read();
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const language=()=>typeof lang==='string'?lang:'ru';
 const name=i=>i.names[language()]||i.names.ru||i.names.vi;
 const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₫';
 const button=document.createElement('button');button.id='sunsea-online-order';button.type='button';button.className='public-booking';host.append(button);
 const dialog=document.createElement('dialog');dialog.id='online-order-dialog';document.body.append(dialog);
 const style=document.createElement('style');style.textContent='#online-order-dialog{box-sizing:border-box;width:min(620px,calc(100% - 24px));max-height:85dvh;overflow:auto;padding:24px;border:1px solid #d0b36f;border-radius:24px;background:#fffaf0;color:#26401c;font:16px Manrope,Arial,sans-serif}#online-order-dialog::backdrop{background:#10200cb3;backdrop-filter:blur(5px)}#online-order-dialog button{min-height:46px;border-radius:14px;padding:10px 18px;border:1px solid #26401c;background:#26401c;color:#fffdf6;font:700 15px Manrope,Arial,sans-serif;cursor:pointer}#online-order-dialog button:disabled{opacity:.5}#online-order-dialog input,#online-order-dialog textarea{box-sizing:border-box;width:100%;padding:12px;border:1px solid #b8bca0;border-radius:12px;background:#fffdf6;color:#26401c;font:inherit}#online-order-dialog article{padding:16px 0;border-bottom:1px solid #d8d2bd}#online-order-dialog label{display:block;margin:16px 0 6px}#online-order-dialog .online-quantity{display:flex;align-items:center;gap:14px;margin:12px 0}#online-order-dialog .online-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}body.online-ordering{padding-bottom:170px!important}';style.textContent+='@media(max-width:760px){body.online-ordering #menu .sold{min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box}body.online-ordering #menu .opt{min-width:0;max-width:100%}#online-order-dialog{position:fixed;inset:0;margin:auto;width:calc(100vw - 32px);max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);padding:20px;overflow-y:auto;overflow-x:hidden;overflow-wrap:anywhere}#online-order-dialog .online-actions>*{max-width:100%;white-space:normal}#online-order-dialog textarea{max-width:100%}}';document.head.append(style);
 async function rpc(method,data){const r=await fetch('https://vppgtrbewgqigfinknex.supabase.co/rest/v1/rpc/'+method,{method:'POST',headers:{'Content-Type':'application/json',apikey:'sb_publishable_02aoSyGU3H5SXUbsqwzeow_TyaxYKtq'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw Error(result.message||'NETWORK_ERROR');return result}
 const notice=document.createElement('span');
 notice.setAttribute('role','status');
 notice.style.cssText='display:block;text-align:center;color:#26401c;font-weight:700;line-height:1.35;overflow-wrap:anywhere';
 host.append(notice);
 let fade;
 function feedback(item){
  clearTimeout(fade);
  notice.textContent='✓ '+name(item)+' · '+(selected.get(item.id)?.quantity||0);
  fade=setTimeout(()=>notice.textContent='',1800);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)button.animate?.([{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:260});
 }
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 function paint(){button.textContent=active?'🛒 Мой заказ · '+[...selected.values()].reduce((a,i)=>a+i.quantity,0):({ru:'Заказать онлайн',vi:'Đặt món trực tuyến',en:'Order online',de:'Online bestellen',ko:'온라인 주문',zh:'在线点餐'})[language()]||'Order online'}
 function show(html){dialog.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dialog.close())}
 function refresh(){render();paint()}
 function change(key,delta,img){if(pending||busy)return;const item=catalog.get(key);if(!item)return;const old=selected.get(item.id),quantity=Math.max(0,Math.min(50,(old?.quantity||0)+delta));if(quantity)selected.set(item.id,{...item,quantity,note:old?.note||''});else selected.delete(item.id);refresh();if(!dialog.open){
  feedback(item);
  if(img&&quantity>(old?.quantity||0))flyToCart(img,button);
 }}
 let contact='';
 function basket(){
  show('<h2>Мой заказ</h2><form id="online-checkout">'+[...selected.values()].map(i=>'<article><strong>'+h(name(i))+'</strong><div class="online-line"><span>'+money(i.price*i.quantity)+'</span><div class="online-quantity"><button type="button" data-online="'+h(i.localKey)+'" data-delta="-1" '+(pending?'disabled':'')+'>−</button><b>'+i.quantity+'</b><button type="button" data-online="'+h(i.localKey)+'" data-delta="1" '+(pending?'disabled':'')+'>+</button></div></div><details '+(i.note?'open':'')+'><summary>Пожелания к позиции</summary><div class="online-actions">'+(i.station==='bar'?['Без льда','Со льдом','Без сахара','Без молока']:['Не остро','Остро','Очень остро','Без лука','Без кинзы']).map(tag=>'<button type="button" data-tag="'+tag+'" '+(pending?'disabled':'')+'>'+tag+'</button>').join('')+'</div><textarea data-note="'+h(i.id)+'" maxlength="300" placeholder="Комментарий к блюду" aria-label="Комментарий к блюду" '+(pending?'disabled':'')+'>'+h(i.note)+'</textarea></details></article>').join('')+'<h3>Итого: '+money([...selected.values()].reduce((a,i)=>a+i.price*i.quantity,0))+'</h3><label for="online-phone">Телефон для связи</label><input id="online-phone" type="tel" autocomplete="tel" placeholder="+84 90 123 45 67" required maxlength="25" value="'+h(pending?.phone||contact)+'" '+(pending?'readonly':'')+'><p id="online-status" role="status"></p><div class="online-actions"><button type="button" data-close>Продолжить выбор</button><button type="submit" '+(!selected.size?'disabled':'')+'>'+(pending?'Повторить отправку':'Отправить заказ в кафе')+'</button></div></form>');
  dialog.querySelector('#online-phone').oninput=e=>contact=e.target.value;
  dialog.querySelectorAll('[data-note]').forEach(e=>e.oninput=()=>{if(!pending)selected.get(e.dataset.note).note=e.value});
  dialog.querySelectorAll('[data-tag]').forEach(b=>{
   b.setAttribute('aria-pressed',String(b.closest('details').querySelector('textarea').value.split('; ').includes(b.dataset.tag)));
   b.onclick=()=>{
   const input=b.closest('details').querySelector('textarea');
   const tag=b.dataset.tag,parts=input.value.split('; ').filter(Boolean);
   const conflict=['Остро','Не остро','Очень остро'].includes(tag)?['Остро','Не остро','Очень остро']:['Без льда','Со льдом'].includes(tag)?['Без льда','Со льдом']:[tag];
   const next=parts.filter(text=>!conflict.includes(text));
   if(!parts.includes(tag))next.push(tag);
   if(next.join('; ').length<=300){input.value=next.join('; ');input.oninput();b.parentNode.querySelectorAll("[data-tag]").forEach(tag=>tag.setAttribute("aria-pressed",String(next.includes(tag.dataset.tag))))}
   }
  });
  dialog.querySelector('form').onsubmit=async e=>{e.preventDefault();if(busy||!selected.size)return;const status=dialog.querySelector('#online-status');const phone=dialog.querySelector('#online-phone').value.replace(/[ ()-]/g,'');if(!/^\+[1-9][0-9]{7,14}$/.test(phone)){status.textContent='Введите номер с кодом страны, например +84901234567.';return}busy=true;dialog.setAttribute('aria-busy','true');const submit=e.target.querySelector('[type=submit]');submit.disabled=true;
   try{if(!pending){pending={slug:'sun-sea',r:crypto.randomUUID(),channel:'online',phone,items:[...selected.values()].map(i=>({id:i.id,price:i.price,quantity:i.quantity,note:i.note}))};recovery.persist(pending)}status.textContent='Отправляем заказ…';const result=await rpc('rp_web_submit',pending);if(!result?.ok)throw Error('NO_CONFIRMATION');recovery.persist(null);pending=null;selected.clear();refresh();contact='';show('<h2>Спасибо за ваш заказ!</h2><p>Официант свяжется с вами по указанному телефону.</p><button type="button" data-close>Вернуться к меню</button>')}
   catch(error){
    if(/ITEM_OR_PRICE_CHANGED|SUBSCRIPTION_INACTIVE|ONLINE_DISABLED|INVALID_|RATE_LIMIT/.test(error.message)){
     pending=null;recovery.persist(null);
     status.textContent=/ITEM_OR_PRICE_CHANGED/.test(error.message)?'Изменилась цена или доступность. Обновите меню.':'Приём заказов сейчас недоступен. Свяжитесь с кафе.';
     return;
    }
    status.textContent=/ITEM_OR_PRICE_CHANGED/.test(error.message)?'Цена или доступность блюда изменилась. Заказ не отправлен. Обратитесь в кафе.':'Нет подтверждения отправки. Нажмите повторно: второй заказ не создастся.';submit.textContent='Повторить отправку'}finally{dialog.removeAttribute('aria-busy');busy=false;submit.disabled=false}
  };
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-online]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const inCart=dialog.contains(b);const phone=dialog.querySelector('#online-phone')?.value;const photo=b.closest('.tile')?.querySelector('img')||b.closest('#dish')?.querySelector('img');
 const img=photo?{src:photo.currentSrc||photo.src,r:photo.getBoundingClientRect()}:null;
 change(b.dataset.online,+b.dataset.delta,img);if(inCart){basket();if(phone)dialog.querySelector('#online-phone').value=phone}},true);
 button.onclick=async()=>{if(active){basket();return}if(busy)return;busy=true;button.disabled=true;
  try{const data=await rpc('rp_web_menu',{slug:'sun-sea'});if(!data?.items)throw Error('MENU_UNAVAILABLE');for(const item of data.items){const parts=item.key.split('|'),sec=SEC[parts[1]],dish=sec?.items[+parts[2]];if(!dish)continue;opts(dish).forEach((option,index)=>{if(option[1]===item.price&&(parts.length<4||+parts[3]===index)){const key=parts.slice(1,3).join('|')+'|'+index;catalog.set(key,{...item,localKey:key})}})}
   if(pending)for(const row of pending.items){const item=[...catalog.values()].find(i=>i.id===row.id);if(item)selected.set(row.id,{...item,...row})}
   active=true;document.body.classList.add('online-ordering');ctrl=key=>{const item=catalog.get(key);if(!item)return '<span class="sold">Недоступно для онлайн-заказа</span>';const q=selected.get(item.id)?.quantity||0;return '<div class="step"><button type="button" data-online="'+h(key)+'" data-delta="-1" aria-label="Убрать блюдо">−</button><b>'+q+'</b><button type="button" data-online="'+h(key)+'" data-delta="1" aria-label="Добавить блюдо">+</button></div>'};refresh();if(pending)basket();else show('<h2>Заказать онлайн</h2><p>Теперь вы можете выбрать блюда и перейти к оформлению</p><button type="button" data-close>Выбрать блюда</button>');
  }catch{show('<p>Не удалось загрузить доступность блюд. Проверьте интернет и повторите.</p><button type="button" data-close>Закрыть</button>')}finally{busy=false;button.disabled=false}
 };
 paint();document.addEventListener('click',()=>queueMicrotask(paint));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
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
})('sun-sea');
