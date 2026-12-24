'use strict';
window.lanPrinterUi={async open({cafe,dialog,esc,status}){
 const rpc=async(n,args)=>{const{data,error}=await client.rpc(n,args);if(error)throw Error(error.message);return data};
 try{
 const settings=await rpc('rp_lan_printers',{c:cafe.id,b:null}),titles={kitchen:'Кухня — заказы',receipt:'Зал — чеки'};
 const defaults=p=>({purpose:p,label:p==='kitchen'?'Кухня':'Бар',host:'',port:9100,paper_width:80,enabled:false});
 const d=dialog('Принтеры кухни и зала',`<p>${window.receiptPrinter?.device()?'Кнопка «Принять» отправляет блюда на кухню. «Выставить счёт» печатает полный чек и закрывает заказ. Подключитесь к Wi-Fi кафе.':'Для печати с iPhone включите приём на Android в настройках принтеров или используйте компьютер печати.'} ${window.receiptPrinter?.device()?'':settings.last_seen?'Мост был на связи: '+esc(new Date(settings.last_seen).toLocaleString('ru-RU')):'Устройство приёма печати ещё не подключено.'}</p><form>${['kitchen','receipt'].map(p=>{const x=settings.routes.find(x=>x.purpose===p)||defaults(p);return `<fieldset data-printer="${p}"><legend>${titles[p]}</legend><label>Название<input name="${p}-label" value="${esc(x.label)}" required maxlength="100"></label><label>IP-адрес принтера<input name="${p}-host" value="${esc(x.host)}" placeholder="192.168.1.200" inputmode="decimal"></label><label>TCP-порт<input name="${p}-port" type="number" min="1" max="65535" required value="${x.port}"></label><label>Ширина бумаги<select name="${p}-width"><option value="80" ${x.paper_width===80?'selected':''}>80 мм</option><option value="58" ${x.paper_width===58?'selected':''}>58 мм</option></select></label><label><input name="${p}-enabled" type="checkbox" ${x.enabled?'checked':''}> ${p==='kitchen'?'«Принять» · только блюда кухни':'«Выставить счёт» · все блюда и напитки'}</label></fieldset>`}).join('')}<p>Если IP один, назначениям нужны разные порты сервера печати. Не включайте оба назначения на один и тот же IP и порт.</p><button type="submit">Сохранить настройки</button><p data-printer-status role="status"></p></form><div class="printer-test-actions"><button type="button" data-test="kitchen">Проверить принтер кухни</button><button type="button" data-test="receipt">Проверить принтер чеков</button><button type="button" data-pair>Подключить компьютер печати</button><a href="print-bridge.zip" download>Скачать мост печати для компьютера</a></div><div data-bridge-code></div><p>Проверка подключения печатает отдельный контрольный лист. Статус «Передано» означает отправку данных принтеру.</p><h3>Последние задания печати</h3><ul>${settings.jobs.map(j=>`<li>${j.is_test?'Проверка подключения':titles[j.purpose]} · ${esc(({pending:'В очереди',leased:'Передаётся',sent:'Передано принтеру',failed:'Ошибка подключения',uncertain:'Проверьте принтер, повтор не отправлен'})[j.state])}${j.last_error?' · '+esc(j.last_error):''}</li>`).join('')||'<li>Заданий пока нет</li>'}</ul>`);
 d.classList.add('printer-dialog');
 d.dataset.palette=document.getElementById('operations-root')?.dataset.palette||'pine';
 const message=d.querySelector('[data-printer-status]');
 const online=settings.last_seen && Date.now()-Date.parse(settings.last_seen)<45000;
 const section=d.querySelector('[data-printer="receipt"]');
 const hint=document.createElement('p');
 hint.className='printer-route-hint';
 function explain(){
  const active=section.querySelector('input[type=checkbox]').checked;
  if(window.receiptPrinter?.device()){
   hint.textContent=active?'Чеки с телефона · Wi-Fi кафе · ESC/POS':'Включите чек после проверки на этом телефоне.';
  }else{
   hint.textContent=active?(online?'Приёмник недавно был на связи. Проверьте контрольный лист.':'Включите приём на Android или компьютере и снова откройте настройки.'):'Печать через системное окно телефона';
  }
 }
 if(window.webkit?.messageHandlers?.cafeThermalV1){
  const iphone=document.createElement('p');
  iphone.textContent='Печать с iPhone · Wi-Fi кафе · порт 9100. При первом запросе разрешите доступ к локальной сети. Проверьте оба контрольных листа до включения печати.';
  section.before(iphone);
 }
 section.append(hint);
 section.addEventListener('change',explain);
 explain();
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),button=e.target.querySelector('button');button.disabled=true;try{await rpc('rp_lan_printers',{c:cafe.id,b:['kitchen','receipt'].map(p=>({purpose:p,label:f.get(p+'-label').trim(),host:f.get(p+'-host').trim(),port:Number(f.get(p+'-port')),paper_width:Number(f.get(p+'-width')),enabled:f.get(p+'-enabled')==='on'}))});window.saveNotice.show('Настройки принтеров сохранены');message.textContent='Настройки применены.'}catch(e){message.textContent=e.message.includes('SAME_PRINTER_TARGET')?'Кухня и бар указывают на один принтер. Укажите разные IP или разные порты сервера печати.':'Проверьте IP, порт и подключение к интернету.'}finally{button.disabled=false}};
 d.querySelector('[data-pair]').onclick=async e=>{e.target.disabled=true;try{const data=await rpc('rp_print_bridge_pair',{c:cafe.id});d.querySelector('[data-bridge-code]').innerHTML='<p>Код для config.json на компьютере кафе. Сохраните сейчас. Перевыпуск отключает прежний мост.</p><textarea readonly aria-label="Код подключения компьютера">'+esc(data.token)+'</textarea>'}catch{message.textContent='Не удалось создать код подключения.'}finally{e.target.disabled=false}};
 if(window.receiptPrinter?.device()){
  d.querySelector('[data-test="receipt"]').textContent='Проверить чек с телефона';
  d.querySelector('[data-test="kitchen"]').textContent='Проверить кухню с телефона';
  for(const element of d.querySelectorAll('[data-pair],a[download]'))element.hidden=true;
  window.attachPhoneStation?.(d,cafe,rpc);
 }
 d.querySelectorAll('[data-test]').forEach(button=>button.onclick=async()=>{button.disabled=true;try{
  if(window.receiptPrinter?.device()){
   const saved=await rpc('rp_lan_printers',{c:cafe.id,b:null});
   const printer=saved.routes.find(route=>route.purpose===button.dataset.test);
   if(!printer?.host){message.textContent='Сохраните адрес выбранного принтера.';return}
   if(window.webkit?.messageHandlers?.cafeThermalV1 && printer.port!==9100){
    message.textContent='CafePrint использует порт 9100. Сверьте порт с настройками принтера.';
    return;
   }
   message.textContent='Отправляем контрольный лист…';
   const state=await window.receiptPrinter.test(printer,button.dataset.test).catch(()=>'failed');
   message.textContent=state==='sent'?'Контрольный лист передан. Проверьте бумагу.':state==='uncertain'?'Проверьте бумагу. Подтверждения передачи нет.':'Проверьте доступ к локальной сети, Wi-Fi и адрес принтера.';
   return;
  }
  await rpc('rp_print_test',{c:cafe.id,p:button.dataset.test,r:crypto.randomUUID()});message.textContent='ТЕСТ — НЕ ЗАКАЗ добавлен в очередь. Проверьте бумагу у выбранного принтера.'}catch{message.textContent='Сначала сохраните IP-адрес и порт, затем подключите Android или компьютер печати. Рабочую печать включать для теста не нужно.'}finally{button.disabled=false}});
 }catch{status('Не удалось загрузить настройки принтеров.',true)}
}};
