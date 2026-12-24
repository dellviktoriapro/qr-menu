// Local browser fixture: the iPhone has no plugin. The only print transport
// is the paired Android, with a mocked native socket and no production API.
const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 try{
  for(const [width,colorScheme] of [[390,'light'],[1280,'dark']]){
   const page=await browser.newPage({viewport:{width,height:810},colorScheme});
   page.setDefaultTimeout(5000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<div id="operations-root"></div>'}));
   await page.goto('https://fixture.invalid/');
   await page.addScriptTag({path:'app/supabase-client.js'});
   await page.evaluate(()=>{
    window.packets=[];
    window.Capacitor={getPlatform:()=>'android',isPluginAvailable:()=>true,
     nativePromise:async(_,method,args)=>{
      if(method==='send'){packets.push(args);return {state:'sent'}}
     }};
    const key='sb_publishable_fixture';
    window.client=window.createRestaurantClient('https://example.invalid',key,{auth:{persistSession:false,autoRefreshToken:false}});
    window.client.auth.signOut=async()=>{window.loggedOut=true;return {error:null}};
    const printer={paper_width:80,host:'192.168.1.201',port:9100,enabled:true,purpose:'receipt'};
    window.client.rpc=async name=>({data:name==='rp_print_bridge_pair'?{token:'d'.repeat(64)}:{routes:[printer],jobs:[]}});
    window.fetch=async (url,args)=>{
      const body=JSON.parse(args.body);
      if(!window.loggedOut||args.headers.apikey!==key||body.t!=='d'.repeat(64)||args.credentials!=='omit')throw Error('BAD_AUTH');
      if(url.endsWith('rp_core_poll')){
        const jobs=window.polled?[]:[{printer,is_test:true,purpose:'receipt',id:'j',lease:'l',payload:{lines:['TEST']}}];
        window.polled=true;
        return Response.json(jobs);
      }
      if(url.endsWith('rp_print_bridge_ack'))window.ack=body;
      return new Response(null,{status:204});
    };
   });
   for(const name of ['_src/mobile/native-shell.js','_src/mobile/phone-station.js','app/thermal-receipt.js','app/print-core.js','app/printer-ui.js'])await page.addScriptTag({path:name});
   await page.addStyleTag({path:'app/operations.css'});
   await page.evaluate(async()=>{
    const dialog=(name,body)=>{
     const d=document.createElement('dialog');
     d.innerHTML=body;document.body.append(d);d.showModal();return d;
    };
    const ui=window.lanPrinterUi;
    await ui.open({cafe:{id:'c',name:'Cafe'},dialog,esc:String,status:console.error});
   });
   assert(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1));
   await page.click('[data-start-station]');
   await page.click('[data-start-confirm]');
   await page.waitForFunction(()=>window.ack?.s==='sent');
   assert.deepEqual(await page.evaluate(()=>[packets.length,packets[0].host,packets[0].pages[0].width,ack.i,ack.l]),[1,'192.168.1.201',72,'j','l']);
   assert(await page.evaluate(()=>{
    const d=document.querySelector('dialog[open]');
    return d.scrollWidth<=d.clientWidth+1 && !d.textContent.includes('d'.repeat(64));
   }));
   await page.locator('dialog[open] button').last().click();
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('PASS receiver setup, logout, anonymous poll, raster output, ACK and stop');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
