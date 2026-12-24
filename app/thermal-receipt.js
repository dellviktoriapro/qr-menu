(function(){
'use strict';
const numbers=typeof module==='object'?require('./numbers.json'):window.sunSeaPrintedNumbers||{};
const title=n=>typeof n==='string'?n:n?.vi||n?.ru||n?.en||'—';
function lines(job){
 const p=job.payload;if(job.is_test)return ['ТЕСТ ПЕЧАТИ — НЕ ЗАКАЗ',p.destination||'',...p.lines.slice(1),'TEST PRINT — NOT AN ORDER'];
 if(job.purpose==='receipt')return guestReceipt(p);
 const result=[p.title,p.cafe||'',`Стол / Ban: ${p.table||'—'}`];if(p.order_number)result.push(`Заказ / Order: ${p.order_number}`);
 if(p.comment)result.push(p.comment);if(p.wishes?.length){const tags={kid:'С ребёнком / Co tre em',together:'Подать вместе / Cung luc',drinksfirst:'Сначала напитки / Do uong truoc',nospicy:'Не остро / Khong cay',spicy:'Остро / Cay'};result.push(p.wishes.map(x=>tags[x]||x).join('; '));}
 for(const i of p.items||[]){const key=String(i.key||'').split('|').slice(1).join('|'),num=numbers[key],name=title(i.name);result.push(`${i.qty} x ${num&&!name.startsWith('№ ')?'№ '+num+' · ':''}${name}`);if(i.name?.ru&&i.name?.ru!==name)result.push(i.name.ru);if(i.note)result.push('  '+i.note);}
 return result.filter(Boolean);
}
function guestReceipt(payload) {
 const currency=payload.currency || 'VND';
 const amount=value=>value.toLocaleString('vi-VN')+' '+currency;
 const rows=['HÓA ĐƠN',payload.cafe,payload.table?'Bàn '+payload.table:'Đơn trực tuyến'];
 if(payload.page)rows.push('Hóa đơn '+payload.page);
 if(payload.issued_at)rows.push(new Date(payload.issued_at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}));
 let total=0;
 for(const item of payload.items || []) {
  const name=typeof item.name==='string'?item.name:item.name?.vi || item.name?.en || item.name?.ru || 'Món ăn';
  const number=numbers[String(item.key || '').split('|').slice(1).join('|')];
  rows.push(item.qty+' × '+(number && !name.startsWith('№ ')?'№ '+number+' · ':'')+name);
  if(item.note)rows.push('  '+item.note);
  const subtotal=item.qty*item.price;
  rows.push(amount(subtotal));
  total+=subtotal;
 }
 rows.push('------------------------','Tổng cộng: '+amount(total));
 return rows.filter(Boolean);
}
// Shared 1-bit receipt renderer. Only the device adapter adds ESC/POS commands.
function layout(job,canvasLib,images=[]) {
 const width=job.printer.paper_width===58?384:576, font=24, step=34, margin=14;
 const measure=canvasLib.createCanvas(width,1).getContext('2d');
 measure.font=font+'px Arial, sans-serif';
 const rows=[];
 for(const line of lines(job)){
  let row='';
  for(const word of String(line).split(/\s+/)){
   const next=row?row+' '+word:word;
   if(measure.measureText(next).width<=width-2*margin){row=next;continue}
   if(row)rows.push(row);
   row='';
   for(const ch of word){
    if(measure.measureText(row+ch).width>width-2*margin){rows.push(row);row=''}
    row+=ch;
   }
  }
  rows.push(row);
 }
 const size=Math.min(244,Math.floor(width/images.length)-2*margin);
 const height=rows.length*step+2*margin+(images.length?size+66:0);
 if(height>16000)throw Error('RECEIPT_TOO_LONG');
 const canvas=canvasLib.createCanvas(width,height),ctx=canvas.getContext('2d');
 ctx.fillStyle='white';ctx.fillRect(0,0,width,height);
 ctx.fillStyle='black';ctx.font=measure.font;
 rows.forEach((r,i)=>ctx.fillText(r,margin,margin+font+i*step));
 const top=rows.length*step+margin;
 ctx.textAlign='center';ctx.font='bold 15px Arial, sans-serif';
 images.forEach(({image,kind},i)=>{
  const center=width*(i+.5)/images.length;
  const scale=size/Math.max(image.width,image.height);
  const w=Math.round(scale*image.width),h=Math.round(scale*image.height);
  ctx.drawImage(image,Math.round(center-w/2),top+Math.floor((size-h)/2),w,h);
  ctx.fillText(kind==='payment'?'Thanh toán':'Tiền tip cho nhân viên',center,top+size+22,width/images.length-8);
 });
 const data=ctx.getImageData(0,0,width,height).data,bytes=width/8,bitmap=new Uint8Array(bytes*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const offset=(y*width+x)*4;
  if(data[offset]*.299+data[offset+1]*.587+data[offset+2]*.114<150)bitmap[y*bytes+(x>>3)]|=0x80>>(x&7);
 }
 return {bytes,height,bitmap};
}
function pages(job,canvasLib,images=[]) {
 const groups=job.payload.pages;
 if(job.is_test||job.purpose!=='receipt'||!groups)return [layout(job,canvasLib)];
 if(!groups.length)throw Error('EMPTY_RECEIPT');
 let allocated=0;
 return groups.map((items,i)=>{
  const page=layout({...job,payload:{...job.payload,items,
    page:groups.length>1?(i+1)+' / '+groups.length:null}},canvasLib,images);
  allocated+=page.bitmap.length;
  if(allocated>2097152)throw Error('PRINT_TOO_LARGE');
  return page;
 });
}
function raster(job,canvasLib,images=[]) {
 return Buffer.concat(pages(job,canvasLib,images).flatMap(({bytes,height,bitmap})=>[
  Buffer.from([0x1b,0x40,0x1d,0x76,0x30,0,bytes,0,height&255,height>>8]),
  Buffer.from(bitmap),Buffer.from([10,10,10,0x1d,0x56,0])
 ]));
}
async function loadCodes(job,decode) {
 if(job.is_test||job.purpose!=='receipt')return [];
 const found=await Promise.all((job.payload.codes||[]).slice(0,2).map(async code=>{
  try {
   if(!['payment','tip'].includes(code.kind)||!code.src.startsWith('https://vppgtrbewgqigfinknex.supabase.co/storage/v1/object/sign/restaurant-qr/'))return;
   const response=await fetch(code.src,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(4500)});
   if(!response.ok || !/^image\/(png|jpeg|webp)\b/i.test(response.headers.get('content-type')||''))return;
   const buf=await response.arrayBuffer();
   if(buf.byteLength>2048*1024)return;
   const image=await decode(buf);
   if(image.width && image.height)return {image,kind:code.kind};
  }catch{/* A missing QR never substitutes another employee's code. */}
 }));
 return found.filter(Boolean);
}
if(typeof module==='object')module.exports={lines,raster,pages,loadCodes};
else window.thermalReceipt={pages,loadCodes};

})();
