// Browser integration with local menus and an intercepted transport. Never contact a venue.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 try{
 for(const venue of ['sun-sea','chez-oanh']){
  const page=await browser.newPage({viewport:{width:390,height:844},locale:'ru-RU',hasTouch:true});
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>console.error(venue,e.message));
  let items=[],sent,enabled=true;
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.hostname==='fixture.invalid'){
    const file=path.resolve('.'+url.pathname);
    if(file.startsWith(process.cwd()+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()&&!/ph\d+\.js$/.test(file))return route.fulfill({path:file});
    return route.fulfill({body:''});
   }
   if(req.resourceType()==='script')return route.fulfill({body:''});
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST, OPTIONS'};
   if(req.method()==='OPTIONS')return route.fulfill({headers,body:''});
   if(url.pathname.endsWith('/rp_web_submit'))sent=req.postDataJSON();
   return route.fulfill({headers,json:{items,ok:true,enabled,online:true,booking:true}});
  });
  await page.goto('https://fixture.invalid/'+venue+'/index.html',{waitUntil:'domcontentloaded'});
  const sun=venue==='sun-sea';
  items=await page.evaluate(prefix=>DATA.flatMap(s=>s.items.flatMap((it,n)=>opts(it).map((o,k)=>{
   const key=[prefix,s.id,n,...(Array.isArray(it[5])?[k]:[])].join('|');
   return {key,id:key,names:{ru:it[0],vi:it[1]},price:o[1]};
  }))),sun?'sunsea':'chez');
  if(process.env.CATALOG_FIXTURE)items=JSON.parse(fs.readFileSync(path.join(process.env.CATALOG_FIXTURE,venue+'.json'),'utf8')).items;
  const click=selector=>page.locator(selector).first().click();
  try{
   await click('#gate [data-l="ru"]');
   if(sun){
    assert(await page.isHidden('#cur'));
    assert(await page.isHidden('#q'));
    await click('#menu-search');
    assert(await page.isVisible('#q'));
    await click('#menu-search');
    await click('#sunsea-online-order');
    await click('#online-order-dialog .dismiss-x');
    await page.evaluate(()=>{
     window.flights=0;
     new MutationObserver(records=>{
      for(const r of records)for(const node of r.addedNodes)if(node.matches?.('img.fly'))window.flights++;
     }).observe(document.body,{childList:true});
    });
    await click('#menu [data-online][data-delta="1"]');
    assert.equal(await page.evaluate(()=>window.flights),1);
    await click('#sunsea-online-order');
    assert(await page.locator('.online-line').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await click('#online-order-dialog summary');
    await click('[data-tag]');
    await page.fill('#online-phone','+84901234567');
    await click('#online-checkout [type=submit]');
   }else{

    await click('#menu [data-k][data-d="1"]');
    await click('#barBtn');
    assert(await page.isHidden('#splitBtn'));
    await click('#waiterBtn');
    await page.fill('dialog[open] input[type=tel]','+84901234567');
    await click('dialog[open] [type=submit]');
   }
   await page.waitForFunction(()=>document.body.innerText.includes('Спасибо за ваш заказ!'));
   assert.equal(sent.channel,'online');assert.equal(sent.items[0].quantity,1);
   assert.equal(sent.slug,sun?'sun-sea':'chez-oanh-test');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   enabled=false;
   await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   await page.getByText('Кафе временно недоступно',{exact:true}).waitFor();
   console.log('PASS mobile online checkout and pause',venue);
  }catch(e){console.error(await page.locator('body').innerText().then(s=>[s.slice(0,125),s.slice(-210)]));throw e}
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
