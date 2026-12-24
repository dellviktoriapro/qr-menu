# Compile original waiter, kitchen, bill and editor functions against server callbacks.
from pathlib import Path
import json
import runpy
HERE=Path(__file__).resolve().parent
def build():
 s=(HERE.parent/'ops/tpl.html').read_text(encoding='utf-8')
 categories={section['id']:{k:section['n'][k] for k in ('ru','vi')} for venue in ('chez','sunsea') for section in runpy.run_path(str(HERE.parent/venue/'data.py'))['S']}
 def cut(a,b):return s[s.index(a):s.index(b,s.index(a))]
 chunks=[cut('const WISH=','const G='),cut('const esc=','/* sound */'),cut('function reqTxt','function newOrder'),cut('function forMe','function accept'),cut('function billOrders','function closeBill'),cut('function serveActions','function kReady'),cut('function stationItems','function simulate'),cut('function orderLines','function rGuest'),cut('function oCard(o,mode)','/* --- owner --- */'),cut('let stopQ=','const ROLE_OPTS=')]
 chunks[-1]=chunks[-1].replace('class="btn sm ${out?"":"outb"}" type="button" data-stop=', 'class="btn sm availability-toggle ${out?"":"outb"}" type="button" role="switch" aria-checked="${!out}" aria-label="${esc((l==="ru"?"Доступность: ":"Tình trạng: ")+coName(d,l))}" data-stop=').replace('${esc(out?t("stopBack"):t("stopOut"))}', '<span aria-hidden="true"></span><b>${esc(out?(l==="ru"?"Выключено":"Đã tắt"):(l==="ru"?"Доступно":"Có món"))}</b>')
 chunks[-1]=chunks[-1].replace('let stopQ="";', 'let stopQ=ST.stopQ||"";').replace('stopQ=qi.value;flt()', 'stopQ=qi.value;ST.stopQ=stopQ;save();flt()')
 chunks=[x.replace('const live=()=>ST.orders.filter(o=>!o.seed);','const live=()=>ST.orders.filter(o=>!o.seed&&(!o.bill||!ST.bills[o.bill]?.closed));').replace('const g={};','const g=Object.create(null);').replace('const r={};','const r=Object.create(null);').replace('hour:"2-digit",minute:"2-digit"','timeZone:snapshot.cafe.timezone||"Asia/Ho_Chi_Minh",hour:"2-digit",minute:"2-digit"').replace('const mineO=o.waiter===ST.me;', "const mineO=o.waiter===ST.me||['owner','manager'].includes(snapshot.me.role);").replace('${o.table}', '${esc(o.table)}').replace('${b.table}', '${esc(b.table)}') for x in chunks]
 # The waiter sends a new order directly to work; the server records acceptance
 # and cooking in one idempotent guest command.
 chunks=[x.replace('${esc(t("accept"))}', '${ST.lang==="ru"?"Принять":"Nhận đơn"}')
          .replace('if(o.status==="served"&&bOpen)actions=', 'if(o.status==="served"&&bOpen)actions=') for x in chunks]
 chunks=[x.replace('class="oc v2 s-${o.status}','class="oc v2 s-${o.status}${o.comment?.startsWith("ОНЛАЙН ЗАКАЗ")?" is-online":""}') for x in chunks]
 chunks=[x.replace('${wishHTML(o,l)}', '${wishHTML(o,l)}${contactAction(o)}') for x in chunks]
 chunks[-2]=chunks[-2].replace('const timeRef=o.status===', 'const timeRef=(o.status===').replace('o.servedAt;', 'o.servedAt)||o.createdAt;')
 chunks[-2]=chunks[-2].replace('const filt=o=>f==="all"||o.items.some(i=>M[i.mid].st===(f==="bar"?"b":"k"));', 'const filt=o=>(f==="all"||o.items.some(i=>M[i.mid].st===(f==="bar"?"b":"k")))&&!(f!=="all"&&o.stationServedAt?.[f]);')
 # Original bill close used synchronous local mutation. Wait for the actual receipt instead.
 chunks[-2]=chunks[-2].replace('ED.table=Math.max(1,+tb.value||1)','ED.table=tb.value')
 chunks[-2]=chunks[-2].replace('$("sheet").addEventListener("click",e=>{if(e.target===$("sheet"))closeEditor()});','')
 chunks[-2]=chunks[-2].replace('$("bClose").onclick=e=>','$("bClose").onclick=async e=>').replace('if(!btn.dataset.arm){btn.dataset.arm="1";btn.textContent=t("closeSure");return}closeBill(bid,{...PM});closeEditor();','if(!window.confirm(t("closeSure")))return;if(!await closeBill(bid,{...PM}))return;closeEditor();')
 # Keep the original order renderers; use the server shell for personal controls.
 chunks=[x.replace('${on?"":`<div class="alert red"><span>${esc(t("offNote"))}</span></div>`}', '') for x in chunks]
 chunks=[x.replace('...groups,["tables",t("tTables"),bills]];', '...groups,["tables",t("tTables"),bills],["closed",ST.lang==="ru"?"Закрытые · 24 часа":"Đã đóng · 24 giờ",Object.values(ST.bills).filter(b=>b.closed&&b.closedAt>Date.now()-86400000&&billOrders(b.id).length).sort((a,b)=>b.closedAt-a.closedAt)]];') for x in chunks]
 chunks=[x.replace('const tabs=[["all",ST.lang==="ru"?"Все":"Tất cả",groups.flatMap(g=>g[2])],...groups,', 'const tabs=[["new",ST.lang==="ru"?"Новые":"Mới",groups[0][2]],["all",ST.lang==="ru"?"В работе":"Đang xử lý",groups.slice(1).flatMap(g=>g[2]).concat(L.filter(o=>o.status==="served"))],') for x in chunks]
 # Keep the selected queue visible after an action. Mobile exposes the four live queues;
 # paid receipts remain available from the tables screen.
 chunks=[x.replace('if(a==="accept"){accept(id);ST.wtab="cooking";save();render()}', 'if(a==="accept"){accept(id)}')
          .replace('ST.wtab="cooking";save();closeEditor();render()', 'save();closeEditor();render()') for x in chunks]
 chunks=[x.replace('const cur=tabs.find(x=>x[0]===ST.wtab)||tabs[0];', 'const visibleTabs=tabs.filter(tab=>tab[0]!=="tables");const cur=tabs.find(x=>x[0]===(options.screen==="tables"?"tables":options.screen==="history"?"closed":ST.wtab))||visibleTabs[0];')
          .replace('${tabs.map(([k,lab,arr])=>', '${visibleTabs.map(([k,lab,arr])=>')
          .replace('const bills=Object.values(ST.bills).filter(b=>!b.closed&&billOrders(b.id).some(o=>!o.seed));', 'const bills=Object.values(ST.bills).filter(b=>!b.closed);') for x in chunks]
 chunks=[x.replace('b.closed&&b.closedAt>Date.now()-86400000&&billOrders(b.id).length','b.closed&&!b.deletedAt&&b.closedAt>Date.now()-86400000&&billOrders(b.id).length') for x in chunks]
 chunks=[x.replace('cur[0]==="all"?groups.map', 'cur[0]==="closed"?closedPanel(cur[2]):cur[0]==="all"?groups.map') for x in chunks]
 chunks=[x.replace('cur[0]==="all"?groups.map(([id,n,rows])=>`<section class="flow-section" data-flow="${id}" data-count="${rows.length}"><h3>${esc(n)} <span class="${id===\'ready\'&&rows.length?\'ready-badge\':\'\'}">${rows.length}</span></h3>${cards(rows)}</section>`).join("")', 'cur[0]==="all"?cards(cur[2])') for x in chunks]
 chunks=[__import__('re').sub(r'<button type="button" id="waiterHistory">.*?</button>', '', x) for x in chunks]
 chunks=['\n'.join(line for line in x.splitlines() if 'el.querySelector("#waiterHistory").onclick' not in line) for x in chunks]
 table_body='''const tablesBody=()=>hallMap();'''
 chunks=[__import__('re').sub(r'const tablesBody=\(\)=>[^\n]+', table_body, x) for x in chunks]
 # A swipe invokes an explicit action, never whichever button happens to be last.
 chunks=[x.replace('const btn=[...c.querySelectorAll(".of .btn:not(.ghost)")].pop();', 'const btn=c.querySelector("[data-a=accept]")||(c.classList.contains("s-served")?c.querySelector(".of [data-a=bill]"):null);') for x in chunks]
 chunks=[x.replace('<span class="tot">${vnd(tot(o))}', '<span class="tot"><small>${ST.lang==="vi"?"Tổng":"Итого"}</small>${vnd(tot(o))}')
          .replace('${esc(stLabel(o.status))}', '${o.status==="ready"&&ST.lang==="ru"?"Готово к подаче":esc(stLabel(o.status))}') for x in chunks]
 chunks=[x.replace('  swipeCards(el);', '') for x in chunks]
 chunks=[x.replace('const on=ST.shift[ST.me];const L=live();','const on=ST.shift[ST.me];const L=live().filter(o=>!o.bill||!ST.bills[o.bill]?.closed);') for x in chunks]
 chunks=[x.replace('else if(["cooking","ready"].includes(o.status))actions=serveActions(o);','else if(["cooking","ready"].includes(o.status))actions="";') for x in chunks]
 # Service confirmation is no longer a waiter action; keep kitchen readiness independent.
 chunks=['\n'.join('function serveActions(o){return ""}' if line.startswith('function serveActions(o)') else line for line in x.splitlines()) for x in chunks]
 # Availability is managed from the dedicated Menu screen.
 chunks=[x.replace('const f=ST.ktab;const L=live();', 'const f=ST.ktab==="stop"?"all":ST.ktab;const L=live();').replace(',["stop",t("kStop")]', '') for x in chunks]
 chunks=[__import__('re').sub(r'--tc:var\(--t(\$\{[^}]+\})\)',r'--tc:var(--t\1);--tc-ink:var(--t\1-ink)',x) for x in chunks]
 chunks=[x.replace('if(o.status==="served"&&bOpen)actions=', 'if(o.status==="served"&&bOpen)actions=')
          .replace('<button class="btn ghost sm" type="button" data-a="more" data-id="${o.id}">+ ${esc(t("addMore"))}</button><button class="btn sm"', '<button class="btn sm"')
          .replace('  const lateAttr=o.status==="new"?', '  if(bOpen&&o.status!=="new")actions=`<button class="btn ghost sm" type="button" data-a="more" data-id="${o.id}">${ST.lang==="ru"?"Дозаказ":"Gọi thêm"}</button>`+actions;\n  if(options.singleTapPrint && bOpen && o.status!=="new" && features.split!==false && billOrders(o.bill).reduce((n,a)=>n+a.items.reduce((k,i)=>k+i.qty,0),0)>1)actions+=`<button type="button" class="btn ghost sm" data-split-bill="${o.bill}">${ST.lang==="ru"?"Разделить счёт":"Tách hóa đơn"}</button>`;\n  const lateAttr=o.status==="new"?') for x in chunks]
 chunks=[x.replace('${esc(t("table"))}</small><b>${esc(o.table)}','${String(o.table).startsWith("№")?"Online":esc(t("table"))}</small><b>${esc(o.table)}') for x in chunks]
 layout=json.loads((HERE.parent/'sunsea/table-layout.json').read_text(encoding='utf-8'))
 return r'''// Generated from the original ops/tpl.html. Do not edit generated UI.
window.staffFlow=(()=>{const SUNSEA_LAYOUT='''+json.dumps(layout,ensure_ascii=False,separators=(',',':'))+r''';const CATALOG_CATEGORIES='''+json.dumps(categories,ensure_ascii=False,separators=(',',':'))+r''';const preferences=new Map();let overlay=null;
function renderFlow(el,options){
function contactAction(o){
 if(!o.bill||ST.bills[o.bill]?.closed||!o.comment?.startsWith('ОНЛАЙН ЗАКАЗ')||
    !(['owner','manager'].includes(snapshot.me.role)||(snapshot.me.role==='waiter'&&o.waiter===snapshot.me.id))) return '';
 return `<button type="button" class="btn ghost sm" data-contact="${esc(o.id)}">${ST.lang==='ru'?'Связаться с гостем':'Liên hệ khách'}</button>`;
}
const {snapshot,cafe}=options,mapped=staffServerState.mapSnapshot(snapshot),M=mapped.menu;let ST=mapped.state;const pref=preferences.get(cafe.id+':'+ST.me)||{};Object.assign(ST,pref);if(options.lang)ST.lang=options.lang;ST.role=options.screen==='prep'?'kitchen':'waiter';ST.split=options.screen==='workbench';ST.ktab=ST.ktab==='stop'?'all':ST.ktab||'all';ST.shift[ST.me]=snapshot.shifts?.[ST.me]||false;
if(snapshot.me.role!=='waiter')ST.mineOnly=false;
if(!['new','all','tables','closed'].includes(ST.wtab))ST.wtab='new';
let accept,toKitchen,kReady,kItem,served,closeBill;
const stopMenu=snapshot.menu.filter(i=>['owner','manager','waiter'].includes(snapshot.me.role)||i.station===snapshot.me.role),CMENU=[['menu','Thực đơn','Меню',stopMenu.map(i=>[i.names?.vi||i.names?.ru||'',i.names?.ru||i.names?.vi||''])]];
const MENU=Object.values(M).filter(m=>m.active&&m.p!==null&&!snapshot.menu.find(i=>i.id===m.id)?.stopped),PH={},NEW_LATE_MS=45000,READY_ESC_MS=30000,REORDER_MS=40000;
const WAITERS=()=>ST.staff.filter(x=>x.status==='active'&&(['owner','manager','waiter'].includes(x.role)||x.id===ST.me));
if(!overlay){overlay=document.createElement('div');overlay.className='original-flow flow-overlay';overlay.innerHTML='<section id="flow-sheet" class="sheet" hidden><div class="sheetin" id="flow-sheetIn"></div></section><div id="flow-toasts"></div>';document.body.append(overlay)}
const $=id=>overlay.querySelector('#flow-'+id)||overlay.querySelector('#'+id)||el.querySelector('#'+id);
overlay.querySelector('#flow-sheet').onclick=e=>{if(e.target===e.currentTarget&&!$('sheetIn').querySelector('#issue-bill-ok:disabled'))closeEditor()};
const save=()=>preferences.set(cafe.id+':'+ST.me,Object.fromEntries(['lang','wtab','ktab','mineOnly','tview','closedView','closedDate','closedStart','closedEnd','stopQ'].map(k=>[k,ST[k]]))),render=()=>{save();options.onRender()},toast=(msg,sub)=>options.onNotice(msg+(sub?' · '+sub:''));
const mutate=()=>{throw Error('LOCAL_BUSINESS_MUTATION_FORBIDDEN')},staffBy=id=>ST.staff.find(x=>x.id===id),readyTargets=o=>['owner','manager'].includes(snapshot.me.role)?[ST.me]:[o.waiter],showsForMe=()=>true;
'''+'\n'.join(x.rstrip() for c in chunks for x in c.splitlines())+r'''
WISH.push({k:'drinksfirst',ru:'Сначала напитки',vi:'Đồ uống trước',en:'Drinks first'});WISH.push({k:'spicy',ru:'Остро',vi:'Cay',en:'Spicy'});
// Sun&Sea uses direct waiter service; other venues retain kitchen readiness.
const features=snapshot.features||{};
// Operational cards separate each station's items and readiness.
orderLines=(o,opts={})=>`<div class="order-stations">${["kitchen","bar"].map(scope=>{
 const items=stationItems(o,scope);if(!items.length)return "";
 const state=o.status==="served"||o.stationServedAt?.[scope]?"served":stationReady(o,scope)?"ready":["new","accepted"].includes(o.status)?"waiting":"cooking";
 const label=ST.lang==="ru"?{served:"Вынесено",ready:"Готово к подаче",waiting:"Ожидает передачи",cooking:"Готовится"}[state]:{served:"Đã phục vụ",ready:"Có thể phục vụ",waiting:"Chờ chuyển",cooking:"Đang chuẩn bị"}[state];
 const name=t(scope==="bar"?"kBar":"kKitchen");
 const status=features.kitchen===false?(ST.lang==="ru"?"В работе":"Đang xử lý"):label;
 const heading=`<strong>${esc(name)}</strong><span class="order-station-state">${esc(status)}</span>`;
 const key=o.id+":"+scope, saved=snapshot.floorMarks?.[key];
 const checked=!!saved&&Object.keys(saved).length===items.length&&items.every(i=>saved[i.id]===i.qty);
 const enabled=features.service_confirmation&&snapshot.floorMarks&&options.screen==="orders"&&["cooking","ready"].includes(o.status);
 const mark=ST.lang==="ru"?"Вынесено":"Đã phục vụ";
 const control=`<button type="button" class="order-station-head floor-toggle" data-ticket="${esc(o.id)}" data-area="${scope}" aria-pressed="${checked}" aria-label="${esc(name+' · '+mark)}">${heading}<span class="floor-check">${checked?"✓":"○"} ${mark}</span></button>`;
 return `<section class="order-station is-${state}">${enabled?control:`<div class="order-station-head">${heading}</div>`}<ul class="lines">${items.map(i=>`<li><span class="q">${i.qty}×</span><span class="n"><b>${esc(nm(i.mid,"vi"))}</b>${i.added?`<span class="badge-new">+</span>`:""}${ST.lang==="ru"?`<span class="tr">${esc(nm(i.mid,"ru"))}</span>`:o.lang!=="vi"?`<span class="tr">${esc(nm(i.mid,"en"))}</span>`:""}${i.note?`<span class="note">${esc(i.note)}</span>`:""}${i.done&&state==="cooking"?`<span class="item-ready">${ST.lang==="ru"?"Готово":"Đã xong"}</span>`:""}</span><span class="p">${vnd(M[i.mid].p*i.qty)}</span></li>`).join("")}</ul></section>`;
 }).join("")}</div>`;
// Authoritative commands replace all business mutations; preferences remain local.
setStop=(key,on)=>{const item=stopMenu[Number(key.split('|')[1])];if(item)return options.onCommand('stop',{item_id:item.id,stopped:on})};
const originalStop=rStop;rStop=host=>{const prior=ST.stop;ST.stop=Object.fromEntries(stopMenu.map((i,n)=>[i,n]).filter(([i])=>i.stopped).map(([i,n])=>['menu|'+n,{at:0}]));originalStop(host);if(snapshot.me.role==='waiter'){host.querySelectorAll('[data-stop]').forEach(b=>b.disabled=true);const text=host.querySelector('p');if(text)text.textContent=ST.lang==='ru'?'Доступность меняет кухня, бар или управляющий.':'Bếp, bar hoặc quản lý cập nhật tình trạng món.'}ST.stop=prior};
const command=async(a,b)=>options.onCommand(a,b);
 // Closed bills are a dated list; reviewing is no longer required.
 const closedPanel=bills=>{
  const owner=snapshot.me.can_review_bills===true,history=owner&&options.screen==='history',h=options.history;
  const dateField=staffDateRange.markup(ST.closedStart||ST.closedDate||'',ST.closedEnd||ST.closedDate||'',ST.lang);
  if(history){const rows=(h?.bills||[]).map(b=>ST.bills[b.id]).filter(Boolean);return `<h2 class="history-title">${ST.lang==='ru'?'История счетов':'Lịch sử hóa đơn'}</h2>${staffDateRange.markup(h?.start||h?.day||'',h?.end||h?.day||'',ST.lang)}<div class="flow-grid">${rows.length?rows.map(b=>closedBillCard(b,true)).join(''):'<p class="empty">За эту дату чеков нет</p>'}</div>`}
  const start=ST.closedStart||ST.closedDate||'',end=ST.closedEnd||ST.closedDate||'',zone=snapshot.cafe.timezone||'Asia/Ho_Chi_Minh';
  const matchesDate=b=>{const day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(b.closedAt));return !start||day>=start&&day<=(end||start)};
  const rows=bills.filter(matchesDate);
  const deleted=owner?Object.values(ST.bills).filter(b=>b.closed&&b.deletedAt&&billOrders(b.id).length&&matchesDate(b)):[];
  return dateField+(deleted.length?`<details class="deleted-bills"><summary>${ST.lang==='ru'?'Удалённые счета':'Hóa đơn đã xóa'} (${deleted.length})</summary><div class="flow-grid">${deleted.map(b=>closedBillCard(b)).join('')}</div></details>`:'')+`<div class="flow-grid">${rows.length?rows.map(b=>closedBillCard(b)).join(''):'<p class="empty">Закрытых счетов нет</p>'}</div>`;
 };
 const closedBillCard=(b,archived=false)=>{const os=billOrders(b.id),sum=billTotal(b.id),ru=ST.lang==='ru';return `<article class="closed-bill"><div class="closed-bill-head"><span>${b.tableId===null?'Online':ru?'Стол':'Bàn'} ${esc(b.table)}</span>${b.deletedAt?`<span class="deleted-label">${ru?'Удалён':'Đã xóa'}</span>`:''}</div><h3>${ru?'Итоговый счёт':'Hóa đơn cuối cùng'}</h3>${b.closedWithoutPrint?'<span class="bill-no-print-label">'+(ru?'Закрыт без печати':'Đóng không in')+'</span>':''}<p>${os.length} ${ru?'заказ(а) в одном счёте':'lượt gọi món trong một hóa đơn'} · ${new Date(b.closedAt).toLocaleString(ru?'ru-RU':'vi-VN')}</p>${receiptSummary(os,b.splitChecks)}<div class="closed-bill-total"><span>${ru?'Итого по счёту':'Tổng hóa đơn'}</span><strong>${vnd(sum)}</strong></div>${snapshot.me.can_review_bills===true?`<button type="button" class="btn ghost sm" ${b.deletedAt?'data-restore-bill':'data-delete-bill'}="${b.id}">${b.deletedAt?(ru?'Восстановить':'Khôi phục'):(ru?'Удалить':'Xóa')}</button>`:''}</article>`};

accept=id=>(options.incoming||[]).find(g=>g.id===id)?.channel?options.onWebAccept?.(id):options.onGuestAccept?.(id);toKitchen=id=>command('send',staffServerState.orderCommand(ST,'send',id).b);
kReady=(id,station)=>command('station_ready',staffServerState.orderCommand(ST,'station_ready',id,{station}).b);
kItem=(id,index)=>{const i=ST.orders.find(o=>o.id===id)?.items[index];if(i)return command('item_ready',staffServerState.orderCommand(ST,'item_ready',id,{item_id:i.id,ready:!i.done}).b)};
served=(id,station)=>command('serve',staffServerState.orderCommand(ST,'serve',id,{station}).b);
closeBill=async(id,pays)=>{const bill=snapshot.bills.find(b=>b.id===id);if(!bill||bill.status!=='open'){options.onNotice(ST.lang==='ru'?'Этот счёт уже закрыт. Данные обновляются.':'Hóa đơn đã đóng. Đang cập nhật.');return false}return !!await command('bill_close',staffFlowContract.closeBody(snapshot,id,pays));};
openTipQr=()=>options.onProfile();
commitED=async send=>{syncED();const draft=structuredClone(ED);if(!draft.items.length)return;draft.items=draft.items.map(i=>({...i,serverId:M[i.mid]?.serverId}));const request=staffFlowContract.editBody(snapshot,draft,send);if(draft.onlineBill)request.b.online_bill=draft.onlineBill;if(await command(request.a,request.b)){closeEditor();save();options.onRender()}};
el.querySelectorAll?.('[data-a=accept]');
// Pending guest submissions retain their exact server ID, quotes, notes and check names.
for(const g of options.incoming||[]){const items=[];for(const ck of g.checks)for(const [n,i] of ck.items.entries()){const mid='incoming:'+g.id+':'+ck.id+':'+n;M[mid]={...i.names,p:i.price,st:(snapshot.menu.find(m=>m.id===i.id)?.station||i.station)==="bar"?"b":"k"};items.push({mid,qty:i.quantity,note:(g.checks.length>1?'Чек '+ck.label+'. ':'')+(i.note||'')})}ST.orders.push({id:g.id,no:g.id.slice(0,8),status:'new',table:g.channel==='online'?'№'+g.id.slice(0,6):g.table,items,createdAt:Date.parse(g.created_at),check:g.checks.length===1?g.checks[0].label:'',src:'qr',lang:g.lang,wishes:g.wishes||[],comment:g.channel?(g.channel==='online'?'ОНЛАЙН ЗАКАЗ':'ЗАКАЗ ПО QR')+(g.phone?' · '+g.phone:'')+(g.comment?' · '+g.comment:''):(g.comment||''),seed:false})}
for(const q of options.services||[]){const b=ST.bills[q.bill_id];if(b){b.req={at:Date.parse(q.created_at),pay:q.method==='qr_transfer'?'qr':q.method,check:q.check,paid:q.paid};(b.reqs||=[]).push(b.req)}}
hallMap=()=>{
 const ru=ST.lang==='ru',isSunSea=snapshot.menu.some(item=>String(item.external_key||'').startsWith('sunsea|'));
 const activeTables=snapshot.tables.filter(tb=>tb.active!==false);
 const byLabel=new Map(activeTables.map(tb=>[String(tb.label),tb]));
 const capacity=slot=>slot.min===slot.max?String(slot.max):slot.min+'–'+slot.max;
 const card=(tb,slot)=>{
  const bill=snapshot.bills.find(b=>b.table_id===tb.id&&b.status==='open'),os=bill?ST.orders.filter(o=>o.bill===bill.id):[];
  const waiting=(options.incoming||[]).some(g=>g.table===tb.label),req=bill&&(options.services||[]).some(q=>q.bill_id===bill.id&&!q.done);
  const state=waiting?'waiting':!bill?'free':req?'bill':os.some(o=>o.status==='ready'||['bar','kitchen'].some(scope=>pendingServe(o,scope)))?'ready':os.some(o=>['accepted','cooking'].includes(o.status))?'cook':os.some(o=>o.status==='new')?'new':'eat';
  const label=(ru?{waiting:'Ожидает заказ',free:'Свободен',bill:'Просит счёт',ready:'Можно выносить',cook:'Готовится',new:'Новый заказ',eat:'Занят'}:{waiting:'Chờ gọi món',free:'Còn trống',bill:'Yêu cầu tính tiền',ready:'Sẵn sàng phục vụ',cook:'Đang chuẩn bị',new:'Đơn mới',eat:'Đang dùng bữa'})[state];
  const sum=os.reduce((n,o)=>n+tot(o),0),seats=slot?capacity(slot):tb.seats;
  const position=slot?' style="left:'+slot.x/6+'%;top:'+slot.y/9+'%;width:'+slot.w/6+'%;height:'+slot.h/9+'%"':'';
  return '<div class="hall-table '+state+(bill?' is-occupied':'')+(slot?' hall-plan-table'+(slot.kind==='booth'?' is-booth':'')+(slot.group?' in-room':''):'')+'"'+position+'><button type="button" class="hall-table-main" data-ht="'+esc(tb.label)+'" aria-label="'+(ru?'Стол ':'Bàn ')+esc(tb.label)+', '+seats+(ru?' мест, ':' chỗ, ')+label+'"><strong>'+esc(tb.label)+'</strong><span>'+seats+(ru?' мест':' chỗ')+'</span><small>'+label+'</small>'+(bill?'<em>'+vnd(sum)+'</em>':'')+'</button>'+(options.onQr?'<button type="button" class="hall-table-qr" data-hall-qr="'+esc(tb.id)+'" aria-label="QR меню стола '+esc(tb.label)+'">QR</button>':'')+'</div>';
 };
 const planned=isSunSea?SUNSEA_LAYOUT.tables.filter(slot=>byLabel.has(String(slot.id))):[];
 const seen=new Set(planned.map(slot=>String(slot.id)));
 const extras=activeTables.filter(tb=>!seen.has(String(tb.label)));
 const floor='<div class="server-hall-plan-scroll" tabindex="0" aria-label="'+(ru?'План зала Sun&Sea, можно прокрутить горизонтально':'Sơ đồ Sun&Sea, có thể cuộn ngang')+'"><div class="server-hall-plan"><div class="hall-plan-door" aria-hidden="true">⌄<span>'+(ru?'Вход':'Lối vào')+'</span></div><div class="hall-plan-aisle" aria-hidden="true">'+(ru?'ПРОХОД':'LỐI ĐI')+'</div><div class="hall-plan-room" aria-hidden="true"><span>'+(ru?'Зал · 30 мест':'Phòng · 30 chỗ')+'</span></div>'+planned.map(slot=>card(byLabel.get(String(slot.id)),slot)).join('')+'</div></div>';
 const cells=isSunSea?floor+(extras.length?'<div class="server-hall-grid">'+extras.map(tb=>card(tb)).join('')+'</div>':''):'<div class="server-hall-grid">'+activeTables.map(tb=>card(tb)).join('')+'</div>';
 const openTables=snapshot.tables.filter(tb=>snapshot.bills.some(b=>b.table_id===tb.id&&b.status==='open'));
 const openSummary=matchMedia('(max-width:760px)').matches&&openTables.length?'<div class="server-hall-open"><strong>'+(ru?'Открытые столы':'Bàn đang mở')+' · '+openTables.length+'</strong><div>'+openTables.map(tb=>'<button type="button" data-ht="'+esc(tb.label)+'">'+(ru?'Стол ':'Bàn ')+esc(tb.label)+'</button>').join('')+'</div></div>':'';
 return '<div class="server-hall"><div class="server-hall-heading"><h3>'+(ru?'Карта зала':'Sơ đồ bàn')+'</h3><span>'+activeTables.length+(ru?' столов · ':' bàn · ')+activeTables.reduce((n,t)=>n+t.seats,0)+(ru?' мест':' chỗ')+'</span></div>'+openSummary+cells+'<div class="server-hall-legend"><span>○ '+(ru?'Свободен':'Còn trống')+'</span><span>● '+(ru?'Ожидает заказ':'Chờ gọi món')+'</span><span>● '+(ru?'Занят':'Đang dùng bữa')+'</span><span>● '+(ru?'Можно выносить':'Sẵn sàng phục vụ')+'</span></div></div>';
};
el.classList.add('original-flow');
if(options.screen==='history')ST.closedView='history';
if(features.kitchen===false&&options.screen==='prep'){el.textContent=ST.lang==='ru'?'Экран кухни отключён':'Màn hình bếp đã tắt'}else if(features.kitchen===false&&options.screen==='workbench'){rWaiter(el)}else if(options.screen==='menu'){rStop(el)}else if(options.screen==='workbench'){el.innerHTML='<section><h2>'+esc(ST.lang==='ru'?'Заказы':'Đơn hàng')+'</h2><div id=\"flow-waiter-pane\"></div></section><section><h2>'+esc(ST.lang==='ru'?'Кухня и бар':'Bếp & Bar')+'</h2><div id=\"flow-prep-pane\"></div></section>';el.classList.add('flow-workbench');rWaiter(el.querySelector('#flow-waiter-pane'));rKitchen(el.querySelector('#flow-prep-pane'))}else if(options.screen==='prep'){if(['bar','kitchen'].includes(snapshot.me.role)&&ST.ktab!=='stop')ST.ktab=snapshot.me.role;rKitchen(el);if(['bar','kitchen'].includes(snapshot.me.role))el.querySelectorAll('[data-kt]').forEach(b=>{if(![snapshot.me.role,'stop'].includes(b.dataset.kt))b.remove()})}
else rWaiter(el);
el.querySelectorAll('.oc .side>b').forEach(number=>{if(number.textContent.startsWith('№'))number.classList.add('online-code')});
el.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>options.onContact?.(b.dataset.contact));
el.querySelectorAll('[data-a=accept]').forEach(b=>{
 if(options.incoming?.find(g=>g.id===b.dataset.id)?.repeat_contact){
  const warning=document.createElement('strong');
  warning.textContent=ST.lang==='ru'?'Повторный заказ за 15 минут. Сверьте с гостем.':'Đơn lặp trong 15 phút. Vui lòng xác nhận với khách.';
  warning.style.flexBasis='100%';b.before(warning);
 }
 const edit=document.createElement('button');edit.type='button';edit.className='btn ghost sm';edit.textContent='✎';edit.setAttribute('aria-label',ST.lang==='ru'?'Редактировать заказ':'Chỉnh sửa đơn');edit.title=ST.lang==='ru'?'Редактировать заказ':'Chỉnh sửa đơn';edit.onclick=()=>options.onIncomingEdit?.(b.dataset.id);b.before(edit);const field=document.createElement('label');field.className='incoming-table-field';field.textContent='Номер стола';const input=document.createElement('input');input.type='text';input.inputMode='numeric';input.maxLength=40;input.placeholder='Введите номер';input.dataset.incomingTable=b.dataset.id;input.value=options.incomingDraft?.(b.dataset.id)?.table||((options.incoming||[]).find(g=>g.id===b.dataset.id)?.table||'').replace(/^—$/,'');input.oninput=()=>{options.onIncomingTable?.(b.dataset.id,input.value);const tableNumber=input.closest('.oc')?.querySelector('.side>b');if(tableNumber)tableNumber.textContent=input.value.trim()||'—'};field.append(input);if(options.incoming.find(g=>g.id===b.dataset.id)?.channel==='table')edit.before(field);const decline=document.createElement('button');decline.type='button';decline.className='btn ghost sm';decline.textContent=ST.lang==='ru'?'Отклонить':'Từ chối';decline.onclick=()=>{if(confirm(ST.lang==='ru'?'Отклонить этот заказ?':'Từ chối đơn này?'))((options.incoming||[]).find(g=>g.id===b.dataset.id)?.channel?options.onWebReject?.(b.dataset.id):options.onCommand('guest_reject',{submission_id:b.dataset.id}))};b.after(decline);
  // A shift controls notifications, not the server permission to accept an order.
  b.disabled=false;b.onclick=async()=>{const label=b.textContent;b.disabled=true;b.textContent=ST.lang==='ru'?'Отправляем в работу…':'Đang chuyển việc…';try{const saved=await accept(b.dataset.id);if(saved)options.onRender()}finally{if(b.isConnected){b.disabled=false;b.textContent=label}}};
});
'''+(HERE/'receipt-qr.js').read_text(encoding='utf8')+r'''
function printedBillLine(item) {
 const dish=M[item.mid];
 const name=dish.vi || dish.en || dish.ru || 'Món ăn';
 const note=item.note ? '<span class="note">'+esc(item.note)+'</span>' : '';
 return '<li><span>'+item.qty+'×</span><span><b>'+esc(name)+'</b>'+note+'</span><span>'+vnd(dish.p*item.qty)+'</span></li>';
}
const printReceipt=async(id,checks)=>{
 const bill=ST.bills[id];if(!bill)return;
 const orders=billOrders(bill.id),rows=aggItems(orders);
 const frame=document.createElement('iframe');frame.title='Чек для печати';frame.style.cssText='position:fixed;left:-10000px;top:0;width:80mm;height:100mm;border:0;opacity:0';document.body.append(frame);
 const pages=checks?receiptGroups(orders,checks):[rows];
 const doc=frame.contentDocument;doc.open();doc.write('<!doctype html><html lang="vi"><meta charset="utf-8"><title>Hóa đơn</title><style>ul{padding:0}.receipt-codes{display:flex;justify-content:center;gap:2mm;margin-top:4mm;break-inside:avoid}figure{margin:0;width:35mm;text-align:center;font:bold 11px Arial}figure img{display:block;width:31mm;height:31mm;object-fit:contain;margin:0 auto 1mm}body{font:14px Arial,sans-serif;width:72mm;margin:0;padding:4mm;color:#111}h1{font-size:18px}li{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed #999}strong{display:block;text-align:right;font-size:20px;margin-top:12px}@page{size:80mm auto;margin:0}section+section{break-before:page}.tr,.note{display:block}</style>'+pages.map((items,n)=>'<section><h1>'+esc(cafe.name)+'</h1><p>'+(bill.tableId===null?'Đơn trực tuyến ':'Bàn ')+esc(bill.table)+' · '+new Date().toLocaleString('vi-VN')+'</p>'+(pages.length>1?'<h2>'+'Hóa đơn'+' '+(n+1)+' / '+pages.length+'</h2>':'')+'<ul>'+items.map(printedBillLine).join('')+'</ul><strong>Tổng cộng: '+vnd(tot({items}))+'</strong></section>').join('')+'</html>');doc.close();
 const codes=await receiptCodes(orders, "vi");
 await Promise.all(Array.from(doc.querySelectorAll('section'),page=>addReceiptCodes(page,codes)));
 frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),60000);
};
'''+(HERE/'bill-split.js').read_text(encoding='utf8')+r'''
const showBillPreview=previewBill;
el.querySelectorAll('.oc [data-a="kitchen"]').forEach(b=>b.textContent=ST.lang==='ru'?'Принять':'Nhận đơn');
el.querySelectorAll('.oc [data-a="bill"]').forEach(button=>button.onclick=async()=>{
 if(button.disabled)return;
 button.disabled=true;
 try{
  showBillPreview(button.dataset.id);
  if(options.singleTapPrint)await $('sheetIn').querySelector('#issue-bill-ok').onclick();
 }finally{if(button.isConnected)button.disabled=false}
});
el.querySelectorAll('[data-split-bill]').forEach(button=>button.onclick=()=>{
 const bill=ST.bills[button.dataset.splitBill];
 if(bill && !bill.closed){
  $('sheet').hidden=false;
  splitEditor(bill,billOrders(bill.id),null);
 }
});
// Closing without printing is a distinct, owner/admin-only server operation.
async function closeWithoutPrint(button,id) {
 const bill=ST.bills[id],ru=ST.lang==='ru';
 if(!bill||bill.closed||snapshot.me.can_review_bills!==true||button.disabled)return;
 if(!window.confirm(ru?'Точно хотите закрыть заказ без печати чека?':'Bạn có chắc muốn đóng đơn mà không in hóa đơn?'))return;
 button.disabled=true;
 try{
  const request=button.dataset.request ||= crypto.randomUUID();
  if(await options.onCloseWithoutPrint?.({bill_id:id,version:bill.version},request)){
   closeEditor();options.onRender();
   window.saveNotice?.show(ru?'Заказ закрыт без печати чека':'Đã đóng đơn mà không in hóa đơn');
  }
 }finally{if(button.isConnected)button.disabled=false}
}
if(snapshot.me.can_review_bills===true && options.onCloseWithoutPrint){
 for(const card of el.querySelectorAll('.oc.v2')){
  const id=card.querySelector('[data-a=bill]')?.dataset.id;
  if(!id||ST.bills[id]?.closed)continue;
  const button=document.createElement('button');
  button.type='button';button.className='bill-close-without-print';
  button.textContent=ST.lang==='ru'?'Закрыть без печати чека':'Đóng không in hóa đơn';
  button.onclick=()=>closeWithoutPrint(button,id);
  card.querySelector('.main')?.append(button);
 }
}


'''+(HERE/'floor-marks.js').read_text(encoding='utf8')+r'''
swipeCards(el);
if(options.screen==='tables'||options.screen==='history'){el.querySelector('.tabs')?.closest('.row')?.remove();el.querySelector('.waiter-secondary')?.remove()}
if(el.querySelector('[data-range-picker]')){const isHistory=options.screen==='history';const h=options.history;staffDateRange.bind(el,{start:isHistory?(h?.start||h?.day||''):(ST.closedStart||ST.closedDate||''),end:isHistory?(h?.end||h?.day||''):(ST.closedEnd||ST.closedDate||''),lang:ST.lang,timezone:snapshot.cafe.timezone||'Asia/Ho_Chi_Minh',onApply:(start,end)=>{if(isHistory){if(start)options.onHistoryRange?.(start,end);else options.onHistory?.(null)}else{ST.closedDate='';ST.closedStart=start;ST.closedEnd=end;save();options.onRender()}}});}
el.querySelectorAll('[data-restore-bill]').forEach(button=>button.onclick=()=>options.onRestoreBill?.(button.dataset.restoreBill));
el.querySelectorAll('[data-delete-bill]').forEach(button=>button.onclick=()=>options.onDeleteBill?.(button.dataset.deleteBill));
if(options.headerManaged)el.querySelector('.who')?.remove();
if(snapshot.me.role!=='waiter')el.querySelector('.waiter-secondary')?.remove();
const select=el.querySelector('#meSel');if(select){select.value=ST.me;select.disabled=true;select.setAttribute('aria-label',ST.lang==='ru'?'Ваш аккаунт':'Tài khoản của bạn')}
const shift=el.querySelector('#shiftBtn');if(shift)shift.onclick=()=>options.onShift(!ST.shift[ST.me]);
  const manual=el.querySelector('#manualBtn');if(manual)manual.remove();
// Only authenticated assignment may edit a draft; others can view status.
el.querySelectorAll('[data-a=edit],[data-a=kitchen],[data-a=served]').forEach(b=>{const o=ST.orders.find(o=>o.id===b.dataset.id);if(snapshot.me.role==='waiter'&&o?.waiter!==ST.me)b.disabled=true});
el.querySelectorAll('[data-a=edit]').forEach(b=>{const o=ST.orders.find(o=>o.id===b.dataset.id);if(o?.status!=='accepted')b.remove()});
el.querySelectorAll('[data-a=edit]').forEach(button=>{
 button.setAttribute('aria-label',ST.lang==='ru'?'Редактировать заказ':'Chỉnh sửa đơn');
 button.textContent='✎';
});
const baseEditor=openEditor;
openEditor=(id,parent)=>{
 baseEditor(id,parent);
 if(parent && ST.bills[parent.bill]?.tableId===null){ED.onlineBill=parent.bill;drawEditor()}
};
const originalDraw=drawEditor;drawEditor=()=>{originalDraw();if(!ED.id){const old=$('sheetIn').querySelector('#edTable');if(old&&ED.onlineBill){old.closest('.row').remove();$('sheetIn').querySelector('h2').textContent=(ST.lang==='ru'?'Дозаказ · Онлайн ':'Gọi thêm · Online ')+ED.table;}else if(old){const select=document.createElement('select');select.id='edTable';for(const t of snapshot.tables){const option=document.createElement('option');option.value=t.label;option.textContent=t.label;option.selected=t.label===String(ED.table);select.append(option)}old.replaceWith(select)}const field=document.createElement('label');field.textContent=ST.lang==='ru'?'Чек':'Hóa đơn';const input=document.createElement('input');input.id='edCheck';input.maxLength=80;input.value=ED.check||'Общий счёт';input.oninput=()=>ED.check=input.value;field.append(input);$('sheetIn').querySelector('.ed').before(field)}};
const baseDraw=drawEditor;drawEditor=()=>{baseDraw();const sheet=$('sheetIn'),picker=sheet?.querySelector('#edPick .picker');if(!picker)return;
 sheet.classList.add('ed-editor');ED.categoryOpen=ED.categoryOpen||{};
 const groups=new Map();for(const button of [...picker.querySelectorAll('[data-add]')]){const item=M[button.dataset.add],parts=String(item?.externalKey||'').split('|'),key=parts[0]==='sunsea'||parts[0]==='chez'?parts[1]:parts[0],category=CATALOG_CATEGORIES[key],groupKey=category?key:item?.st==='b'?'other-bar':'other-kitchen';if(!groups.has(groupKey))groups.set(groupKey,{name:category?.[ST.lang]||category?.ru||(ST.lang==='ru'?(item?.st==='b'?'Напитки':'Блюда'):(item?.st==='b'?'Đồ uống':'Món ăn')),buttons:[]});groups.get(groupKey).buttons.push(button);
 const number=window.sunSeaPrintedNumbers?.[item?.externalKey];if(number){const badge=document.createElement('span');badge.className='ed-item-number';badge.textContent='№ '+number;button.prepend(badge)}}
 picker.replaceChildren();picker.classList.add('ed-category-list');for(const [key,group] of groups){const section=document.createElement('details');section.className='ed-category';section.dataset.category=key;section.open=ED.categoryOpen[key]??key===groups.keys().next().value;const summary=document.createElement('summary');summary.innerHTML='<strong>'+esc(group.name)+'</strong><span>'+group.buttons.length+'</span>';const grid=document.createElement('div');grid.className='ed-category-grid';grid.append(...group.buttons);section.append(summary,grid);section.addEventListener('toggle',()=>{if(!ED.search)ED.categoryOpen[key]=section.open});picker.append(section)}
 const search=document.createElement('input');search.type='search';search.className='ed-menu-search';search.placeholder=ST.lang==='ru'?'Найти блюдо по названию…':'Tìm món…';search.setAttribute('aria-label',search.placeholder);search.value=ED.search||'';picker.before(search);const empty=document.createElement('p');empty.className='ed-search-empty';empty.textContent=ST.lang==='ru'?'Блюдо не найдено':'Không tìm thấy món';picker.after(empty);
 const filter=()=>{ED.search=search.value;const q=search.value.trim().toLocaleLowerCase();let count=0;picker.querySelectorAll('.ed-category').forEach(section=>{let visible=0;section.querySelectorAll('[data-add]').forEach(button=>{const item=M[button.dataset.add],match=!q||[item?.vi,item?.ru,item?.en,window.sunSeaPrintedNumbers?.[item?.externalKey]].some(n=>String(n||'').toLocaleLowerCase().includes(q));button.hidden=!match;if(match){visible++;count++}});section.hidden=!visible;if(q&&visible)section.open=true;else if(!q)section.open=ED.categoryOpen[section.dataset.category]??section.dataset.category===groups.keys().next().value});empty.hidden=!!count};search.oninput=filter;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();picker.querySelector('[data-add]:not([hidden])')?.click()}};filter();
 sheet.querySelectorAll('[data-note]').forEach((input,k)=>{input.maxLength=300;input.id='edNote'+k;const notes=document.createElement('details');
  notes.className='line-notes';
  const summary=document.createElement('summary');
  summary.textContent=ST.lang==='ru'?'✎ Заметки':'✎ Ghi chú';
  notes.open=!!input.value;
  input.before(notes);
  notes.append(summary,input);
 });
 const header=sheet.firstElementChild,lines=sheet.querySelector('.ed'),footer=sheet.lastElementChild,content=document.createElement('div'),cart=document.createElement('section');content.className='ed-editor-scroll';cart.className='ed-cart';cart.setAttribute('aria-label',ST.lang==='ru'?'Текущий заказ':'Đơn hiện tại');for(const node of [...sheet.children])if(node!==header&&node!==lines&&node!==footer)content.append(node);const heading=document.createElement('div');heading.className='ed-cart-heading';heading.innerHTML='<strong>'+(ST.lang==='ru'?'Текущий заказ':'Đơn hiện tại')+'</strong><span>'+ED.items.reduce((n,i)=>n+i.qty,0)+'</span>';cart.append(heading,lines,footer);sheet.append(content,cart)};
const originalOpen=openEditor;openEditor=(id,parent)=>{originalOpen(id,parent);if(ED){ED.check=parent?.check||'Общий счёт';const input=$('sheetIn').querySelector('#edCheck');if(input)input.value=ED.check}};
const originalClose=closeEditor;closeEditor=()=>{$('sheetIn')?.classList.remove('ed-editor');originalClose()};
''' + (HERE/'reorder-editor.js').read_text(encoding='utf8') + r'''

if(manual)manual.onclick=()=>openEditor(null,{table:snapshot.tables[0]?.label,lang:'vi'});
openBillSheet=showBillPreview;
el.querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{const tb=snapshot.tables.find(t=>t.label===b.dataset.ht),bl=Object.values(ST.bills).find(x=>!x.closed&&x.tableId===tb?.id);if(bl)openBillSheet(bl.id);else openEditor(null,{table:tb.label,lang:'vi',no:null})});
el.querySelectorAll('[data-hall-qr]').forEach(b=>b.onclick=()=>options.onQr?.(b.dataset.hallQr));

return {isEditing:()=>!$('sheet').hidden,close:closeEditor};
}
return {render:renderFlow,stop(){overlay?.remove();overlay=null}};})();
'''
if __name__=='__main__':(HERE/'flow-ui.js').write_text(build(),encoding='utf-8')
