'use strict';
window.operationsUi=(()=>{
 let alertSignals=[],sound=false,audio=null,selfTipReady=null,mobileHeaderMedia=null,mobileHeaderListener=null;
 let session=null,cafes=[],cafe=null,adminVisit=false,snapshot=null,view='orders',station='kitchen',timer=null,generation=0,loading=false,busy=false,report=null,billHistory=null,orderFilter='all',staffData=null,staffAt=0,incoming=[],services=[],flowHandle=null,language=localStorage.getItem('rp_ui_language')==='vi'?'vi':'ru';
 const core=operationsCore,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const roleNames={owner:'Владелец',manager:'Управляющий',waiter:'Официант',kitchen:'Кухня',bar:'Бар'};
 // Printed numbers come from the audited paper menu. Stored server IDs and names stay unchanged.
 function numberedSunSea(data){
  if(!data?.menu?.some(item=>String(item.external_key||'').startsWith('sunsea|')))return data;
  const refs=window.sunSeaPrintedNumbers||{},byId=new Map();
  const label=(names,number)=>{
   if(!names||!number)return names;
   const result={...names};
   for(const lang of ['vi','ru','en','de','ko','zh'])if(result[lang]&&!result[lang].startsWith('№ '+number+' · '))result[lang]='№ '+number+' · '+result[lang];
   return result;
  };
  for(const item of data.menu||[]){
   const parts=String(item.external_key||'').split('|');
   const number=parts[0]==='sunsea'?refs[parts[1]+'|'+parts[2]]:undefined;
   if(number){item.names=label(item.names,number);byId.set(item.id,number)}
  }
  for(const order of data.orders||[])for(const item of order.items||[]){
   const number=byId.get(item.menu_item_id);
   if(number)item.name_snapshot=label(item.name_snapshot,number);
  }
  return data;
 }
 function numberedSunSeaReport(result){
  const refs=window.sunSeaPrintedNumbers||{},items=new Map((snapshot?.menu||[]).map(item=>[item.id,item]));
  for(const [id,names] of Object.entries(result?.item_names||{})){
   const parts=String(items.get(id)?.external_key||'').split('|');
   const number=parts[0]==='sunsea'?refs[parts[1]+'|'+parts[2]]:undefined;
   if(!number)continue;
   for(const lang of ['vi','ru','en','de','ko','zh'])if(names[lang]&&!names[lang].startsWith('№ '+number+' · '))names[lang]='№ '+number+' · '+names[lang];
  }
  return result;
 }
 const money=n=>core.money(n,snapshot?.cafe.currency||'VND');
 const canWait=()=>['owner','manager','waiter'].includes(cafe.role),canReport=()=>['owner','manager'].includes(cafe.role);
 const key=()=>`rp_pending_${session.user.id}_${cafe.id}`;
 async function rpc(name,body){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);try{const {data,error}=await client.rpc(name,body).abortSignal(controller.signal);if(error)throw error;return data}finally{clearTimeout(timer)}}
 function status(text,failed=false,health=false){const el=document.getElementById('operations-status');if(el){el.textContent=text;el.classList.toggle('failed',failed);el.hidden=health&&!failed}}
 function pending(){try{return JSON.parse(sessionStorage.getItem(key())||'null')}catch{return null}}
 function controls(){document.querySelectorAll('.flow-overlay button,.flow-overlay input,.flow-overlay select,.flow-overlay textarea,#operations-root button,#operations-root select,#operations-root input,#operations-root textarea,#operation-dialog button,#operation-dialog input,#operation-dialog select,#operation-dialog textarea').forEach(b=>{if(busy){if(!b.hasAttribute('data-op-locked'))b.dataset.opLocked=b.disabled?'1':'0';b.disabled=true}else if(b.hasAttribute('data-op-locked')){b.disabled=b.dataset.opLocked==='1';delete b.dataset.opLocked}})}
 const staffMode=()=>['waiter','kitchen','bar'].includes(cafe.role);
 const staffThemeKey=()=>'rp_theme:'+snapshot.me.id+':'+cafe.id;
 function shell(){document.body.classList.remove('admin-mode');document.body.classList.add('operations-mode');document.querySelector('main').hidden=true;document.getElementById('admin-root')?.remove();document.getElementById('operations-root')?.remove();const el=document.createElement('section');el.id='operations-root';el.className='app-shell';el.innerHTML=`<aside class="app-sidebar"><div class="app-cafe-brand">${platformChrome.icon("plate")}<strong>${esc(cafe.name)}</strong></div><div class="app-sidebar-user">${esc(roleNames[cafe.role])} · ${esc(cafe.display_name)}</div><nav id="op-tabs" class="app-side-nav" aria-label="Рабочие экраны"></nav><div id="op-mobile-tools" class="op-mobile-tools"></div><div id="op-personal-mobile" class="op-personal-mobile" hidden><button id="op-shift-mobile" type="button"></button><button id="op-tip-mobile" type="button"></button></div><div class="app-sidebar-meta"><span>Данные вашего кафе</span><button id="op-exit">Выйти</button></div></aside><div class="app-workspace"><header class="op-header">${adminVisit?'<button id="op-admin-back" type="button">← Мои заведения</button>':''}<div id="op-personal" class="op-personal" hidden><button id="op-shift" type="button"></button><button id="op-tip" type="button"></button></div><div class="op-actions">${cafes.length>1?`<select id="op-cafe" aria-label="Заведение">${cafes.map(c=>`<option value="${esc(c.id)}" ${c.id===cafe.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}<button id="op-alerts" hidden></button><button id="op-sound" aria-pressed="false">Звук выключен</button><button id="op-language">RU / VI</button><button id="op-refresh">Обновить</button></div></header><div class="app-content"><div id="op-notice" role="alert" hidden></div><div id="operations-status" role="status">Загружаем данные с сервера…</div><div id="subscription-notice" role="status" hidden></div><div id="op-pending"></div><div id="op-content"></div></div></div>`;document.body.append(el);if(staffMode()){
  el.classList.add('staff-mode');
  const brand=document.createElement('div');
  brand.className='staff-brand';brand.textContent=cafe.name;
  el.querySelector('.op-header').prepend(brand);
  const utilities=el.querySelector('#op-mobile-tools');
  el.querySelector('.op-header').after(utilities);
  for(const id of ['op-cafe','op-alerts']){
   const control=el.querySelector('#'+id);
   if(control)utilities.append(control);
  }
  el.querySelector('.app-sidebar').hidden=true;
 }else{
  platformChrome.wireSidebar(el);
  placeMobileHeaderTools(el);
 }syncTopActions();document.getElementById('op-admin-back')?.addEventListener('click',()=>window.adminUiShow());document.getElementById('op-sound').onclick=()=>{sound=!sound;const b=document.getElementById('op-sound');syncTopActions();b.setAttribute('aria-pressed',sound);if(sound){audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();beep()}};document.getElementById('op-alerts').onclick=()=>{el.dispatchEvent(new Event('app:close-sidebar'));flowHandle?.close();flowHandle=null;view=alertSignals.every(k=>k.startsWith('staff:'))?'staff':'orders';render();refresh()};document.getElementById('op-language').onclick=()=>{language=language==='ru'?'vi':'ru';localStorage.setItem('rp_ui_language',language);flowHandle?.close();flowHandle=null;render()};document.getElementById('op-refresh').onclick=()=>{if(busy||flowHandle?.isEditing()){status('Завершите текущее действие перед обновлением приложения.');return}location.reload()};document.getElementById('op-shift').onclick=()=>{if(snapshot)staffAction('shift',{on_shift:!snapshot.shifts?.[snapshot.me.id]})};document.getElementById('op-tip').onclick=()=>{flowHandle?.close();flowHandle=null;view='profile';staffData=null;render();refresh()};document.getElementById('op-shift-mobile').onclick=()=>document.getElementById('op-shift').click();document.getElementById('op-tip-mobile').onclick=()=>{document.getElementById('operations-root')?.dispatchEvent(new Event('app:close-sidebar'));document.getElementById('op-tip').click()};document.getElementById('op-exit').onclick=async()=>{await window.orderPush?.disableAll().catch(()=>{});const {error}=await client.auth.signOut({scope:'local'});if(error)status(core.error(error),true);else location.reload()};document.getElementById('op-cafe')?.addEventListener('change',e=>{if(pending()||(snapshot?.staff_enabled&&staffAccess.pending(cafe.id))){status('Сначала разрешите неподтверждённое действие текущего кафе.',true);e.target.value=cafe.id;return}cafe=cafes.find(c=>c.id===e.target.value);view=['kitchen','bar'].includes(cafe.role)?'prep':'orders';generation++;incoming=[];snapshot=null;report=null;staffData=null;staffAt=0;selfTipReady=null;shell();refresh()})}
 function syncTopActions(){const mobile=matchMedia('(max-width:760px)').matches;const soundButton=document.getElementById('op-sound'),refreshButton=document.getElementById('op-refresh');if(soundButton){soundButton.textContent=mobile?(sound?'Звук вкл':'Звук выкл'):(sound?'Звук включён':'Звук выключен');soundButton.setAttribute('aria-label',sound?'Выключить звук':'Включить звук')}if(refreshButton){refreshButton.textContent=mobile?'↻':(language==='vi'?'Cập nhật ứng dụng':'Обновить приложение');refreshButton.setAttribute('aria-label',language==='vi'?'Cập nhật ứng dụng':'Обновить приложение')}}
 function placeMobileHeaderTools(root){
  if(mobileHeaderMedia&&mobileHeaderListener)mobileHeaderMedia.removeEventListener('change',mobileHeaderListener);
  const media=matchMedia('(max-width:760px)'),slot=root.querySelector('#op-mobile-tools'),header=root.querySelector('.op-header'),actions=root.querySelector('.op-actions');
  const back=root.querySelector('#op-admin-back'),picker=root.querySelector('#op-cafe'),alerts=root.querySelector('#op-alerts');
  const place=()=>{syncTopActions();if(media.matches){for(const control of [back,picker,alerts])if(control)slot.append(control)}else{if(back)header.insertBefore(back,root.querySelector('#op-personal'));if(picker)actions.prepend(picker);if(alerts)actions.insertBefore(alerts,root.querySelector('#op-sound'))}};
  place();media.addEventListener('change',place);mobileHeaderMedia=media;mobileHeaderListener=place;
 }
 function schedule(){clearTimeout(timer);if(session&&cafe)timer=setTimeout(()=>refresh(true),5000)}
 const featureCache=new Map();
 async function cafeFeatures(id){
  const entry=featureCache.get(id);
  if(entry&&Date.now()-entry.at<30000)return entry.flags;
  try{
   const flags=await rpc('rp_menu_features',{venue:id});
   if(flags?.enabled){
    const notices=await rpc('rp_subscription_notices',{}).catch(()=>[]);
    flags.days_left=Array.isArray(notices)?notices.find(row=>row.id===id)?.days_left:null;
   }
   featureCache.set(id,{at:Date.now(),flags});
   return flags;
  }catch{return entry?.flags||{}}
 }
 // Marks are independent of order status, kitchen events and payment.
 const pendingMarks=new Map();
 let markRevision=0;
 async function setFloorMark(ticket,area,marked,lines){
  if(!snapshot?.floorMarks)return;
  const key=ticket+':'+area,c=cafe.id,g=generation;
  const op={c,ticket,area,marked,lines};
  const running=pendingMarks.has(key);
  pendingMarks.set(key,op);
  markRevision++;
  let confirmed=snapshot.floorMarks[key];
  if(marked)snapshot.floorMarks[key]=lines;
  else delete snapshot.floorMarks[key];
  render();
  // A second swipe can undo the first even while the network is slow.
  if(running)return;
  while(pendingMarks.has(key)){
   const next=pendingMarks.get(key);
   try{
    const saved=await rpc('rp_floor_marks',next);
    confirmed=saved[key];
   }catch(e){
    if(g===generation&&next===pendingMarks.get(key))status('Не удалось подтвердить отметку. Проверьте связь и повторите.',true);
   }
   if(next!==pendingMarks.get(key))continue;
   pendingMarks.delete(key);
   markRevision++;
   if(g===generation&&snapshot?.floorMarks){
    if(confirmed)snapshot.floorMarks[key]=confirmed;
    else delete snapshot.floorMarks[key];
    render();
   }
  }
 }
 async function refresh(background=false){if(loading||busy||(background&&document.hidden)){schedule();return}loading=true;const g=generation,c=cafe.id;try{const [data,flags]=await Promise.all([rpc('rp_operational_snapshot',{c}),cafeFeatures(c)]);data.features=flags;
 const revision=markRevision;
 if(flags.service_confirmation&&['owner','manager','waiter'].includes(data.me.role)){
  try{data.floorMarks=await rpc('rp_floor_marks',{c})}
  catch{data.floorMarks=null}
 }
 if(g!==generation)return;
 if(revision!==markRevision||pendingMarks.size)data.floorMarks=snapshot?.floorMarks;
 snapshot=numberedSunSea(data);
 const banner=document.getElementById('subscription-notice');
 if(banner){
  const days=flags?.days_left;
  banner.hidden=flags?.enabled!==false&&!(Number.isInteger(days)&&days>=0&&days<=5);
  banner.textContent=banner.hidden?'':flags?.enabled===false?'Приём новых заказов приостановлен':days===0?'Подписка заканчивается сегодня':
   'До окончания подписки '+days+(days===1?' день':days===5?' дней':' дня');
 }
 if(cafe.role!==data.me.role){cafe={...cafe,role:data.me.role,display_name:data.me.name};staffData=null;selfTipReady=null;if(!core.viewAllowed(cafe.role,view))view=['kitchen','bar'].includes(cafe.role)?'prep':'orders';document.getElementById('operations-root')?.dispatchEvent(new Event('app:close-sidebar'));shell()}if(data.guest_enabled&&['owner','manager','waiter'].includes(data.me.role)){incoming=await rpc('rp_guest_staff',{c,r:null,a:'pending',b:{}});incoming=incoming.concat(await rpc('rp_web_pending',{c}));if(g!==generation)return}else incoming=[];if(data.guest_services_enabled&&['owner','manager','waiter'].includes(data.me.role)){services=await rpc('rp_guest_staff',{c,r:null,a:'services',b:{}});if(g!==generation)return}else services=[];if(canReport()&&view==='report'){const period=staffReport.range(data.cafe);const result=await rpc('rp_owner_stats',{c,f:period.f,t:period.t});if(g!==generation||JSON.stringify(period)!==JSON.stringify(staffReport.range(data.cafe)))return;report=numberedSunSeaReport(result)}if(data.staff_enabled&&(selfTipReady===null||['staff','profile'].includes(view))&&(!staffData||Date.now()-staffAt>15000)){staffData=await staffAccess.call('snapshot',{cafe_id:c});if(g!==generation)return;staffAt=Date.now();selfTipReady=!!staffData.members.find(x=>x.id===data.me.id)?.tip_url}updateAlerts();render();if(data.floorMarks===null)status('Отметки выноса временно недоступны.',true);else status('Данные обновлены',false,true);}catch(e){if(g===generation){status(core.error(e)+' Показанные данные могут быть устаревшими.',true);if(/ACCESS_DENIED|AUTH_REQUIRED|CAFE_INACTIVE|CAFE_DISABLED/.test(e.message)){
 document.getElementById('subscription-notice')?.setAttribute('hidden','');
 document.getElementById('op-pending')?.replaceChildren();snapshot=null;incoming=[];services=[];staffData=null;flowHandle=null;window.staffFlow?.stop();document.getElementById('operation-dialog')?.remove();document.getElementById('op-content').textContent='Доступ приостановлен. Заказы скрыты.';clearTimeout(timer);return}}}finally{loading=false;schedule()}}
 function beep(){if(!sound||!audio)return;try{const now=audio.currentTime;[660,880].forEach((frequency,index)=>{const o=audio.createOscillator(),g=audio.createGain(),start=now+index*.14;o.type='sine';o.frequency.value=frequency;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.055,start+.025);g.gain.exponentialRampToValueAtTime(.0001,start+.27);o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+.28)})}catch{}}
 function updateAlerts(){const next=staffAlerts.signals(snapshot,incoming,services);if(staffAlerts.created(alertSignals,next).length)beep();alertSignals=next;const b=document.getElementById('op-alerts');b.hidden=!next.length;b.textContent=(language==='ru'?'Требуют внимания':'Cần chú ý')+' · '+next.length;b.classList.toggle('needs-action',!!next.length)}
 function applyPalette(){const t=(['waiter','kitchen','bar'].includes(snapshot.me?.role)?personalTheme(staffThemeKey(),snapshot.cafe.design):resolveTheme(snapshot.cafe.design))||resolveTheme('glass-aqua'),v=t.vars,root=document.getElementById('operations-root');root.dataset.palette=t.id;document.body.dataset.cafeTheme=t.id;document.body.classList.remove('app-booting');for(const [k,x] of Object.entries({'signal-text':v.signalText,bg:v.ground,ink:v.ink,muted:v.muted,panel:v.surface,line:v.line,raised:v.raised,block1:v.block1,'block1-ink':v.block1Ink,block2:v.block2,'block2-ink':v.block2Ink,block3:v.block3,'block3-ink':v.block3Ink})){root.style.setProperty('--op-'+k,x);document.body.style.setProperty('--op-'+k,x)}for(let i=1;i<=8;i++){const color=t.colors[(i-1)%t.colors.length];root.style.setProperty('--op-t'+i,color);document.body.style.setProperty('--op-t'+i,color);const ink=core.tableInk(color);root.style.setProperty('--op-t'+i+'-ink',ink);document.body.style.setProperty('--op-t'+i+'-ink',ink)}document.body.style.setProperty('--operations-bg',v.ground);for(const [k,x] of Object.entries(v))document.body.style.setProperty('--design-'+k,x)}
 function personalHeader(){const m=core.personalControls(snapshot,language,selfTipReady),host=document.getElementById('op-personal'),mobile=document.getElementById('op-personal-mobile');host.hidden=mobile.hidden=adminVisit||!snapshot.staff_enabled||!m.visible;for(const id of ['op-shift','op-shift-mobile']){const b=document.getElementById(id);b.textContent=m.shiftLabel;b.classList.toggle('on-shift',m.on);b.setAttribute('aria-pressed',m.on)}for(const id of ['op-tip','op-tip-mobile']){const b=document.getElementById(id);b.textContent=m.qrLabel+(selfTipReady?' ✓':'');b.classList.toggle('qr-missing',m.qrAttention);b.title=m.qrAttention?(language==='vi'?'Tải QR tiền boa của bạn':'Загрузите свой QR для чаевых'):''}}
 function mobileNavigation(entries){
  const root=document.getElementById('operations-root');
  let dock=root.querySelector('.cafe-dock');
  if(!root.classList.contains('staff-mode')){dock?.remove();return}
  entries=entries.filter(([id])=>['orders','prep','profile'].includes(id)||(id==='menu'&&cafe.role!=='waiter'));
  if(!dock){
   dock=document.createElement('nav');
   dock.className='cafe-dock';
   root.querySelector('.app-workspace').prepend(dock);
  }
  const labels=language==='vi'?{orders:'Đơn hàng',tables:'Bàn',menu:'Thực đơn',profile:'Hồ sơ',prep:cafe.role==='bar'?'Bar':'Bếp'}:
   {orders:'Заказы',tables:'Столы',menu:'Меню',profile:'Профиль',prep:cafe.role==='bar'?'Бар':'Кухня'};
  const html=entries.filter(([id])=>labels[id]).map(([id])=>{
   const icon=id==='tables'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>':platformChrome.icon(id==='profile'?'user':id);
   return `<button type="button" data-view="${id}" aria-current="${view===id?'page':'false'}">${icon}<span>${labels[id]}</span></button>`;
  }).join('');
  if(dock.innerHTML!==html)dock.innerHTML=html;
 }
 function tabs(){personalHeader();syncTopActions();const entries=[...(canWait()?[['orders','Заказы'],['tables','Карта столов']]:[]),...(snapshot?.me?.can_review_bills?[['history','История']]:[]),...(['kitchen','bar'].includes(cafe.role)?[['prep',cafe.role==='bar'?'Бар':'Кухня']]:[]),['menu','Меню'],...(snapshot?.staff_enabled||staffMode()?[['profile','Мой профиль']]:[]),...(canReport()?[['report','Аналитика'],...(snapshot?.staff_enabled?[['staff',cafe.role==='owner'?'Сотрудники':'Настройки кафе']]:[]),['appearance','Оформление']]:[])];const nav=document.getElementById('op-tabs'),html=entries.map(([id,title])=>`<button data-view="${id}" aria-current="${view===id?'page':'false'}">${platformChrome.icon({orders:'orders',tables:'orders',history:'report',prep:'prep',menu:'menu',report:'report',appearance:'appearance',staff:'user',profile:'user'}[id])}<span>${language==='vi'?({workbench:'Tất cả màn hình',orders:'Đơn hàng',tables:'Sơ đồ bàn',history:'Lịch sử',prep:'Bếp & Bar',menu:'Thực đơn',profile:'Hồ sơ của tôi',report:'Thống kê',staff:'Nhân viên',appearance:'Giao diện'}[id]||title):title}</span>${id==='staff'&&snapshot.pending_staff_count?`<b class="ready-badge">${snapshot.pending_staff_count}</b>`:''}</button>`).join('');if(nav.innerHTML!==html)nav.innerHTML=html;mobileNavigation(entries);document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{flowHandle?.close();flowHandle=null;view=b.dataset.view;if(['staff','profile'].includes(view)){staffData=null;staffAt=0}render();if(view==='history')loadBillHistory(null);else if(['report','staff','profile'].includes(view))refresh()})}
 function tableLabel(o){const bill=snapshot.bills.find(b=>b.id===o.bill_id);return snapshot.tables.find(t=>t.id===bill?.table_id)?.label||'—'}
 function stationText(o,s){const v=core.station(o,s);return !v.present?'нет позиций':v.served?'подано':v.ready?'готово':'готовится'}
 function serveButtons(o){return ['kitchen','bar'].filter(s=>{const v=core.station(o,s);return v.ready&&!v.served}).map(s=>`<button data-command="serve" data-order="${o.id}" data-station="${s}">${s==='bar'?'Вынести напитки':'Вынести блюда'}</button>`).join('')}
 function card(o,prep=false){if(o.guest)return '<div class="guest-original">'+guestIncoming.cards([o],session.user.id)+'</div>';const rows=o.items.filter(i=>!i.cancelled_at&&(!prep||i.station===station));return `<article class="op-order ${core.hasPending(o)?'has-ready':''}"><header><div class="op-table-number"><strong>${esc(tableLabel(o))}</strong><span>стол</span></div><div class="op-ticket-number">№ ${o.number}<br>${new Date(o.created_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</div></header><p class="op-meta">${esc(o.waiter_name_snapshot)} · ${new Date(o.created_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</p><ul>${rows.map(i=>`<li><div><strong>${i.quantity}× ${esc(core.name(i))}</strong><small>${esc(i.name_snapshot?.vi||'')}</small>${i.note?`<p>${esc(i.note)}</p>`:''}${prep?`<span>${i.served_at?'Подано':i.ready_at?'Готово':'Готовится'}</span>`:''}</div><b>${money(i.quantity*i.unit_price_minor)}</b></li>`).join('')}</ul>${o.comment?`<p>${esc(o.comment)}</p>`:''}<div class="op-stations"><span>Кухня: ${stationText(o,'kitchen')}</span><span>Бар: ${stationText(o,'bar')}</span></div><footer><strong>${money(core.total(o))}</strong><div class="op-actions">${prep?(!core.station(o,station).ready?`<button data-command="station_ready" data-order="${o.id}" data-station="${station}">${station==='bar'?'Напитки готовы':'Блюда готовы'}</button>`:''):o.status==='accepted'?`<button data-command="send" data-order="${o.id}">Передать в работу</button>`:serveButtons(o)}</div></footer></article>`}
 function serviceRequestsHtml(){return services.length?`<section class="op-service-requests" aria-label="Просьбы гостей"><h3>Гости ждут · ${services.length}</h3>${services.map(q=>`<article role="status"><strong>Стол ${esc(q.table)} · ${q.paid?'Гость сообщил об оплате — проверьте поступление':'Просит счёт'}</strong><p>${q.check?'Чек: '+esc(q.check)+' · ':''}${{cash:'Наличные',card:'Карта',qr_transfer:'Перевод по QR'}[q.method]||''} · ${new Date(q.created_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</p><div class="op-actions"><button data-service-bill="${esc(q.bill_id)}">Открыть счёт</button><button data-service-done="${esc(q.id)}">Обработано</button></div></article>`).join('')}</section>`:''}
 function tablesHtml(){return `<div class="op-grid">${snapshot.tables.map(t=>{const b=snapshot.bills.find(b=>b.table_id===t.id&&b.status==='open');const orders=b?snapshot.orders.filter(o=>o.bill_id===b.id&&o.status!=='cancelled'):[];return `<article class="op-order"><h2>Стол ${esc(t.label)}</h2><p>${t.seats} места · ${b?'Открытый счёт':'Свободен'}</p>${snapshot.guest_enabled&&canReport()?`<button data-guest-link="${t.id}">QR меню этого стола</button>`:''}${b?`<strong>${money(orders.reduce((s,o)=>s+core.total(o),0))}</strong><p>${orders.length} заказов</p><button data-bill="${b.id}" ${orders.some(o=>o.status!=='served')?'disabled':''}>Оплачено · закрыть счёт</button>${orders.some(o=>o.status!=='served')?'<small>Есть ещё не поданные позиции</small>':''}`:''}</article>`}).join('')}</div>`}
 async function loadBillHistory(day){const c=cafe.id,g=generation;try{const data=await rpc('rp_bill_history',{c,selected_day:day||null});if(g!==generation||cafe.id!==c)return;billHistory=data;render(true)}catch(e){status(core.error(e),true)}}
 // The existing history RPC enforces owner access for every requested day.
 async function loadBillHistoryRange(start,end){
  if(!start||!end||start>end){status('Укажите корректный период.',true);return}
  const c=cafe.id,g=generation;
  try{
   const index=await rpc('rp_bill_history',{c,selected_day:start});
   const days=(index.days||[]).map(x=>x.day).filter(day=>day>=start&&day<=end);
   const parts=[];
   // Small batches avoid flooding the database for long periods.
   for(let i=0;i<days.length;i+=5)parts.push(...await Promise.all(days.slice(i,i+5).map(day=>rpc('rp_bill_history',{c,selected_day:day}))));
   if(g!==generation||cafe.id!==c)return;
   const merge=key=>[...new Map(parts.flatMap(part=>part[key]||[]).map(row=>[row.id,row])).values()];
   billHistory={...index,start,end,day:null,tables:merge('tables'),bills:merge('bills'),checks:merge('checks'),orders:merge('orders')};render(true);
  }catch(e){status(core.error(e),true)}
 }
 function historySnapshot(data){if(!billHistory||billHistory.cafe_id!==data.cafe.id)return data;const merge=(a,b)=>[...new Map([...a,...b].map(x=>[x.id,x])).values()];return numberedSunSea({...data,tables:merge(data.tables,billHistory.tables||[]),bills:merge(data.bills,billHistory.bills),checks:merge(data.checks,billHistory.checks),orders:merge(data.orders,billHistory.orders)})}
 async function billQueueAction(ids,action,confirmed=false){
  if(busy||snapshot?.me.can_review_bills!==true)return;
  if(action==='delete'&&!confirmed){const d=dialog('Точно удалить?','<button type="button" id="bill-delete-confirm">Удалить</button>');d.querySelector('#bill-delete-confirm').onclick=()=>{d.close();billQueueAction(ids,action,true)};return}
  if(action==='review'&&ids.length>1&&!confirm('Отметить проверенными все показанные счета ('+ids.length+')?'))return;
  busy=true;controls();
  try{await rpc('rp_bill_queue_action',{c:cafe.id,bill_ids:ids,queue_action:action});report=null;busy=false;if(billHistory?.cafe_id===cafe.id){billHistory=await rpc('rp_bill_history',{c:cafe.id,selected_day:billHistory.day||null})}await refresh();
  }catch(e){status(core.error(e),true)}finally{busy=false;controls()}
 }

 function staffProfileTools(host){
  const vi=language==='vi',tools=document.createElement('div');
  tools.className='staff-shortcuts';
  function shortcut(label,action){
   const b=document.createElement('button');
   b.type='button';b.textContent=label;b.onclick=action;tools.append(b);
  }
  const open=id=>document.querySelector('#op-tabs [data-view="'+id+'"]')?.click();
  if(cafe.role==='waiter')shortcut(vi?'Sơ đồ bàn':'Карта столов',()=>open('tables'));
  if(cafe.role==='waiter')shortcut(vi?'Thực đơn':'Наличие блюд',()=>open('menu'));
  host.prepend(tools);
  themePicker(host,staffThemeKey(),snapshot.cafe.design,applyPalette,vi);
  const exit=document.createElement('button');
  exit.type='button';exit.className='staff-exit';exit.textContent=vi?'Đăng xuất':'Выйти';
  exit.onclick=()=>document.getElementById('op-exit').click();
  host.append(exit);
 }
 function render(force=false){if(!snapshot)return;applyPalette();tabs();const p=pending();document.getElementById('op-pending').innerHTML=p?'<div class="op-warning"><strong>Есть действие без подтверждённого результата.</strong><p>Повторная отправка использует прежний номер запроса — сервер не создаст дубль.</p><button id="op-retry">Повторить отправку</button></div>':'';document.getElementById('op-retry')?.addEventListener('click',()=>submit(p));if(!p&&snapshot.staff_enabled&&staffAccess.pending(cafe.id)){document.getElementById('op-pending').innerHTML='<div class="op-warning"><strong>Есть действие сотрудников без подтверждения сервера.</strong><p>Повторная отправка сохранит прежний номер запроса.</p><button id="op-staff-retry">Повторить действие</button></div>';document.getElementById('op-staff-retry').onclick=()=>staffWrite(retryStaff)}const host=document.getElementById('op-content');if(flowHandle?.isEditing()||host.querySelector('.range-dialog[open]'))return;if(view==='profile'&&host.querySelector('.push-settings[data-busy="true"]'))return;if(view==='staff'&&host.querySelector('.staff-role-picker[open],.staff-more[open]'))return;const tabScroll=host.querySelector('.original-flow .tabs')?.scrollLeft||0;if(force!==true&&['staff','profile','report','menu','workbench','orders','prep'].includes(view)&&host.contains(document.activeElement)&&['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)&&(view!=='report'||report!==null))return;host.classList.toggle('original-report',['report','staff','profile'].includes(view));host.classList.toggle('original-staff',['staff','profile'].includes(view));if(['orders','tables','history','prep','workbench','menu'].includes(view)){const previousAvailability=new Map([...host.querySelectorAll('.availability-toggle')].map(b=>[b.dataset.stop,b.dataset.on]));
 host.replaceChildren();const flow=document.createElement('div');host.append(flow);const flowSnapshot=adminVisit?{...snapshot,staff:[...(snapshot.staff||[]).filter(x=>x.id!==snapshot.me.id),{id:snapshot.me.id,name:snapshot.me.name,role:'owner',active:true}]}:snapshot;flowHandle=staffFlow.render(flow,{cafe:snapshot.cafe,snapshot:historySnapshot(flowSnapshot),history:billHistory?.cafe_id===snapshot.cafe.id?billHistory:null,onHistory:loadBillHistory,onHistoryRange:loadBillHistoryRange,incoming:incoming.map(previewIncoming),services,screen:view,lang:language,headerManaged:true,onCommand:submitNew,onContact:openContact,onWebAccept:id=>acceptIncoming(id),onGuestAccept:id=>acceptIncoming(id),onIncomingEdit:id=>assignWebOrder(id),incomingDraft:id=>readIncomingDraft(id),onIncomingTable:(id,table)=>saveIncomingDraft(id,{...readIncomingDraft(id),table}),onWebReject:async id=>{try{await rpc('rp_web_accept',{c:cafe.id,r:id,table_label:null,reject:true});await refresh()}catch(e){status(core.error(e),true)}},onRender:render,onNotice:text=>status(text),onShift:on_shift=>staffAction('shift',{on_shift}),onProfile:()=>{view='profile';staffData=null;render();refresh()},onQr:cafe.role==='owner'?guestLinkDialog:null,onFloorMark:setFloorMark,loadReceiptProfile:()=>staffAccess.call('snapshot',{cafe_id:flowSnapshot.cafe.id}),singleTapPrint:true,onIssueBill:async(body,r,codes)=>{
   const mode=await window.receiptPrinter.issue({rpc,c:flowSnapshot.cafe.id,body,r,codes,vi:language==='vi',
    notice:(message,failed)=>window.saveNotice.show(message,failed)});
   await refresh();
   return mode;
  },onCloseWithoutPrint:async(b,r)=>{try{await rpc('rp_bill_close_without_print',{c:cafe.id,r,b});report=null;await refresh();return true}catch(e){status(core.error(e),true);return false}}, onReview:ids=>billQueueAction(ids,'review'),onDeleteBill:id=>billQueueAction([id],'delete'),onRestoreBill:id=>billQueueAction([id],'restore'),onMenu:renderMenu});
 for(const button of host.querySelectorAll('.availability-toggle')){
  const old=previousAvailability.get(button.dataset.stop);
  if(old!==undefined&&old!==button.dataset.on)button.classList.add('changed');
 }
 if(cafe.role==='waiter'&&['tables','menu'].includes(view)){
  const back=document.createElement('button');
  back.type='button';back.className='staff-back';back.textContent=language==='vi'?'← Hồ sơ':'← Профиль';
  back.onclick=()=>document.querySelector('#op-tabs [data-view="profile"]')?.click();host.prepend(back);
 }
 const tabStrip=host.querySelector('.original-flow .tabs');if(tabStrip)tabStrip.scrollLeft=tabScroll;}else if(view==='menu'){renderMenu(host);}else if(view==='appearance'){host.innerHTML=`<h2>Оформление кафе</h2><p>Выберите оформление для кафе. Сотрудники могут настроить тему на своём устройстве.</p><div class="op-palettes">${THEMES.map(t=>`<button data-palette="${t.id}" aria-pressed="${themeId(snapshot.cafe.design)===t.id}"><strong>${esc(t.name)}</strong><small>${esc(t.note)}</small><span>${t.colors.map(c=>`<i style="background:${c}"></i>`).join('')}</span></button>`).join('')}</div>`;host.querySelectorAll('[data-palette]').forEach(b=>b.onclick=()=>submitNew('design',{design:b.dataset.palette}));
 if(adminVisit){
  const design=document.createElement('button');
  design.type='button';design.textContent='Оформление меню';
  design.onclick=()=>menuEditor.open(cafe,dialog,rpc,true);
  host.prepend(design);
 }
 }else if(['staff','profile'].includes(view)){if(!staffData){
  host.innerHTML=snapshot.staff_enabled?'<p>Загружаем данные кафе…</p>':'';
  if(staffMode()&&view==='profile')staffProfileTools(host);
 }else{const profileData=adminVisit&&view==='profile'?{...staffData,members:[...staffData.members,{id:snapshot.me.id,name:snapshot.me.name,role:'owner',active:true,tip_url:''}]}:staffData;const options={cafe:snapshot.cafe,data:profileData,lang:language,headerManaged:!staffMode(),platformAdmin:adminVisit,onAction:staffAction,onPrinter:printerSettings,onRole:async selected_role=>{try{await rpc('rp_switch_role',{c:cafe.id,selected_role});staffData=null;await refresh()}catch(e){status(core.error(e),true)}},onApprove:approveStaff,onUpload:staffUpload,onRefresh:()=>{staffData=null;refresh()},onNotice:text=>status(text)};staffUi[view==='staff'?'render':'profile'](host,options);if(view==='profile'&&['owner','manager','waiter'].includes(cafe.role))window.orderPush?.render(host,cafe);
 if(view==='profile'&&(adminVisit||cafe.role==='owner')){
  const info=document.createElement('button');info.textContent=language==='vi'?'Thông tin quán':'О кафе';
  info.onclick=()=>menuEditor.open({...snapshot.cafe,slug:cafe.slug||snapshot.cafe.slug},dialog,rpc);
  host.prepend(info);
 }
 if(view==='profile')window.sessionControls?.mount(host,client,language);
 if(view==='profile'&&staffMode())staffProfileTools(host)}}else if(view==='report'){staffReport.render(host,{cafe:snapshot.cafe,snapshot,report,lang:language,onPeriod:()=>{report=null;render();refresh()}});}host.querySelectorAll('[data-guest-reject]').forEach(b=>b.onclick=()=>{const d=dialog('Отклонить гостевой заказ?','<p>Гость увидит, что заказ отклонён. Он не будет передан на кухню или в бар.</p><button id="guest-reject-confirm">Отклонить заказ</button>');d.querySelector('#guest-reject-confirm').onclick=()=>submitNew('guest_reject',{submission_id:b.dataset.guestReject})});host.querySelectorAll('[data-service-done]').forEach(b=>b.onclick=()=>submitNew('guest_service_done',{service_id:b.dataset.serviceDone}));host.querySelectorAll('[data-service-bill]').forEach(b=>b.onclick=()=>closeBill(b.dataset.serviceBill));host.querySelectorAll('[data-guest-accept]').forEach(b=>b.onclick=()=>submitNew('guest_accept',{submission_id:b.dataset.guestAccept}));host.querySelectorAll('[data-guest-link]').forEach(b=>b.onclick=()=>guestLinkDialog(b.dataset.guestLink));host.querySelectorAll('[data-menu-toggle]').forEach(b=>b.onclick=()=>{const item=snapshot.menu.find(i=>i.id===b.dataset.menuToggle);submitNew('stop',{item_id:item.id,stopped:!item.stopped})});host.querySelectorAll('[data-bill]').forEach(b=>b.onclick=()=>closeBill(b.dataset.bill));host.querySelectorAll('[data-command]').forEach(b=>b.onclick=()=>{const o=snapshot.orders.find(o=>o.id===b.dataset.order);submitNew(b.dataset.command,{order_id:o.id,version:o.version,...(b.dataset.station?{station:b.dataset.station}:{})})});controls()}
 function renderMenu(host){host.innerHTML=`<h2>Меню на сервере · ${snapshot.menu.length}</h2><p>Цена сохраняется в заказе и не меняется задним числом.</p><div class="op-menu">${snapshot.menu.map(i=>`<article><strong>${esc(core.name(i))}</strong><span>${i.price_minor===null?'Цену уточняйте':money(i.price_minor)}</span><small>${i.station==='bar'?'Бар':'Кухня'} · ${!i.active?'Скрыто':i.stopped?'Закончилось':'Доступно'}</small>${i.active&&(['owner','manager'].includes(cafe.role)||cafe.role===i.station)?`<button type="button" role="switch" class="availability-toggle" aria-checked="${!i.stopped}" aria-label="Доступность: ${esc(core.name(i))}" data-menu-toggle="${i.id}"><span aria-hidden="true"></span><b>${i.stopped?'Выключено':'Доступно'}</b></button>`:''}</article>`).join('')}</div>`;}
 function dialog(title,body){document.getElementById('operation-dialog')?.remove();const d=document.createElement('dialog');d.id='operation-dialog';d.innerHTML=`<h2>${esc(title)}</h2>${body}<button type="button" id="op-dialog-close">Отмена</button>`;document.body.append(d);d.querySelector('#op-dialog-close').onclick=()=>{if(!busy)d.close()};d.showModal();return d}
 async function staffWrite(fn,notice){if(busy||pending()){status('Сначала завершите предыдущее действие.',true);return}busy=true;controls();document.getElementById('op-notice').hidden=true;try{const result=await fn();document.getElementById('operation-dialog')?.close();staffData=null;staffAt=0;selfTipReady=null;if(notice && !result?.reissue_required)window.saveNotice.show(language==='vi'?'Đã lưu thay đổi':notice);
 status(result?.reissue_required?'Приглашение сохранено. Перевыпустите ссылку, чтобы получить новый QR.':'Сервер подтвердил сохранение.');return result}catch(e){status(staffAccess.error(e),true);const note=document.getElementById('op-notice');note.hidden=false;note.replaceChildren();const text=document.createElement('p');text.textContent=staffAccess.error(e);note.append(text);if(staffAccess.pending(cafe.id)||staffAccess.hasUpload(cafe.id)){const retry=document.createElement('button');retry.textContent='Повторить действие';retry.onclick=()=>staffWrite(()=>staffAccess.hasUpload(cafe.id)?staffAccess.retryUpload(cafe.id):retryStaff());note.append(retry)}const field=document.querySelector('[data-form-error]');if(field)field.textContent=staffAccess.error(e);return null}finally{busy=false;controls();await refresh()}}
 async function retryStaff(){const request=staffAccess.pending(cafe.id),result=await staffAccess.retry(cafe.id);if(request?.command==='invite_create'&&result.token)staffUi.acceptInvite(cafe.id,session.user.id,{...request.body,...result});return result}
 const staffAction=(action,body)=>staffWrite(()=>staffAccess.command(cafe.id,action,body),{
   reviews:'Ссылки сохранены',member_set:'Изменения сохранены',asset_remove:'QR-код удалён'
 }[action]);
 async function openContact(ticket){
  const ru=language!=='vi',id=cafe.id;
  const d=dialog(ru?'Связь с гостем':'Liên hệ khách','<p role="status">…</p>');
  const content=d.querySelector('p');
  const timer=setTimeout(()=>d.close(),30000);
  d.addEventListener('close',()=>{clearTimeout(timer);d.remove()},{once:true});
  try{
   const phone=await rpc('rp_open_contact',{c:id,ticket});
   if(!d.open||cafe?.id!==id)return;
   if(!/^\+[1-9]\d{7,14}$/.test(phone))throw Error('UNAVAILABLE');
   const link=document.createElement('a');
   link.href='tel:'+phone;link.textContent=phone;link.style.color='inherit';
   content.replaceChildren(link);
  }catch{content.textContent=ru?'Контакт недоступен.':'Không có thông tin liên hệ.'}
 }
 function staffUpload(kind,file){
  if(!file)return;
  const id=cafe.id;
  const upload=()=>staffWrite(()=>staffAccess.upload(id,kind,file),'QR-код сохранён');
  if(kind!=='payment')return upload();
  if(!['image/webp','image/png','image/jpeg'].includes(file.type)){
   saveNotice.show('Выберите изображение PNG, JPEG или WebP',true);return;
  }
  const d=dialog('Проверка QR для оплаты','<p></p><img alt="QR для оплаты" style="display:block;width:min(100%,260px);margin:auto"><p>Проверьте получателя в банковском приложении перед публикацией.</p><button type="button" data-publish disabled>Подтверждаю получателя</button>');
  d.querySelector('p').textContent=snapshot.cafe.name;
  const image=d.querySelector('img'),button=d.querySelector('[data-publish]');
  const url=URL.createObjectURL(file);
  image.onload=()=>button.disabled=false;
  image.onerror=()=>{d.close();saveNotice.show('Не удалось прочитать QR',true)};
  d.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
  image.src=url;
  button.onclick=()=>{
   if(id!==cafe?.id||!d.open||busy)return;
   d.close();upload();
  };
 }
 function approveStaff(request_id,role){const d=dialog('Одобрить сотрудника',`<p>Проверьте личность сотрудника по знакомому каналу связи. Введите код, который он получил после заявки. Роль: ${esc(roleNames[role])}.</p><form><label>Код заявки<input name="code" required pattern="[A-Fa-f0-9]{8}" maxlength="8" autocomplete="off"></label><button type="submit">Одобрить доступ</button><p data-form-error role="alert"></p></form>`);d.querySelector('form').onsubmit=e=>{e.preventDefault();const code=String(new FormData(e.target).get('code')||'').trim();staffWrite(()=>staffAccess.call('approve',{cafe_id:cafe.id,request_id,code,role}))}}
 async function printerSettings(){return window.lanPrinterUi.open({cafe,dialog,esc,status})}
 const incomingDraftKey=id=>'rp_incoming_draft:'+cafe.id+':'+session.user.id+':'+id;
 function readIncomingDraft(id){try{return JSON.parse(sessionStorage.getItem(incomingDraftKey(id))||'null')}catch{return null}}
 function saveIncomingDraft(id,value){sessionStorage.setItem(incomingDraftKey(id),JSON.stringify(value))}
 function previewIncoming(g){const x=structuredClone(g),draft=readIncomingDraft(g.id);if(draft){x.table=draft.table||x.table;x.comment=draft.comment||'';x.wishes=draft.wishes||[];x.checks.forEach((ck,ci)=>{ck.items.forEach((i,ii)=>i.note=draft.checks?.[ci]?.items?.[ii]?.note??i.note);for(const added of draft.additions?.[ci]?.items||[]){const item=snapshot.menu.find(m=>m.id===added.id);if(item)ck.items.push({id:item.id,names:item.names,price:item.price_minor,quantity:added.quantity,note:added.note})}})}for(const ck of x.checks)for(const i of ck.items){const menu=snapshot.menu.find(m=>m.id===i.id);if(menu)i.names=menu.names}return x}
 function assignWebOrder(id){const guest=incoming.find(g=>g.id===id);if(!guest)return false;const d=dialog('Заказ · заметки и блюда','<div id="incoming-editor"></div>');incomingEditor.render(d.querySelector('#incoming-editor'),{guest,tables:snapshot.tables,menu:snapshot.menu,draft:readIncomingDraft(id),onSubmit:async b=>{saveIncomingDraft(id,b);d.close();render();window.saveNotice.show(language==='vi'?'Đã lưu bản nháp':'Черновик заказа сохранён')}});return false}
 async function acceptAndPrint(c,r,a,b){
  try{
   return await window.receiptPrinter.accept({rpc,c,r,a,b,vi:language==='vi',
    notice:(msg,bad)=>window.saveNotice.show(msg,bad)});
  }catch(e){
   if(String(e.message||'').includes('BRIDGE_OFFLINE'))throw Error('KITCHEN_ROUTE_OFFLINE');
   throw e;
  }
 }
 async function acceptIncoming(id){const guest=incoming.find(g=>g.id===id);if(!guest||busy)return false;if(guest.repeat_contact&&!confirm(language==='vi'?'Khách đã xác nhận đơn mới?':'С этого номера уже заказывали за последние 15 минут. Гость подтвердил новый заказ?'))return false;const draft=readIncomingDraft(id)||{},table=String(draft.table||(guest.channel?'':guest.table)).trim();if(!table&&guest.channel!=='online'){status('Введите номер стола в карточке заказа.',true);document.querySelector('[data-incoming-table="'+id+'"]').focus();return false}const key='rp_incoming_accept:'+cafe.id+':'+id;let request;try{request=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}request=request||{r:crypto.randomUUID(),b:{submission_id:id,table,comment:draft.comment||'',wishes:draft.wishes||[],checks:draft.checks||guest.checks.map(ck=>({items:ck.items.map(i=>({note:i.note||''}))})),additions:draft.additions||[]}};sessionStorage.setItem(key,JSON.stringify(request));busy=true;controls();try{await acceptAndPrint(cafe.id,request.r,'prepare_incoming',request.b);sessionStorage.removeItem(key);sessionStorage.removeItem(incomingDraftKey(id));return true}catch(e){if(core.definitive(e))sessionStorage.removeItem(key);status(core.error(e),true);return false}finally{busy=false;controls();await refresh()}}


 function guestLinkDialog(table_id){if(snapshot.menu.some(i=>String(i.external_key||'').startsWith('sunsea|'))){const url='https://dellviktoriapro.github.io/qr-menu/sun-sea/order.html?channel=table',d=dialog('QR для заказа Sun&Sea','<p>Этот QR открывает заказ без назначения стола. Официант указывает стол при принятии.</p><div id="web-order-qr"></div><button id="copy-web-order">Скопировать ссылку</button><p id="web-order-copy" role="status"></p>');new QRCode(d.querySelector('#web-order-qr'),{text:url,width:220,height:220,colorDark:'#193c32',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});d.querySelector('#copy-web-order').onclick=async()=>{try{await navigator.clipboard.writeText(url);d.querySelector('#web-order-copy').textContent='Ссылка скопирована'}catch{d.querySelector('#web-order-copy').textContent='Не удалось скопировать ссылку'}};return}const d=dialog('QR меню для стола',`<p>Эта ссылка разрешает гостям стола отправлять заказы в ваше кафе.</p><form><label><input type="checkbox" name="replace"> Перевыпустить QR: прежняя ссылка и гостевые сессии перестанут действовать.</label><button type="submit">Создать QR</button><p data-form-error role="alert"></p></form>`);d.querySelector('form').onsubmit=e=>{e.preventDefault();submitNew('guest_table_link',{table_id,replace:new FormData(e.target).get('replace')==='on'})}}
 function showGuestQr(result){if(!result.table_token){status('Ссылка уже создана. Для нового QR откройте создание и подтвердите перевыпуск.',true);return}const menuPath=snapshot.menu.some(i=>String(i.external_key||'').startsWith('sunsea|'))?'sun-sea/test-order.html':'chez-oanh/';const url='https://dellviktoriapro.github.io/qr-menu/'+menuPath+'#table='+result.table_token;const d=dialog('Стол '+result.table+' · QR меню','<div id="guest-qr"></div><p>Сохраните этот QR. Повторное создание потребует перевыпуска.</p><button type="button" id="guest-qr-save">Скачать табличку QR</button><button type="button" id="guest-link-copy">Скопировать ссылку</button><a id="guest-link-open" target="_blank" rel="noopener noreferrer">Открыть меню стола</a>');new QRCode(d.querySelector('#guest-qr'),{text:url,width:224,height:224,colorDark:'#152235',colorLight:'#fff',correctLevel:QRCode.CorrectLevel.M});d.querySelector('#guest-link-open').href=url;d.querySelector('#guest-qr-save').onclick=()=>{const qr=d.querySelector('#guest-qr canvas');if(!qr){status('QR ещё создаётся. Попробуйте через секунду.',true);return}const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1748;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff8ed';ctx.fillRect(0,0,1240,1748);ctx.fillStyle='#23374d';ctx.fillRect(0,0,1240,390);ctx.textAlign='center';ctx.fillStyle='#fff8ed';ctx.font='600 52px sans-serif';ctx.fillText(cafe.name,620,130,1120);ctx.fillStyle='#ff791e';ctx.font='700 116px sans-serif';ctx.fillText('СТОЛ / TABLE '+result.table,620,295,1120);ctx.fillStyle='#fff';ctx.fillRect(200,490,840,840);ctx.imageSmoothingEnabled=false;ctx.drawImage(qr,284,574,672,672);ctx.fillStyle='#23374d';ctx.font='600 42px sans-serif';ctx.fillText('Меню и заказ · Menu & order',620,1420);ctx.font='36px sans-serif';ctx.fillText('Отсканируйте QR на вашем столе',620,1500);ctx.fillText('Scan the QR on your table',620,1560);ctx.fillText('Quét mã QR trên bàn để gọi món',620,1620);const a=document.createElement('a');a.download='menu-table-'+String(result.table).replace(/[^a-zA-Z0-9-]/g,'_')+'.png';a.href=canvas.toDataURL('image/png');a.click()};d.querySelector('#guest-link-copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);status('Ссылка стола скопирована.')}catch{status('Не удалось скопировать. Используйте QR.',true)}}}
 function createOrder(){if(pending()){status('Сначала завершите неподтверждённое действие.',true);return}const options=snapshot.menu.filter(i=>i.active&&!i.stopped&&i.price_minor!==null);const d=dialog('Записать заказ',`<form id="op-order-form"><label>Стол<select name="table" required>${snapshot.tables.map(t=>`<option>${esc(t.label)}</option>`).join('')}</select></label><label>Чек<input name="check" maxlength="80" value="Общий счёт" required></label><div id="op-draft-lines"></div><button type="button" id="op-add-line">+ Позиция</button><label>Комментарий к заказу<textarea name="comment" maxlength="1000"></textarea></label><button type="submit">Сохранить заказ на сервере</button><p data-form-error role="alert"></p></form>`);const add=()=>{const row=document.createElement('div');row.className='op-draft-line';row.innerHTML=`<label>Блюдо<select name="item">${options.map(i=>`<option value="${i.id}">${esc(core.name(i))} · ${money(i.price_minor)}</option>`).join('')}</select></label><label>Количество<input name="quantity" type="number" min="1" max="99" value="1" required></label><label>Пожелания к позиции<input name="note" maxlength="300" placeholder="Например, без льда"></label><button type="button">Удалить позицию</button>`;row.querySelector('button').onclick=()=>row.remove();d.querySelector('#op-draft-lines').append(row)};add();d.querySelector('#op-add-line').onclick=()=>{if(d.querySelectorAll('.op-draft-line').length<100)add()};d.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),items=[...d.querySelectorAll('.op-draft-line')].map(row=>({id:row.querySelector('[name=item]').value,quantity:Number(row.querySelector('[name=quantity]').value),note:row.querySelector('[name=note]').value}));if(!items.length){d.querySelector('[data-form-error]').textContent='Добавьте хотя бы одну позицию.';return}submitNew('order_create',{table:f.get('table'),check:f.get('check'),comment:f.get('comment'),lang:'ru',items})}}
 function closeBill(id){const b=snapshot.bills.find(b=>b.id===id);if(!b||b.status!=='open'){status('Этот счёт уже закрыт. Список столов обновлён.',true);refresh();return}const checks=snapshot.checks.filter(c=>c.bill_id===id);const d=dialog('Подтвердить оплату',`<p>Отметьте способ оплаты каждого чека. Это запись сотрудника, не проверка банка.</p><form>${checks.map(c=>`<label>${esc(c.label)}<select data-check="${c.id}" required><option value="">Выберите способ</option>${[['cash','Наличные'],['card','Карта'],['qr_transfer','Перевод по QR']].map(([k,n])=>`<option value="${k}" ${services.some(q=>q.bill_id===id&&(!q.check||q.check===c.label)&&q.method===k)?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}<button>Оплата получена · закрыть</button></form>`);d.querySelector('form').onsubmit=e=>{e.preventDefault();if(!window.confirm('Точно закрыть счёт?'))return;submitNew('bill_close',{bill_id:id,version:b.version,payments:Object.fromEntries([...d.querySelectorAll('[data-check]')].map(el=>[el.dataset.check,el.value]))})}}
 function submitNew(a,b){if(busy||pending()){status('Сначала завершите предыдущее действие.',true);return}const request={c:cafe.id,r:crypto.randomUUID(),a,b};try{sessionStorage.setItem(key(),JSON.stringify(request))}catch{status('Браузер не сохраняет состояние запроса. Разрешите хранение данных перед отправкой.',true);return}return submit(request)}
 async function submit(request){if(busy||request.c!==cafe.id)return;busy=true;controls();document.getElementById('op-notice').hidden=true;status('Отправляем действие на сервер…');try{const kitchen=request.a==='send'||(['order_create','order_edit'].includes(request.a)&&request.b.send===true);
 const result=kitchen?await acceptAndPrint(request.c,request.r,request.a,request.b):await rpc(request.a.startsWith('guest_')?'rp_guest_staff':'rp_operational_command',request.a.startsWith('guest_')?{...request,a:request.a.slice(6)}:request);sessionStorage.removeItem(key());document.getElementById('operation-dialog')?.close();if(!result?.print_jobs?.length && ['order_edit','order_create','design'].includes(request.a)){
   window.saveNotice.show(language==='vi'?'Đã lưu thay đổi':request.a==='design'?'Оформление сохранено':'Заказ сохранён');
 }
 status('Сервер подтвердил сохранение.');if(request.a==='guest_table_link')showGuestQr(result);return result;}catch(e){const definitive=core.definitive(e);if(definitive)sessionStorage.removeItem(key());if(/BILL_NOT_OPEN/.test(String(e.message||''))){flowHandle?.close();flowHandle=null}status(core.error(e),true);const notice=document.getElementById('op-notice');notice.hidden=false;notice.textContent=core.error(e);const msg=document.querySelector('[data-form-error]');if(msg)msg.textContent=core.error(e);const sheet=document.querySelector('#flow-sheet:not([hidden]) #flow-sheetIn');if(sheet){sheet.querySelector('.flow-form-error')?.remove();const problem=document.createElement('div');problem.className='flow-form-error';problem.setAttribute('role','alert');problem.textContent=core.error(e);sheet.prepend(problem);if(/VERSION_CONFLICT/.test(e.message)){const again=document.createElement('button');again.textContent='Загрузить актуальный заказ';again.onclick=()=>{flowHandle?.close();flowHandle=null;render()};problem.append(again)}}}finally{busy=false;controls();render();await refresh()}}
 async function start(s){if(!s)return false;const list=await rpc('rp_my_cafes',{});if(!list.length||list.some(c=>c.platform_admin))return false;adminVisit=false;session=s;staffAccess.bindUser(s.user.id);cafes=list;cafe=list.find(c=>c.id===new URLSearchParams(location.search).get('cafe'))||list[0];view=['kitchen','bar'].includes(cafe.role)?'prep':'orders';generation++;shell();await refresh();return true}
 async function openAdmin(s,id,initialView='orders'){const list=await rpc('rp_my_cafes',{}),target=list.find(c=>c.id===id&&c.platform_admin);if(!target)throw Error('ADMIN_REQUIRED');adminVisit=true;session=s;staffAccess.bindUser(s.user.id);cafes=list;cafe=target;view=initialView==='staff'?'staff':'orders';generation++;shell();await refresh();if(!snapshot)throw Error('Не удалось загрузить кабинет кафе');return true}
 function stop(){adminVisit=false;selfTipReady=null;incoming=[];services=[];alertSignals=[];sound=false;flowHandle=null;window.staffFlow?.stop();staffData=null;staffAt=0;window.staffUi?.reset();window.staffAccess?.bindUser(null);session=null;cafe=null;snapshot=null;report=null;billHistory=null;generation++;clearTimeout(timer);document.getElementById('operations-root')?.dispatchEvent(new Event('app:close-sidebar'));document.getElementById('operations-root')?.remove();document.getElementById('operation-dialog')?.remove();document.body.classList.remove('operations-mode');document.body.style.removeProperty('--operations-bg');for(const k of Array.from(document.body.style))if(k.startsWith('--op-'))document.body.style.removeProperty(k)}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session&&cafe)refresh(true)});window.addEventListener('online',()=>{if(session&&cafe)refresh(true)});
 return {start,openAdmin,stop};
})();
