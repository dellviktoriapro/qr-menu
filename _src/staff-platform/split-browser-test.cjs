// Offline fixture only. No server, printer or user account.
const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 try{
 for(const width of [390,1280,320]){
  const page=await browser.newPage({viewport:{width,height:820},colorScheme:width===1280?'light':'dark'});
  page.setDefaultTimeout(3000);
  page.on('pageerror',e=>console.error(e.message));
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<div id="operations-root"><div id="op-content"></div></div>'}));
  await page.addInitScript(()=>{
    window.print=()=>parent.printed=Array.from(document.querySelectorAll('section'),section=>
      Array.from(section.querySelectorAll('figcaption'),caption=>caption.textContent));
  });
  await page.route('https://vppgtrbewgqigfinknex.supabase.co/**',route=>route.fulfill({
    contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50"/></svg>'
  }));
  await page.goto('https://fixture.invalid/');
  for(const name of ['admin','fonts','operations','platform-shell','report','staff','guest-incoming','flow','design-finish'])await page.addStyleTag({path:'app/'+name+'.css'});
  for(const name of ['palettes','operations-core','full-state','flow-contract','date-range','flow-ui','dialog-controls'])await page.addScriptTag({path:'app/'+name+'.js'});
  for(const name of ['thermal-receipt','print-core'])await page.addScriptTag({path:'app/'+name+'.js'});
  const palette=require('node:fs').readFileSync('app/operations.js','utf8').split('\n').find(l=>l.includes('function applyPalette()'));
  await page.addScriptTag({content:`{const core=operationsCore,snapshot={cafe:{design:innerWidth===390?'pine':innerWidth===320?'wine':'atelier'}};${palette}
applyPalette()}`});
  await page.evaluate(()=>{
   const now=new Date().toISOString(),me={id:'w',name:'Иван',role:'waiter',active:true},cafe={id:'c',name:'Кафе',currency:'VND'};
   const snapshot={features:{receipt_qr:innerWidth!==1280},cafe,me,server_at:now,staff:[me],menu:[{id:'new-dish',external_key:'sunsea|vegetables|0',names:{ru:'Жареные овощи',vi:'Rau'},station:'kitchen',price_minor:70000,active:true},{id:'new-drink',external_key:'sunsea|coffee|0',names:{ru:'Кофе',vi:'Cà phê'},station:'bar',price_minor:40000,active:true}],tables:[],shifts:{w:true},checks:[{id:'ck',bill_id:'bill',label:'Общий счёт'}],
    bills:[{id:'bill',table_id:null,status:'open',version:0,opened_at:now}],
    orders:[{id:'ord',number:1,bill_id:'bill',check_id:'ck',waiter_id:'w',status:'cooking',created_at:now,sent_at:now,items:[{id:'line',quantity:2,station:'kitchen',name_snapshot:{ru:'Филе с овощами',vi:'Cá'},unit_price_minor:150000},{id:'drink',quantity:1,station:'bar',name_snapshot:{ru:'Чай',vi:'Trà'},unit_price_minor:30000}]}]};
   const render=()=>staffFlow.render(document.getElementById('op-content'),{snapshot,cafe,screen:'orders',headerManaged:true,lang:'ru',incoming:[],services:[],onRender:render,
    loadReceiptProfile:async()=>{
     const base='https://vppgtrbewgqigfinknex.supabase.co/storage/v1/object/sign/restaurant-qr/c/';
     return {cafe_id:'c',members:[{...me,tip_url:innerWidth===320?'':base+'tip'}],settings:{payment_url:base+'pay'}};
    },
    onIssueBill:async(body,r,codes)=>{
     window.sent=body;
     if(!window.retry)return false;
     return receiptPrinter.issue({rpc:async(name,params)=>{
       if(name!=='rp_issue_and_print')throw Error('UNEXPECTED_TRANSPORT');
       window.receiptRequest=params;
       return {mode:'browser'};
     },c:cafe.id,body,r,codes,vi:false,notice:()=>{}});
    },
    onCommand:async(a,b)=>{window.reorder={a,b};return true},
    onCloseWithoutPrint:async body=>{window.noPrint=body;return true}});
   window.fixture=snapshot;window.renderFixture=render;render();
  });
  const click=s=>page.locator(s).first().click();
  await click('[data-wt=all]');
  await click('[data-a=more]');
  assert.equal(await page.locator('#edTable').count(),0);
  assert.equal(await page.locator('.ed-cart').count(),0);
  await page.locator('#reorder-search').fill('Жареные овощи');
  await click('[data-reorder-item="new-dish"] [data-reorder-delta="1"]');
  await click('[data-reorder-item="new-dish"] [data-reorder-delta="1"]');
  assert.equal(await page.locator('[data-reorder-count="new-dish"]').textContent(),'2');
  assert(await page.locator('.reorder-scroll').evaluate(el=>el.clientHeight>200));
  await click('#reorder-ok');
  assert.match(await page.locator('.reorder-preview').textContent(), /Филе с овощами/);
  assert.match(await page.locator('.reorder-preview').textContent(), /Жареные овощи/);
  await page.locator('.reorder-review-line summary').click();await page.locator('[data-reorder-note]').fill('Без лука');
  await click('#reorder-back');assert.equal(await page.locator('[data-reorder-count="new-dish"]').textContent(),'2');
  await click('#reorder-ok');
  if(process.env.QA_SHOTS)await page.screenshot({path:process.env.QA_SHOTS+'/reorder-preview-'+width+'.png'});
  await click('#reorder-send');
  const reorder=await page.evaluate(()=>window.reorder);
  assert.equal(reorder.a,'order_create');assert.equal(reorder.b.reorder_bill,'bill');assert.equal(reorder.b.items.length,1);assert.deepEqual(reorder.b.items[0],{id:'new-dish',quantity:2,note:'Без лука'});
  assert(await page.isHidden('#flow-sheet'));

  assert.equal(await page.locator('.bill-close-without-print').count(),0);
  await click('[data-a=bill]');
  await click('#split-start');
  await click('[data-add="0"]');
  await click('[data-next]');
  await click('[data-add="0"]');
  assert(await page.isDisabled('[data-done]'));
  await click('[data-add="1"]');
  await click('[data-minus="0"]');
  assert(await page.isDisabled('[data-done]'));
  await click('[data-add="0"]');
  assert(await page.locator('#flow-sheetIn').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(process.env.QA_SHOTS)await page.screenshot({path:process.env.QA_SHOTS+'/split-'+width+'.png'});
  await click('[data-done]');
  await click('#issue-bill-ok');
  const body=await page.evaluate(()=>window.sent);
  assert.deepEqual(body.split_checks.map(g=>g.reduce((n,i)=>n+i.qty*i.price,0)),[150000,180000]);
  await page.evaluate(()=>window.retry=true);
  await click('#issue-bill-ok');
  await page.waitForFunction(()=>window.printed);
  const labels=width===1280?[]:width===320?['Thanh toán']:['Thanh toán','Tiền tip cho nhân viên'];
  assert.deepEqual(await page.evaluate(()=>window.printed),[labels,labels]);
  const route=await page.evaluate(()=>window.receiptRequest);
  assert.equal(route.direct,false);
  assert.deepEqual(route.b,body);
  assert.equal(route.codes.length,labels.length);
  assert(await page.isHidden('#flow-sheet'));

  await page.evaluate(()=>{
   const root=document.querySelector('#op-content');
   const profile=window.fixture;
   const cafe=profile.cafe;
   window.taps=0;
   window.routeMarks=[];
   window.singleTap=()=>staffFlow.render(root,{snapshot:profile,cafe,screen:'orders',lang:'ru',incoming:[],services:[],
    singleTapPrint:true,onRender:()=>{},onIssueBill:async body=>{
     window.taps++;
     window.lastBill=body;
     return 'device';
    }});
   window.singleTap();
  });
  await click('[data-wt=all]');
  const issueButton=page.locator('[data-a=bill]').first();
  assert.equal(await issueButton.textContent(),'Выставить счёт');
  await issueButton.click();
  await page.waitForFunction(()=>window.taps===1);
  assert.equal(await page.evaluate(()=>window.lastBill.bill_id),'bill');
  assert(await page.isHidden('#flow-sheet'));
  await click('[data-split-bill]');
  assert(await page.locator('[data-group]').first().isVisible());
  assert.equal(await page.evaluate(()=>window.taps),1);
  await click('[data-back]');
  await click('#issue-bill-cancel');
  await page.evaluate(()=>{window.fixture.me.role='owner';window.fixture.me.can_review_bills=true;window.renderFixture();window.printed=null});
  await click('[data-wt=all]');
  await page.once('dialog',dialog=>dialog.dismiss());
  await click('.bill-close-without-print');
  assert.equal(await page.evaluate(()=>window.noPrint),undefined);
  await page.once('dialog',dialog=>{assert.match(dialog.message(),/без печати/);dialog.accept()});
  await click('.bill-close-without-print');
  assert.deepEqual(await page.evaluate(()=>window.noPrint),{bill_id:'bill',version:0});
  assert.equal(await page.evaluate(()=>window.printed),null);
  console.log('PASS split/reorder/owner close without print',width);
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
