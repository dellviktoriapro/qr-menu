// Reorders keep the existing bill and historical lines intact. Only the new
// quantities are submitted; the complete bill is shown before saving.
const openStandardEditor=openEditor;
openEditor=(id,parent)=>{
 if(id||!parent?.bill)return openStandardEditor(id,parent);
 const bill=ST.bills[parent.bill];
 if(!bill||bill.closed)return;
 ED={id:null,table:bill.table,check:parent.check,lang:parent.lang,items:[],comment:'',wishes:[],reorderBill:bill.id};
 const panel=$('sheetIn'),ru=ST.lang==='ru';
 const title=(ru?'Дозаказ · ':'Gọi thêm · ')+(bill.tableId===null?'Online ':ru?'Стол ':'Bàn ')+bill.table;
 const money=items=>items.reduce((total,i)=>total+M[i.mid].p*i.qty,0);
 const quantity=mid=>ED.items.find(i=>i.mid===mid)?.qty||0;
 const groups=new Map();
 for(const item of MENU){
  const parts=String(item.externalKey||'').split('|'),key=['sunsea','chez'].includes(parts[0])?parts[1]:parts[0];
  const category=CATALOG_CATEGORIES[key],groupKey=category?key:item.st==='b'?'other-bar':'other-kitchen';
  if(!groups.has(groupKey))groups.set(groupKey,{name:category?.[ST.lang]||category?.ru||(item.st==='b'?(ru?'Напитки':'Đồ uống'):(ru?'Блюда':'Món ăn')),items:[]});
  groups.get(groupKey).items.push(item);
 }
 const header=()=>'<header class="reorder-header"><h2>'+esc(title)+'</h2><button class="dismiss-x" type="button" id="edX" aria-label="'+(ru?'Закрыть':'Đóng')+'">×</button></header>';
 const change=(mid,delta)=>{
  const line=ED.items.find(i=>i.mid===mid);
  if(line){
   line.qty=Math.min(99,line.qty+delta);
   if(line.qty<=0)ED.items.splice(ED.items.indexOf(line),1);
  }else if(delta>0&&ED.items.length<100)ED.items.push({mid,qty:1,note:''});
 };
 function updatePicker(){
  panel.querySelectorAll('[data-reorder-count]').forEach(node=>{
   const n=quantity(node.dataset.reorderCount);
   node.textContent=n;
   node.previousElementSibling.disabled=!n;
   node.nextElementSibling.disabled=n>=99||(!n&&ED.items.length>=100);
  });
  panel.querySelector('[data-reorder-total]').textContent=vnd(money(ED.items));
  panel.querySelector('#reorder-ok').disabled=!ED.items.length;
 }
 function drawPicker(){
  panel.classList.add('reorder-editor');
  panel.innerHTML=header()+`<div class="reorder-toolbar"><input type="search" id="reorder-search" placeholder="${ru?'Найти блюдо…':'Tìm món…'}" aria-label="${ru?'Найти блюдо':'Tìm món'}"><small>${esc(ED.check||'')}</small></div>
   <div class="reorder-scroll">${[...groups].map(([key,group],i)=>`<details class="reorder-category" data-reorder-category="${esc(key)}" ${i===0?'open':''}>
    <summary>${esc(group.name)} <small>${group.items.length}</small></summary>
    ${group.items.map(item=>`<div class="reorder-line" data-reorder-item="${esc(item.id)}"><div><strong>${esc(nm(item.id,ST.lang))}</strong><small>${vnd(item.p)}</small></div>
     <div class="reorder-quantity"><button type="button" data-reorder-delta="-1" aria-label="${esc((ru?'Убрать ':'Bớt ')+nm(item.id,ST.lang))}">−</button><b data-reorder-count="${esc(item.id)}">0</b><button type="button" data-reorder-delta="1" aria-label="${esc((ru?'Добавить ':'Thêm ')+nm(item.id,ST.lang))}">+</button></div></div>`).join('')}
    </details>`).join('')}<p class="reorder-empty" hidden>${ru?'Блюда не найдены':'Không tìm thấy món'}</p></div>
    <footer class="reorder-footer"><strong data-reorder-total></strong><button id="reorder-ok" type="button">OK</button></footer>`;
  panel.querySelector('#edX').onclick=closeEditor;
  panel.querySelectorAll('[data-reorder-delta]').forEach(button=>button.onclick=()=>{
   change(button.closest('[data-reorder-item]').dataset.reorderItem,Number(button.dataset.reorderDelta));updatePicker();
  });
  const search=panel.querySelector('#reorder-search');
  search.oninput=()=>{
   ED.search=search.value;
   const q=search.value.trim().toLocaleLowerCase();
   let found=0;
   for(const category of panel.querySelectorAll('.reorder-category')){
    let count=0;
    for(const row of category.querySelectorAll('[data-reorder-item]')){
     const m=M[row.dataset.reorderItem],number=window.sunSeaPrintedNumbers?.[m.externalKey];
     const match=!q||[m.ru,m.vi,m.en,number].some(value=>String(value||'').toLocaleLowerCase().includes(q));
     row.hidden=!match;if(match)count++;
    }
    category.hidden=!count;found+=count;
    if(q&&count)category.open=true;
   }
   panel.querySelector('.reorder-empty').hidden=!!found;
  };
  search.value=ED.search||'';search.oninput();
  panel.querySelector('#reorder-ok').onclick=drawPreview;
  updatePicker();
 }
 function drawPreview(){
  const existing=billOrders(bill.id);
  panel.innerHTML=header()+`<div class="reorder-scroll reorder-preview">
   <h3>${ru?'В заказе уже есть':'Món đã gọi'}</h3>
   ${receiptSummary(existing)}
   <h3>${ru?'Дозаказ':'Món gọi thêm'}</h3>
   ${ED.items.map((item,index)=>`<div class="reorder-review-line"><div class="reorder-line"><div><strong>${esc(nm(item.mid,ST.lang))}</strong><small>${item.qty} × ${vnd(M[item.mid].p)}</small></div><strong>${vnd(M[item.mid].p*item.qty)}</strong></div><details ${item.note?'open':''}><summary>${ru?'✎ Заметки':'✎ Ghi chú'}</summary><input maxlength="300" data-reorder-note="${index}" value="${esc(item.note)}" aria-label="${ru?'Заметки к блюду':'Ghi chú món'}"></details></div>`).join('')}
   <label>${ru?'Комментарий к дозаказу':'Ghi chú đơn bổ sung'}<textarea id="reorder-comment" maxlength="800" rows="2">${esc(ED.comment)}</textarea></label></div>
   <footer class="reorder-footer reorder-review"><span>${ru?'Итого по заказу':'Tổng hóa đơn'} <strong>${vnd(billTotal(bill.id)+money(ED.items))}</strong></span><div><button id="reorder-back" type="button">${ru?'Назад':'Quay lại'}</button><button id="reorder-send" type="button">${ru?'Добавить в заказ':'Thêm vào đơn'}</button></div></footer>`;
  panel.querySelector('#edX').onclick=closeEditor;
  panel.querySelectorAll('[data-reorder-note]').forEach(input=>input.oninput=()=>ED.items[Number(input.dataset.reorderNote)].note=input.value);
  panel.querySelector('#reorder-comment').oninput=e=>ED.comment=e.target.value;
  panel.querySelector('#reorder-back').onclick=drawPicker;
  panel.querySelector('#reorder-send').onclick=async function(){
   if(this.disabled)return;
   const buttons=[...panel.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
   try{
    const draft=structuredClone(ED);draft.items=draft.items.map(i=>({...i,serverId:M[i.mid].serverId}));
    const request=staffFlowContract.editBody(snapshot,draft,true);
    request.b.reorder_bill=bill.id;
    if(await command(request.a,request.b)){closeEditor();save();options.onRender()}
   }finally{if(panel.isConnected)buttons.forEach(b=>b.disabled=false)}
  };
 }
 drawPicker();$('sheet').hidden=false;
};
const closeReorderEditor=closeEditor;
closeEditor=()=>{$('sheetIn')?.classList.remove('reorder-editor');closeReorderEditor()};
