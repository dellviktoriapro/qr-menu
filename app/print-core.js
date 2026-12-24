'use strict';
// Exactly one transport owns a receipt. In particular a timeout is never a
// reason to print the same job via a second route.
window.receiptPrinter=(()=>{
 // Safari and the native app keep their existing routes. Only the iPhone
 // print container registers this reply-capable WebKit handler.
 const phone=window.webkit?.messageHandlers?.cafeThermalV1;
 if(!window.restaurantNative && typeof phone?.postMessage==='function'){
  window.restaurantNative={printing:true,sendReceipt:job=>phone.postMessage(job)};
 }
 const device=()=>window.restaurantNative?.printing===true;
 const labels={
  sent:['Данные переданы принтеру','Đã gửi dữ liệu đến máy in'],
  failed:['Счёт закрыт. Передать чек не удалось. Проверьте принтер.','Đã đóng hóa đơn. Không gửi được dữ liệu. Hãy kiểm tra máy in.'],
  uncertain:['Счёт закрыт. Проверьте бумагу у принтера. Повторная печать отключена.','Đã đóng hóa đơn. Kiểm tra giấy in. Không tự động in lại.'],
  pending:['Счёт закрыт. Чек в очереди печати','Đã đóng hóa đơn. Đang chờ in'],
  leased:['Счёт закрыт. Ожидаем подтверждения передачи. Проверьте принтер.','Đã đóng hóa đơn. Đang chờ xác nhận. Kiểm tra máy in.']
 };
 function encode(bytes){
  let data='';
  for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(data);
 }
 async function send(job){
  const lib={createCanvas(width,height){
   const canvas=document.createElement('canvas');
   canvas.width=width;
   canvas.height=height;
   return canvas;
  }};
  const images=await thermalReceipt.loadCodes(job,buf=>createImageBitmap(new Blob([buf])));
  try{
   const pages=thermalReceipt.pages(job,lib,images);
   if(pages.reduce((n,p)=>n+p.bitmap.length,0)>2097152)throw Error('PRINT_TOO_LARGE');
   const out=await window.restaurantNative.sendReceipt({
    host:job.printer.host,port:job.printer.port,
    pages:pages.map(p=>({width:p.bytes,data:encode(p.bitmap)}))
   });
   return ['sent','failed','uncertain'].includes(out?.state)?out.state:'uncertain';
  }finally{images.forEach(({image})=>image.close?.())}
 }
 async function test(printer,purpose='receipt'){
  return send({printer,purpose,is_test:true,payload:{destination:purpose==='kitchen'?'BẾP':'QUẦY THU NGÂN',
   lines:['TEST','KIỂM TRA MÁY IN','Tiếng Việt · ă â đ ê ô ơ ư · ạ ề ỗ ứ','Проверка связи. Ничего готовить не нужно.']}});
 }
 async function issue({rpc,c,body,r,codes,vi,notice}){
  const direct=device();
  if(window.restaurantNative && !direct)throw Error('NATIVE_DRIVER_MISSING');
  let job;
  try{
   job=await rpc('rp_issue_and_print',{c,r,b:body,direct,codes:codes.map(([src])=>src)});
  }catch(err){
   // Only a confirmed missing RPC on an older server can use the previous web flow.
   if(err.code!=='PGRST202'||direct)throw err;
   await rpc(body.split_checks?'rp_bill_issue_split':'rp_bill_issue',{c,r,b:body});
   return 'browser';
  }
  if(job?.mode==='browser'&&!direct)return 'browser';
  return deliver(job,{rpc,c,vi,notice},false);
 }

 async function accept({rpc,c,r,a,b,vi,notice}){
  const direct=device();
  if(window.restaurantNative && !direct)throw Error('NATIVE_DRIVER_MISSING');
  let answer;
  try{
   answer=await rpc('rp_accept_and_print',{c,r,a,b,direct});
  }catch(e){
   if(e.code!=='PGRST202'||direct)throw e;
   return a==='prepare_incoming'?rpc('rp_prepare_incoming',{c,r,b}):rpc('rp_operational_command',{c,r,a,b});
  }
  if(!Array.isArray(answer?.print_jobs))throw Error('INVALID_PRINT_RESPONSE');
  // Each round belongs to this acceptance only. Write in order on one socket
  // at a time. Do not let the last successful round hide an earlier failure.
  const alerts=[];
  for(const job of answer.print_jobs){
   await deliver(job,{rpc,c,vi,notice:(message,bad)=>alerts.push({message,bad})},true);
  }
  const alert=alerts.find(entry=>entry.bad)||alerts.at(-1);
  if(alert)notice(alert.message,alert.bad);
  return answer;
 }

 async function deliver(job,{rpc,c,vi,notice},kitchen){
  const direct=device();
  if(!job?.job_id||!['device','bridge','existing'].includes(job.mode))throw Error('INVALID_PRINT_RESPONSE');
  let state=job.state;
  if(job.mode==='device'){
   state='uncertain';
   if(direct && job.lease){
    try{state=await send(job)}catch{state='uncertain'}
    try{await rpc('rp_device_print_ack',{c,i:job.job_id,l:job.lease,s:state})}
    catch{state='uncertain'}
   }
  }else if(job.mode==='bridge'){
   if(!kitchen)notice(vi?'Đã đưa vào hàng đợi in':'Чек в очереди печати');
   for(let i=0;i<6 && ['pending','leased'].includes(state);i++){
    await new Promise(resolve=>setTimeout(resolve,950));
    try{state=await rpc('rp_print_status',{c,i:job.job_id})}catch{break}
   }
  }
  const kitchenLabels={
   sent:['Заказ передан на принтер кухни','Đã gửi phiếu đến máy in bếp'],
   failed:['Заказ принят. Печать не удалась. Передайте блюда на кухню вручную.','Đã nhận đơn. In lỗi. Báo bếp trực tiếp.'],
   uncertain:['Заказ принят. Проверьте бумагу на кухне. Автоповтора нет.','Đã nhận đơn. Kiểm tra phiếu bếp. Không tự động in lại.'],
   pending:['Заказ принят. Лист кухни в очереди','Đã nhận đơn. Phiếu bếp đang chờ in'],
   leased:['Заказ принят. Проверьте передачу на кухню.','Đã nhận đơn. Kiểm tra máy in bếp.']
  };
  const messages=kitchen?kitchenLabels:labels;
  const value=messages[state]||messages.uncertain;
  notice(value[vi?1:0],state!=='sent');
  return job.mode;
 }
 function problem(e,vi){
  const msg=String(e?.message||'');
  if(e?.code==='PGRST202')return vi?'Cần cập nhật máy chủ in.':'Требуется обновление сервера печати.';
  if(msg.includes('NATIVE_DRIVER_MISSING'))return vi?'Hãy cập nhật ứng dụng.':'Обновите мобильную сборку для сетевой печати.';
  if(msg.includes('INVALID_LAN_TARGET'))return vi?'Kiểm tra địa chỉ và cổng máy in.':'Проверьте адрес и порт сетевого принтера.';
  if(msg.includes('BRIDGE_OFFLINE'))return vi?'Kiểm tra kết nối in trên Android hoặc máy tính tại quán.':'Нет связи с принтерами. Проверьте, открыт ли приём печати на Android или компьютере кафе.';
  if(msg.includes('ENABLE_RECEIPT_PRINTER'))return vi?'Bật máy in hóa đơn trong phần cài đặt.':'Включите принтер чеков в настройках кафе.';
  if(/BILL_NOT_OPEN|VERSION_CONFLICT|SPLIT_MISMATCH|ROLE_DENIED|BILL_NOT_ASSIGNED/.test(msg))return vi?'Kiểm tra quyền và tải lại hóa đơn.':'Обновите заказ и проверьте состав счёта и права доступа.';
  return vi?'Chưa xác nhận. Thử lại với cùng mã yêu cầu.':'Сервер не подтвердил результат. Повторите этой же кнопкой. Номер запроса сохранён.';
 }
 return {issue,accept,device,test,problem,send};
})();