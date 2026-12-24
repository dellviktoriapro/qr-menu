'use strict';
// The receiver uses the cafe's queue token, never the owner's login, to poll.
// The token only lives inside this screen until stop, logout or process exit.
function phoneQueue({rpc,send,report,active}){
 let stopped=false, timer, busy=false;
 async function cycle(){
  if(stopped||busy||!active())return;
  busy=true;
  try{
   const jobs=await rpc('rp_core_poll',{});
   if(stopped)return;
   if(!Array.isArray(jobs))throw Error('INVALID_QUEUE');
   if(active())report('online');
   for(const job of jobs){
    if(stopped)break;
    let state='uncertain';
    try{state=await send(job)}catch{/* Never resend a job whose delivery is unknown. */}
    try{
     await rpc('rp_print_bridge_ack',{i:job.id,l:job.lease,s:state});
     report(state,job);
    }catch{report('uncertain',job)}
   }
  }catch(e){
   if(String(e?.message).includes('BRIDGE_DENIED')){
    stopped=true;
    report('revoked');
   }else report('offline');
  }finally{
   busy=false;
   if(!stopped && active())timer=setTimeout(cycle,3000);
  }
 }
 return {
  start(){clearTimeout(timer);return cycle()},
  stop(){stopped=true;clearTimeout(timer)}
 };
}

if(typeof module==='object')module.exports=phoneQueue;
else if(window.Capacitor?.getPlatform?.()==='android' && window.restaurantNative?.printing){
 window.attachPhoneStation=function attachPhoneStation(d,cafe,rpc){
  const box=document.createElement('fieldset');
  box.innerHTML=`<legend>Печать с iPhone</legend>
   <p>Этот Android сможет принимать задания со всех iPhone вашего кафе. Подключите зарядку и Wi-Fi кафе. Экран останется включённым. При сворачивании приложения печать приостановится.</p>
   <button type="button" data-start-station>Включить приём с iPhone</button>
   <div hidden data-confirm-station>
    <p>На этом телефоне закроется кабинет владельца. Новый код отключит прежний приёмник печати. Задания в очереди начнут печататься сразу.</p>
    <button type="button" data-start-confirm>Выйти и запустить печать</button>
    <button type="button" data-start-cancel>Отмена</button>
   </div><p role="status"></p>`;
  d.querySelector('.printer-test-actions').after(box);
  const start=box.querySelector('[data-start-station]');
  const confirmation=box.querySelector('[data-confirm-station]');
  const status=box.querySelector('[role=status]');
  const confirm=box.querySelector('[data-start-confirm]');
  const cancel=box.querySelector('[data-start-cancel]');
  start.onclick=()=>{
   start.hidden=true;
   confirmation.hidden=false;
  };
  cancel.onclick=()=>{start.hidden=false;confirmation.hidden=true};
  confirm.onclick=async()=>{
   if(confirm.disabled)return;
   confirm.disabled=cancel.disabled=true;
   try{
    if(!client.supabaseUrl?.startsWith('https://')||!client.supabaseKey)throw Error('MISSING_CLIENT');
    const current=await rpc('rp_lan_printers',{c:cafe.id,b:null});
    if(!current.routes.some(p=>p.enabled)){
     status.textContent='Сначала проверьте принтеры, включите их и сохраните настройки.';
     return;
    }
    if(!d.isConnected||!d.open)return;
    const {token}=await rpc('rp_print_bridge_pair',{c:cafe.id});
    if(!/^[a-f0-9]{64}$/.test(token))throw Error('PAIR_FAILED');
    await window.orderPush?.disableAll().catch(()=>{});
    const {error}=await client.auth.signOut({scope:'local'});
    if(error)throw error;
    runStation(token,cafe.name);
   }catch{status.textContent='Запустить печать не удалось. Проверьте подключение и войдите заново.'}
   finally{confirm.disabled=cancel.disabled=false}
  };
 };

 function runStation(token,name){
  const screen=document.createElement('dialog');
  screen.className='printer-dialog';
  screen.innerHTML=`<h2>Печать с iPhone</h2><p data-name></p>
   <p role="status">Подключение…</p>
   <p>Оставьте это окно открытым. На iPhone откройте заказы и нажмите «Принять» или «Выставить счёт».</p>
   <p data-last></p><button type="button">Остановить приём</button>`;
  screen.querySelector('[data-name]').textContent=name;
  const status=screen.querySelector('[role=status]');
  const last=screen.querySelector('[data-last]');
  document.body.append(screen);
  screen.showModal();
  const screenOn=async active=>{
   try{await window.Capacitor.nativePromise('CafePrinter','keepAwake',{active})}catch{
   if(active)last.textContent='Отключите автоблокировку экрана на время работы.';
   }
  };
  const controller=phoneQueue({
   active:()=>screen.open&&!document.hidden,
   async rpc(name,args){
    // Polling is deliberately restricted to the anonymous role + paired token.
    const response=await fetch(client.supabaseUrl+'/rest/v1/rpc/'+name,{
     method:'POST',headers:{apikey:client.supabaseKey,'Content-Type':'application/json'},
     body:JSON.stringify({t:token,...args}),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)
    });
    if(!response.ok)throw Error((await response.json()).message||'OFFLINE');
    return name==='rp_core_poll'?response.json():null;
   },
   send:job=>window.receiptPrinter.send(job),
   report(state,job){
    if(!screen.open)return;
    if(job){
     const route=job.is_test?'Тест':job.purpose==='kitchen'?'Кухня':'Чек';
     last.textContent=route+' · '+new Date().toLocaleTimeString('ru-RU')+' · '+({
      sent:'Передано принтеру',failed:'Ошибка связи с принтером',uncertain:'Проверьте бумагу. Задание не повторено.'
     })[state];
     return;
    }
    status.textContent={
     online:'Приём включён',offline:'Нет связи с сервером. Повторяем подключение…',
     revoked:'Приём отключён владельцем. Войдите заново для настройки.'
    }[state];
    if(state==='revoked')screenOn(false);
   }
  });
  const visibility=()=>{
   if(document.hidden)status.textContent='Печать приостановлена';
   else controller.start();
  };
  document.addEventListener('visibilitychange',visibility);
  screen.querySelector('button').onclick=()=>screen.close();
  screen.onclose=()=>{
   controller.stop();
   document.removeEventListener('visibilitychange',visibility);
   screenOn(false);
   screen.remove();
  };
  screenOn(true);
  controller.start();
 }
}
