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
 const endpoint='https://vppgtrbewgqigfinknex.supabase.co/rest/v1/rpc/',headers={'Content-Type':'application/json',apikey:'sb_publishable_02aoSyGU3H5SXUbsqwzeow_TyaxYKtq'},$=id=>document.getElementById(id),cart=new Map();
 const channel=new URLSearchParams(location.search).get('channel')==='table'?'table':'online',storageKey='sunsea_web_order_'+channel;
 let items=[],busy=false,pending=null;
 const recovery=orderRecovery(storageKey,'sun-sea',channel,true);
 pending=recovery.read();
 const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₫';
 async function rpc(name,body){const r=await fetch(endpoint+name,{method:'POST',headers,body:JSON.stringify(body)});const data=await r.json();if(!r.ok)throw Error(data.message||'NETWORK_ERROR');return data}
 const notice=s=>$('status').textContent=s;
 function update(){const count=[...cart.values()].reduce((n,i)=>n+i.quantity,0);$('total').textContent=money([...cart.values()].reduce((n,i)=>n+i.quantity*i.price,0));$('send').disabled=busy||!count;$('send').textContent=pending?'Повторить отправку':'Отправить заказ'}
 function render(){const host=$('catalog');host.replaceChildren();const groups=new Map();for(const item of items){const key=item.key.split('|')[1]||'menu';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item)}let index=0;for(const [key,rows] of groups){const group=document.createElement('details');group.open=index++===0;const title=document.createElement('summary');title.textContent=(window.sunSeaOrderCategories?.[key]?.ru||key.replace(/_/g,' '))+' · '+rows.length;group.append(title);for(const item of rows){const row=document.createElement('article'),name=document.createElement('strong'),price=document.createElement('p'),actions=document.createElement('div'),minus=document.createElement('button'),plus=document.createElement('button'),quantity=document.createElement('span'),note=document.createElement('textarea');const parts=item.key.split('|'),number=window.sunSeaPrintedNumbers?.[parts[1]+'|'+parts[2]];name.textContent=(number?'№ '+number+' · ':'')+(item.names.ru||item.names.vi);price.textContent=money(item.price);actions.className='quantity';minus.type=plus.type='button';minus.textContent='−';plus.textContent='+';minus.setAttribute('aria-label','Убрать '+name.textContent);plus.setAttribute('aria-label','Добавить '+name.textContent);quantity.textContent=cart.get(item.id)?.quantity||0;note.placeholder='Комментарий к блюду';note.setAttribute('aria-label','Комментарий: '+name.textContent);note.maxLength=300;note.value=cart.get(item.id)?.note||'';const change=delta=>{if(pending){notice('Сначала завершите отправку предыдущего заказа.');return}const qty=Math.max(0,Math.min(50,(cart.get(item.id)?.quantity||0)+delta));if(qty)cart.set(item.id,{id:item.id,price:item.price,quantity:qty,note:note.value});else cart.delete(item.id);quantity.textContent=qty;update()};minus.onclick=()=>change(-1);plus.onclick=()=>change(1);note.oninput=()=>{if(pending)return;if(cart.has(item.id))cart.get(item.id).note=note.value};actions.append(minus,quantity,plus);row.append(name,price,actions,note);group.append(row)}host.append(group)}}
 $('cart').onsubmit=async e=>{e.preventDefault();if(busy||!cart.size)return;busy=true;update();try{const phone=new FormData(e.target).get('phone').replace(/[ ()-]/g,'');if(!/^\+[1-9][0-9]{7,14}$/.test(phone))throw Error('INVALID_PHONE');if(!pending){pending={slug:'sun-sea',r:crypto.randomUUID(),channel,phone,items:[...cart.values()]};recovery.persist(pending)}notice('Отправляем заказ…');if(!(await rpc('rp_web_submit',pending))?.ok)throw Error('NO_CONFIRMATION');recovery.persist(null);pending=null;cart.clear();$('catalog').hidden=true;$('success').hidden=false;document.querySelector('footer').hidden=true;window.scrollTo({top:0,behavior:'smooth'})}catch(e){
 if(/INVALID_|ITEM_OR_PRICE_CHANGED|RATE_LIMIT|ONLINE_DISABLED|SUBSCRIPTION_INACTIVE/.test(e.message)){
   pending=null;recovery.persist(null);
 }
 notice(/INVALID_PHONE/.test(e.message)?'Введите телефон с кодом страны, например +84901234567.':/ITEM_OR_PRICE_CHANGED/.test(e.message)?'Цена или доступность блюда изменилась. Обновите меню и проверьте заказ.':/RATE_LIMIT/.test(e.message)?'Слишком много заказов. Попробуйте позже.':'Нет подтверждения отправки. Повторите отправку: номер запроса сохранён.')}finally{busy=false;update()}};
 if(channel==='table')$('intro').textContent='Выберите блюда. Номер стола укажет официант при принятии заказа.';
 rpc('rp_web_menu',{slug:'sun-sea'}).then(data=>{if(!data)throw Error('MENU_UNAVAILABLE');items=data.items.sort((a,b)=>a.key.localeCompare(b.key,'en',{numeric:true}));if(pending){for(const row of pending.items)cart.set(row.id,row);$('cart').elements.phone.value=pending.phone;notice('Есть заказ без подтверждения. Повторите отправку.')}render();update();$('loading').hidden=true}).catch(()=>$('loading').textContent='Не удалось загрузить меню. Проверьте интернет и обновите страницу.');
})();
