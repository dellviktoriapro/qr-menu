// Offline integration: emulate the Scripting WebView, run the real socket
// transport over loopback, and compare every byte to the desktop renderer.
const fs=require('node:fs'),assert=require('node:assert/strict');
const vm=require('node:vm'), net=require('node:net'),{once}=require('node:events');
const canvas=require(process.env.CANVAS_MODULE);
const renderer=require('./printer-bridge/receipt.cjs');
const source=fs.readFileSync('_src/mobile/iphone/index.tsx','utf8');
const compiled=require('esbuild').transformSync(source,{loader:'tsx',format:'cjs',target:'es2021'}).code;
const packets=[];
let handler,done,local,connections=0;
class WebViewController{
 async addScriptMessageHandler(name,fn,options){
  assert.equal(name,'cafeThermalV1');
  assert(options.includeFrameInfo);
  handler=fn;
 }
 async loadURL(url){this.url=url;return true}
 async present(){try{await exercise(this)}catch(e){console.error(e);throw e}}
 dispose(){}
}
const server=net.createServer(s=>{
 const chunks=[];
 s.on('data',c=>chunks.push(c));
 s.on('end',()=>packets.push(Buffer.concat(chunks)));
});
const wrappedNet={createConnection(options){
 assert.equal(options.port,9100);
 assert.equal(options.host,'192.168.1.200');
 connections++;
 return net.createConnection({host:'127.0.0.1',port:local});
}};
async function exercise(view){
 const frame={url:view.url,isMainFrame:true};
 assert.equal(await view.shouldAllowRequest({url:view.url}),true);
 assert.equal(await view.shouldAllowRequest({url:'https://example.invalid/'}),false);
 const open=job=>handler(job,{frame});
 const test={host:'192.168.1.200',port:9100,pages:[{width:72,data:Buffer.alloc(72).toString('base64')}]};
 for(const invalid of [{host:'example.invalid'},{host:'127.0.0.1'},{host:'8.8.8.8'},{host:'192.168.01.2'},{port:8080},
   {pages:[]},{pages:[{width:48,data:'AA=='}]},{pages:[{width:72,data:'?'}]}]){
  assert.equal((await open({...test,...invalid})).state,'failed');
 }
 assert.equal((await handler(test,{frame:{...frame,isMainFrame:false}})).state,'failed');
 assert.equal((await handler(test,{frame:{...frame,url:view.url+'other'}})).state,'failed');
 assert.equal(connections,0);
 const window={webkit:{messageHandlers:{cafeThermalV1:{postMessage:open}}}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/print-core.js','utf8'),{
  window,thermalReceipt:renderer,document:{createElement:()=>canvas.createCanvas(1,1)},btoa,
  setTimeout,clearTimeout,Blob,createImageBitmap:()=>{}
 });
 const driver=window.receiptPrinter;
 assert(driver.device());
 const item={name:{vi:'Trứng chần cá hồi',ru:'Блюдо'},qty:2,price:70000,note:'Ít ớt'};
 const printer={host:test.host,port:9100,paper_width:80};
 const meal={printer,purpose:'kitchen',payload:{items:[item],title:'BẾP',order_number:15,table:'9'}};
 const guest={printer,purpose:'receipt',payload:{cafe:'Cà phê',table:'9',pages:[[item],[{...item,qty:1}]]}};
 const acknowledged=[];
 const rpc=async(name,params)=>{
  if(['rp_accept_and_print','rp_issue_and_print'].includes(name)){
   assert.equal(params.direct,true);
   const kitchen=name==='rp_accept_and_print';
   const job={...kitchen?meal:guest,mode:'device',job_id:name,lease:'once'};
   return kitchen?{print_jobs:[job]}:job;
  }
  assert.equal(name,'rp_device_print_ack');
  acknowledged.push(params.s);
 };
 const args={rpc,c:'c',r:'request',notice:()=>{}};
 await driver.accept({...args,a:'prepare_incoming',b:{}});
 await driver.issue({...args,body:{},codes:[]});
 assert.deepEqual(acknowledged,['sent','sent']);
 assert.equal(await driver.test(printer,'kitchen'),'sent');
 assert.equal(await driver.test(printer,'receipt'),'sent');
 for(let n=0;n<40 && packets.length<4;n++)await new Promise(r=>setTimeout(r,20));
 assert.equal(connections,4);
 assert.equal(packets.length,4);
 assert.deepEqual(packets[0],renderer.raster(meal,canvas));
 assert.deepEqual(packets[1],renderer.raster(guest,canvas));
 assert.equal(packets[2][6],72);
 assert.equal(packets[3][6],72);
 // More than the 1 MiB socket write limit, but valid in several chunks.
 const tall={...test,pages:[{width:72,data:Buffer.alloc(72*15500,85).toString('base64')}]};
 const started=open(tall);
 assert.equal((await open(test)).state,'failed');
 assert.equal((await started).state,'sent');
 for(let n=0;n<60 && packets.length<5;n++)await new Promise(r=>setTimeout(r,20));
 assert.equal(packets[4].length,72*15500+16);
 assert(packets[4].subarray(10,-6).equals(Buffer.alloc(72*15500,85)));
 await new Promise(resolve=>server.close(resolve));
 assert.equal((await open(test)).state,'failed');
 console.log('PASS iPhone wrapper, cafe controls, two test prints, ESC/POS and split bill over loopback');
}
(async()=>{
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 local=server.address().port;
 try{
  await new Promise((resolve,reject)=>{
   const modules={scripting:{WebViewController,Script:{exit:resolve},Dialog:{alert:()=>reject(Error('iOS flow failed'))}},
    'node:net':wrappedNet,'node:buffer':{Buffer}};
   vm.runInNewContext(compiled,{require:n=>modules[n],clearTimeout,setTimeout,Uint8Array});
  });
 }finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
