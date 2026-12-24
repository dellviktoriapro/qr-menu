// Included inside renderFlow by build-flow.py. Keep historical line IDs across reorders.
function receiptGroups(orders, checks) {
  const lines = new Map(orders.flatMap(o => o.items.map(i => [i.id, i])));
  return checks.map(check => check.map(({id, qty}) => ({...lines.get(id), qty})));
}

function receiptSummary(orders, checks) {
  if (!checks) return billChecks(orders) || '<ul class="lines bill">'+aggItems(orders).map(billLine).join('')+'</ul>';
  return receiptGroups(orders, checks).map((items, n) =>
    '<div class="ckh"><b>'+esc(t('check'))+' '+(n+1)+'</b><span>'+vnd(tot({items}))+
    '</span></div><ul class="lines bill">'+items.map(billLine).join('')+'</ul>').join('');
}

function splitEditor(bill, orders, previous) {
  const ru = ST.lang === 'ru';
  const lines = orders.flatMap(o => o.items);
  const groups = previous ? structuredClone(previous) : [[]];
  let active = 0;
  const panel = $('sheetIn');
  const count = (group, line) => group.find(i => i.id === line.id)?.qty || 0;
  const left = line => line.qty - groups.reduce((n, group) => n + count(group, line), 0);
  const check = ru ? 'Чек' : 'Phiếu';
  function draw() {
    const rest = lines.reduce((n, i) => n + left(i), 0);
    const current = groups[active];
    const totals = receiptGroups(orders, groups).map(items => tot({items}));
    const valid = groups.length > 1 && groups.every(g => g.length) && lines.every(i => left(i) === 0)
      && totals.reduce((a,b) => a+b, 0) === billTotal(bill.id);
    panel.innerHTML = `<div class="split-editor">
      <h2>${ru?'Разделить счёт':'Tách hóa đơn'}</h2>
      <div class="split-tabs">${groups.map((g,n) => `<button type="button" class="btn ghost" data-group="${n}" aria-pressed="${n===active}">${check} ${n+1} · ${vnd(totals[n])}</button>`).join('')}
      <button type="button" class="btn ghost" data-next ${!rest?'hidden':''} ${!rest || groups.some(g=>!g.length)?'disabled':''}>+ ${check} ${groups.length+1}</button></div>
      <p>${ru?'Нажмите на блюдо, чтобы добавить порцию. Минус вернёт её в список.':'Chạm món để thêm một phần. Nhấn trừ để trả lại.'}</p>
      ${lines.map((i,n) => `<div class="split-row">
        <button type="button" data-add="${n}" aria-disabled="${!left(i)}">
          <strong>${esc(nm(i.mid,ST.lang))}</strong> ${esc(i.note||'')}
          <small>${vnd(M[i.mid].p)} · ${ru?'Осталось':'Còn'} ${left(i)} / ${i.qty}</small>
        </button>
        <b>${count(current,i)}×</b>
        <button type="button" class="btn ghost" data-minus="${n}" aria-label="${ru?'Вернуть':'Trả lại'} ${esc(nm(i.mid,ST.lang))}" ${count(current,i)?'':'disabled'}>−</button>
      </div>`).join('')}
      <div class="split-footer"><strong role="status">${rest?(ru?'Осталось порций · ':'Còn lại · ')+rest:(ru?'Все порции распределены':'Đã chia hết')}</strong>
      <div class="split-tabs"><button type="button" class="btn ghost" data-back>${ru?'Назад':'Quay lại'}</button>
      ${groups.length>1 && !current.length?'<button class="btn ghost" data-remove>'+(ru?'Убрать пустой чек':'Xóa phiếu trống')+'</button>':''}
      <button type="button" class="btn" data-done ${valid?'':'disabled'}>${ru?'Проверить чеки':'Xem phiếu'}</button></div></div></div>`;
    panel.querySelector('.split-editor').onclick = e => {
      const button = e.target.closest('button');
      if (!button || button.disabled || button.getAttribute('aria-disabled')==='true') return;
      const d = button.dataset;
      if ('back' in d) return showBillPreview(bill.id, previous);
      if ('done' in d && valid) return showBillPreview(bill.id, groups);
      if ('group' in d) active = Number(d.group);
      if ('next' in d) active = groups.push([])-1;
      if ('remove' in d) { groups.splice(active,1); active = 0; }
      if ('add' in d || 'minus' in d) {
        const line = lines[d.add ?? d.minus];
        const item = current.find(x => x.id === line.id);
        if ('add' in d && left(line)>0) {
          if (item) item.qty++;
          else current.push({id:line.id, qty:1, price:M[line.mid].p});
        } else if ('minus' in d && item && --item.qty===0) current.splice(current.indexOf(item),1);
      }
      const y = panel.scrollTop;
      draw();
      panel.scrollTop = y;
    };
  }
  draw();
  panel.scrollTop = 0;
}

function previewBill(id, checks) {
  const bill = ST.bills[id];
  if (!bill) return;
  const orders = billOrders(id);
  const ru = ST.lang==='ru';
  const panel = $('sheetIn');
  panel.classList.remove('ed-editor');
  panel.innerHTML = `<h2>${bill.tableId===null?'Online · ':ru?'Счёт · стол ':'Hóa đơn · bàn '}${esc(bill.table)}</h2>
    ${receiptSummary(orders, checks)}
    <div class="btot"><strong>${vnd(billTotal(id))}</strong></div>
    <div data-receipt-footer></div>
    <p role="alert" id="issue-error" hidden></p>
    <div class="bill-issue-actions">
      <button type="button" class="btn ghost" id="split-start">${checks?(ru?'✎ Изменить чеки':'✎ Sửa phiếu'):(ru?'Разделить счёт':'Tách hóa đơn')}</button>
      ${checks?'<button class="btn ghost" id="split-reset">'+(ru?'Один чек':'Một phiếu')+'</button>':''}
      <button type="button" id="issue-bill-ok">${checks?(ru?'Выставить счета':'In các phiếu'):(ru?'Выставить счёт':'Tính tiền')}</button>
      <button type="button" id="issue-bill-cancel">${ru?'Отменить':'Hủy'}</button>
    </div>`;
  $('sheet').hidden = false;
  panel.scrollTop = 0;
  const footer = panel.querySelector('[data-receipt-footer]');
  const qr=receiptCodes(orders);
  qr.then(codes=>footer.isConnected && addReceiptCodes(footer,codes));
  if(orders.reduce((total,o)=>total+(o.items||[]).reduce((n,i)=>n+i.qty,0),0)<2)panel.querySelector('#split-start').hidden=true;
  panel.querySelector('#split-start').onclick = () => splitEditor(bill, orders, checks);
  if (features.split===false) panel.querySelector('#split-start').hidden=true;
  if (checks) panel.querySelector('#split-reset').onclick = () => showBillPreview(id);
  panel.querySelector('#issue-bill-cancel').onclick = closeEditor;
  panel.querySelector('#issue-bill-ok').onclick = async function() {
    if(this.disabled)return;
    const buttons = panel.querySelectorAll('button');
    buttons.forEach(b=>b.disabled=true);
    const r = this.dataset.request ||= crypto.randomUUID();
    const normalLabel=this.textContent;
    this.textContent=ru?'Отправляем…':'Đang gửi…';
    try {
      const body = {bill_id:id,version:bill.version};
      if (checks) body.split_checks = checks;
      const result=bill.closed || !options.onIssueBill ? 'browser' : await options.onIssueBill(body,r,await qr);
      if(!result)throw Error('ISSUE_UNCONFIRMED');
      const mode=options.onPrintReceipt ? await options.onPrintReceipt(id,r) : result===true?'browser':result;
      if (mode===false) return;
      if (mode==='browser') await printReceipt(id, checks);
      closeEditor();
      options.onRender();
    } catch(e) {
      const error=panel.querySelector('#issue-error');
      error.textContent=globalThis.receiptPrinter?.problem(e,!ru) || (ru?'Проверьте заказ и соединение.':'Vui lòng kiểm tra kết nối.');
      error.hidden=false;
    } finally { this.textContent=normalLabel; buttons.forEach(b=>b.disabled=false); }
  };
}
