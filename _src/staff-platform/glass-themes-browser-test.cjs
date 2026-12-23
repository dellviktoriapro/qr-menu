const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// Isolate real generated screens from the remote database. Fixture state is read-only.
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[],fixtures=new Map();
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=new URL(route.request().url()),name=decodeURI(url.pathname.slice(1));
   if(url.origin!=='https://fixture.invalid')return route.abort();
   if(fixtures.has(name))return route.fulfill({contentType:'application/javascript',body:fixtures.get(name)});
   if(name==='app/')return route.fulfill({contentType:'text/html',body:fs.readFileSync('app/index.html','utf8').replace(/<script[\s\S]*?<\/script>/g,'')});
   const file=path.resolve(name);
   return file.startsWith(path.resolve('app')+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
  });
  const inject=async content=>{const name='app/fixture'+fixtures.size+'.js';fixtures.set(name,content);await page.addScriptTag({url:'https://fixture.invalid/'+name})};
  const source=name=>fs.readFileSync('app/'+name+'.js','utf8');
  await page.goto('https://fixture.invalid/app/');
  await page.locator('main').evaluate(n=>n.ownerDocument.body.classList.remove('app-booting'));
  if(process.env.QA_SHOTS)await page.screenshot({path:path.join(process.env.QA_SHOTS,'glass-live-login-390.png')});
  for(const n of ['session-controls','menu-brand','menu-editor','save-notice','palettes','platform-chrome','admin-inbox','operations-core','staff-ui','full-state','flow-contract','flow-alerts','date-range','flow-ui','dialog-controls'])await page.addScriptTag({url:'https://fixture.invalid/app/'+n+'.js'});
  await inject("const staffAccess={pending:()=>false},client={rpc:()=>({data:null,abortSignal:()=>Promise.resolve({data:null})})};");
  await inject(source('admin').split('client.auth.getSession().then')[0].replace('return {start,show};','return {start,show,shell,detail};'));
  const replacement=`return {start,openAdmin,stop,example(role,design,screen){
   cafe={id:'c',name:'Sun&Sea',role,display_name:'Марина',design,currency:'VND'};
   cafes=[cafe];const now=new Date().toISOString(),me={id:'x',role,name:'Марина',active:true};
   snapshot={cafe,me,staff_enabled:true,features:{kitchen:true,floor_marks:true},staff:[me],shifts:{x:true},
      orders:[{id:'order',number:8,bill_id:'bill',check_id:'check',waiter_id:'x',status:'cooking',created_at:now,sent_at:now,
      items:[{id:'line',quantity:1,station:'kitchen',name_snapshot:{ru:'Яйца пашот с лососем',vi:'Trứng cá hồi'},unit_price_minor:130000},{id:'drink',quantity:2,station:'bar',name_snapshot:{ru:'Айс-латте',vi:'Cà phê'},unit_price_minor:50000}]}],
      menu:[],bills:[{id:'bill',table_id:null,status:'open',version:0,opened_at:now}],checks:[{id:'check',bill_id:'bill',label:'Общий счёт'}],tables:[],server_at:now};
   staffData={me:'x',members:[me],role,settings:{},requests:[],audit:[],events:[],invites:[]};view=screen;shell();render();
  }};`;
  await inject(source('operations').replace('return {start,openAdmin,stop};',replacement));
  const ids=['glass-pine','glass-aqua','glass-wine','glass-rose','glass-sea-light','glass-coast-light','glass-coast-dark'];
  assert.deepEqual(await page.evaluate(()=>THEMES.map(t=>t.id)),ids);
  assert.equal(await page.evaluate(()=>resolveTheme('wine').id),'glass-wine');
  assert.equal(await page.evaluate(()=>resolveTheme('glass-sea-dark').id),'glass-coast-dark');
  assert.equal(await page.evaluate(()=>resolveTheme('glass-olive').id),'glass-pine');
  for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:844});
   for(const id of ids){
    await page.evaluate(id=>{saveNotice.clear();operationsUi.example('waiter',id,'orders');},id);
    await page.getByRole('button',{name:/В работе/}).click();
    await page.locator('.original-flow .oc.v2').first().waitFor({state:'visible'});
    assert.equal(await page.locator('#operations-root').getAttribute('data-palette'),id);
    const size=await page.evaluate(()=>({screen:innerWidth,doc:document.documentElement.scrollWidth,card:document.querySelector('.original-flow .oc.v2')?.scrollWidth,inner:document.querySelector('.original-flow .oc.v2')?.clientWidth}));
    assert(size.doc<=size.screen+1,JSON.stringify(size));if(size.card)assert(size.card<=size.inner+1,JSON.stringify(size));
    const bg=await page.locator('#operations-root .app-workspace').evaluate(node=>getComputedStyle(node).backgroundImage);
    const artwork=id==='glass-pine'?'glass-pine':id.startsWith('glass-sea-')?'glass-aqua':id.startsWith('glass-coast-')?'glass-coast':null;
    assert(artwork?bg.includes(artwork+'-mist-'):!bg.includes('url('),bg.slice(0,150));
    assert.equal(await page.locator('#operations-root .op-header').evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await page.locator('#operations-root .op-header').evaluate(n=>getComputedStyle(n).backgroundImage),'none');
    if(process.env.QA_SHOTS&&width===390)await page.screenshot({path:path.join(process.env.QA_SHOTS,id+'-live-orders.png')});
    await page.evaluate(id=>operationsUi.example('owner',id,'orders'),id);
    if(width<761)await page.locator('#operations-root .app-menu-toggle').click();
    const nav=await page.locator('#op-tabs button[aria-current=page]').evaluate(node=>{
     const css=getComputedStyle(node),label=getComputedStyle(node.querySelector('span'));
     const probe=document.createElement('span');node.append(probe);
     probe.style.color=css.getPropertyValue('--scene-button-ink');const ink=getComputedStyle(probe).color;probe.remove();
     return {image:css.backgroundImage,color:css.color,label:label.color,ink};
    });
    assert(nav.image.includes('linear-gradient')&&nav.color===nav.ink&&nav.label===nav.ink,JSON.stringify(nav));
    if(width<761)await page.locator('#operations-root .app-sidebar-close').click();
    await page.locator('[data-wt=closed]').click();
    await page.locator('[data-range-open]').click();
    await page.locator('[data-range-preset="7"]').click();
    const calendar=await page.locator('.range-dialog').evaluate(dialog=>{
     const color=value=>{const probe=document.createElement('span');dialog.append(probe);probe.style.color=value;const result=getComputedStyle(probe).color;probe.remove();return result};
     const css=getComputedStyle(dialog),get=selector=>getComputedStyle(dialog.querySelector(selector)).color;
     return {surface:css.backgroundColor,ink:color(css.getPropertyValue('--design-ink')),muted:color(css.getPropertyValue('--design-muted')),accentInk:color(css.getPropertyValue('--scene-button-ink')),
      title:get('.range-title strong'),hint:get('.range-hint'),week:get('.range-week'),day:get('.range-grid button:not(.selected)'),selected:get('.range-grid button.selected'),apply:get('.range-apply'),preset:get('[data-range-preset]')};
    });
    for(const key of ['title','day','preset'])assert.equal(calendar[key],calendar.ink,JSON.stringify(calendar));
    for(const key of ['hint','week'])assert.equal(calendar[key],calendar.muted,JSON.stringify(calendar));
    for(const key of ['selected','apply'])assert.equal(calendar[key],calendar.accentInk,JSON.stringify(calendar));
    if(process.env.QA_SHOTS&&width===390)await page.screenshot({path:path.join(process.env.QA_SHOTS,id+'-calendar.png')});
    await page.locator('[data-range-cancel]').click();

   }
   await page.evaluate(()=>{operationsUi.stop();adminUi.shell();document.querySelector('#admin-nav-appearance').click()});
   // Simulate an installable browser without triggering installation.
   await page.evaluate(()=>{
    const install=document.createElement('button');install.id='install-app';install.className='quiet';install.textContent='Установить приложение';
    document.querySelector('#admin-sidebar-exit-slot').append(install);
   });
   for(const id of ids){
    await page.locator('.theme-choices button[value="'+id+'"]').click();
    assert.equal(await page.locator('#admin-root').getAttribute('data-palette'),id);
    assert.equal(await page.locator('#admin-root .admin-header').evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await page.locator('#admin-root .admin-header').evaluate(n=>getComputedStyle(n).backgroundImage),'none');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const controls=await page.evaluate(()=>{
     const root=document.querySelector('#admin-root'),css=getComputedStyle(root);
     const appearance=id=>{const style=getComputedStyle(document.getElementById(id));return [style.backgroundImage,style.backgroundColor,style.color,style.borderColor]};
     const swatch=document.createElement('span');root.append(swatch);
     const color=value=>{swatch.style.color=value;return getComputedStyle(swatch).color};
     const expected={field:color(css.getPropertyValue('--glass-field')),ink:color(css.getPropertyValue('--design-ink')),frame:color(css.getPropertyValue('--design-frameInk'))};
     swatch.remove();
     return {exit:appearance('admin-exit'),install:appearance('install-app'),badge:appearance('admin-inbox-count'),expected};
    });
    assert(controls.exit[0].includes('linear-gradient')&&controls.exit[0]===controls.install[0],JSON.stringify(controls));
    assert.equal(controls.exit[2],controls.expected.frame);
    assert.equal(controls.install[2],controls.expected.frame);
    assert.equal(controls.badge[1],controls.expected.field);
    assert.equal(controls.badge[2],controls.expected.ink);
    if(width<761)await page.locator('#admin-root .app-menu-toggle').click();
    if(process.env.QA_SHOTS&&width===390)await page.screenshot({path:path.join(process.env.QA_SHOTS,id+'-admin-sidebar.png')});
    if(width<761)await page.locator('#admin-root .app-sidebar-close').click();
   }
   await page.evaluate(()=>{
    saveNotice.clear();
    adminUi.detail({id:'test',name:'Sun&Sea',slug:'sun-sea',active:true,created_at:'2026-11-12',owners:[],invites:[],stats:{orders:0,order_amount:0,recorded_payments:0},currency:'VND'});
   });
   const layout=await page.evaluate(()=>{
    const a=document.getElementById('settings-staff').getBoundingClientRect(),b=document.getElementById('settings-menu-design').getBoundingClientRect(),d=document.getElementById('admin-dialog');
    return {a:a.width,b:b.width,ah:a.height,bh:b.height,top:a.top-b.top,scroll:d.scrollWidth-d.clientWidth};
   });
   assert(Math.abs(layout.a-layout.b)<=1&&Math.abs(layout.top)<=1&&layout.ah===layout.bh&&layout.scroll<=1,JSON.stringify(layout));
   if(process.env.QA_SHOTS)await page.screenshot({path:path.join(process.env.QA_SHOTS,'admin-settings-'+width+'.png')});
   await page.locator('#admin-dialog [data-close]').click();
   if(process.env.QA_SHOTS)await page.screenshot({path:path.join(process.env.QA_SHOTS,'glass-live-admin-'+width+'.png')});
   await page.evaluate(()=>{operationsUi.example('owner','glass-aqua','appearance')});
   assert.equal(await page.locator('.op-palettes button[data-palette]').count(),ids.length);
   assert(await page.locator('.op-palettes button[data-palette=glass-aqua]').getAttribute('aria-pressed')==='true');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS glass themes, legacy mapping, staff and admin palette picker at 320/390/1280');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
