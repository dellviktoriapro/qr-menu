// Local canvas, mocked device transport and RPC. No printer or business data.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const canvas=require(process.env.CANVAS_MODULE);
const renderer=require('./printer-bridge/receipt.cjs');
const source=fs.readFileSync(__dirname+'/print-core.js','utf8');
const item={name:{vi:'Cà phê sữa đá',ru:'Кофе со льдом'},qty:2,price:50000,note:'Ít đá'};
const payload={pages:[[item],[{...item,qty:1}]],cafe:'Test',table:null};
const job={mode:'device',state:'leased',job_id:'job',lease:'one',printer:{paper_width:58,host:'192.168.1.45',port:9100},payload,purpose:'receipt'};
const rendered=renderer.pages(job,canvas);
assert.equal(rendered.length,2);
assert.equal(rendered[0].bytes,48);
assert(rendered[0].bitmap.some(b=>b!==0));
assert.notDeepEqual(rendered[0].bitmap,rendered[1].bitmap);
const packet=renderer.raster(job,canvas);
assert.equal(packet.length,rendered.reduce((sum,p)=>sum+p.bitmap.length+16,0));
assert.match(renderer.lines({...job,payload:{items:[item]}}).join(' '),/Cà phê sữa đá.*100.000 VND/);
const images=[{kind:'payment',image:canvas.createCanvas(30,30)},{kind:'tip',image:canvas.createCanvas(30,30)}];
assert(renderer.pages(job,canvas,images)[0].height>rendered[0].height);
const calls=[],alerts=[],sends=[];
const context={window:{},thermalReceipt:renderer,document:{createElement:()=>canvas.createCanvas(1,1)},
 btoa,Blob,createImageBitmap:()=>{},setTimeout:fn=>fn()};
vm.runInNewContext(source,context);
const printer=context.window.receiptPrinter;
const print=async(response,options={})=>printer.issue({
 c:'c',body:{bill_id:'bill',version:1},r:'same',codes:[],vi:false,
 notice:(message,failed)=>alerts.push([message,failed]),
 rpc:async(name,args)=>{
   calls.push([name,args]);
   if(name==='rp_issue_and_print'){
    if(response instanceof Error)throw response;
    return response;
   }
   if(name==='rp_print_status')return 'sent';
   if(name==='rp_device_print_ack'&&options.dropAck)throw Error('TIMEOUT');
 }
});
(async()=>{
 assert.equal(await print({mode:'browser'}),'browser');
 assert.equal(await print({...job,mode:'bridge',state:'pending'}),'bridge');
 assert.equal(calls.at(-1)[0],'rp_print_status');
 assert.equal(sends.length,0);
 await assert.rejects(print(Error('OFFLINE')),/OFFLINE/);
 assert.equal(calls.at(-1)[0],'rp_issue_and_print');
 context.window.restaurantNative={printing:true,sendReceipt:async out=>{sends.push(out);return {state:'sent'}}};
 assert.equal(await print(job),'device');
 assert.equal(sends.length,1);
 assert.equal(sends[0].pages.length,2);
 assert.equal(sends[0].host,job.printer.host);
 assert.equal(sends[0].pages[0].width,48);
 assert.deepEqual(Buffer.from(sends[0].pages[0].data,'base64'),Buffer.from(rendered[0].bitmap));
 assert.equal(calls.at(-1)[0],'rp_device_print_ack');
 assert.equal(calls.at(-1)[1].s,'sent');
 assert.equal(alerts.at(-1)[1],false);
 await print({...job,mode:'existing'});
 assert.equal(sends.length,1);
 await print(job,{dropAck:true});
 assert.equal(alerts.at(-1)[1],true);
 assert.equal(sends.length,2);
 context.window.restaurantNative.sendReceipt=async()=>{throw Error('LOST_CONNECTION')};
 await print(job);
 assert.equal(calls.at(-1)[1].s,'uncertain');
 assert.equal(alerts.at(-1)[1],true);
 assert(!calls.some(([name])=>name==='rp_bill_issue'));
 await assert.rejects(print({mode:'browser'}),/INVALID_PRINT_RESPONSE/);
 const firstTicket={...job,purpose:'kitchen',payload:{title:'BẾP',items:[{name:{vi:'Cá',ru:'Рыба'},qty:1,note:'Không cay'}]}};
 const kitchenCalls=[];
 context.window.restaurantNative.sendReceipt=async packet=>{sends.push(packet);return {state:'sent'}};
 const kitchen=async jobs=>printer.accept({c:'c',r:'accept',b:{submission_id:'guest'},a:'prepare_incoming',
  notice:(message,bad)=>alerts.push([message,bad]),rpc:async(name,args)=>{
   kitchenCalls.push([name,args]);
   if(name==='rp_accept_and_print')return {order_ids:['1'],print_jobs:jobs};
   if(name!=='rp_device_print_ack')throw Error('WRONG_ROUTE');
  }});
 const before=sends.length;
 await kitchen([firstTicket]);
 assert.equal(kitchenCalls[0][1].direct,true);
 assert.equal(kitchenCalls[1][1].s,'sent');
 assert.match(alerts.at(-1)[0],/кухни/);
 assert.equal(sends.length,before+1);
 assert(!renderer.lines(firstTicket).join(' ').includes('Рыба'));
 await kitchen([{...firstTicket,mode:'existing',state:'sent'}]);
 await kitchen([]);
 assert.equal(sends.length,before+1);
 console.log('PASS shared raster, split cuts, QR, one route, direct, web, bridge, lost ACK and no silent fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
