// Signed QR links expire in five minutes. Request fresh links for each bill.
// Never substitute the person printing for the waiter who took the order.
async function receiptCodes(orders, language = ST.lang) {
  if (!features.receipt_qr || !options.loadReceiptProfile) return [];
  const waiter = orders.filter(o=>o.waiter).sort((a,b)=>
    (a.acceptedAt || a.createdAt) - (b.acceptedAt || b.createdAt))[0]?.waiter;
  const load = async () => {
    const profile = await options.loadReceiptProfile();
    if (profile.cafe_id !== cafe.id) return [];
    const member = profile.members.find(m=>m.id===waiter && m.active && !m.deleted_at);
    const ru = language==='ru';
    const codes = [
      [profile.settings.payment_url, ru?'Оплата счёта':'Thanh toán'],
      [member?.tip_url, ru?'Чаевые официанту':'Tiền tip cho nhân viên']
    ];
    return codes.filter(([src])=>src && src.startsWith(
      'https://vppgtrbewgqigfinknex.supabase.co/storage/v1/object/sign/restaurant-qr/'+cafe.id+'/'));
  };
  return Promise.race([load().catch(()=>[]), new Promise(resolve=>setTimeout(()=>resolve([]),5000))]);
}

async function addReceiptCodes(parent,codes) {
  const doc = parent.ownerDocument;
  const row = doc.createElement('div');
  row.className = 'receipt-codes';
  await Promise.all(codes.map(async ([src,label])=>{
    const figure = doc.createElement('figure');
    const img = doc.createElement('img');
    const caption = doc.createElement('figcaption');
    caption.textContent = label;
    img.alt = label;
    img.src = src;
    figure.append(img,caption);
    row.append(figure);
    const ready = await Promise.race([
      img.decode().then(()=>true,()=>false),
      new Promise(resolve=>setTimeout(()=>resolve(false),5000))
    ]);
    if (!ready) figure.remove();
  }));
  if (row.childElementCount) parent.append(row);
}
