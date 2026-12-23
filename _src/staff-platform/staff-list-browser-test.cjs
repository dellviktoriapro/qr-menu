const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='https://fixture.invalid')return route.abort();
   if(url.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:'<meta charset="utf-8"><body class="operations-mode"><div id="operations-root" class="app-shell"><aside class="app-sidebar"></aside><div class="app-workspace"><div class="app-content" id="op-content"></div></div></div></body>'});
   const file=path.resolve(decodeURI(url.pathname.slice(1)));
   return file.startsWith(path.resolve('app')+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
  });
  await page.goto('https://fixture.invalid/');
  for(const name of ['admin','fonts','operations','platform-shell','report','staff','guest-incoming','flow','design-finish'])await page.addStyleTag({url:'https://fixture.invalid/app/'+name+'.css'});
  for(const name of ['palettes','operations-core','staff-ui','save-notice'])await page.addScriptTag({url:'https://fixture.invalid/app/'+name+'.js'});
  const palette=fs.readFileSync('app/operations.js','utf8').split('\n').find(line=>line.includes('function applyPalette()'));
  await page.addScriptTag({content:`window.staffPalette=design=>{const core=operationsCore,snapshot={cafe:{design},me:{role:'owner'}};${palette}applyPalette()}`});
  await page.evaluate(()=>{
   const members=[
    {id:'owner',name:'owner.b96111af-b139-458d-abff-e6135239a905',role:'owner',active:true,on_shift:true},
    {id:'waiter',name:'Виктория',phone:'+79377377734',role:'waiter',roles:['waiter','bar'],active:true,on_shift:true},
    {id:'kitchen',name:'Николай',phone:'+79610910811',role:'kitchen',active:true},
    {id:'hoa',name:'Hoa',phone:'+84368466460',role:'waiter',active:true},
    {id:'mina',name:'Mina',role:'owner',active:true},
    {id:'blocked',name:'Очень длинное имя сотрудника',phone:'+849012345678',role:'manager',active:false}
   ];
   const cafe={id:'fixture',name:'Sun&Sea'};
   window.fixtureData={me:'owner',members,role:'owner',settings:{},invites:[],events:[]};
   window.actions=[];
   window.drawStaff=()=>staffUi.render(document.getElementById('op-content'),{cafe,data:window.fixtureData,lang:'ru',onAction:(a,b)=>{window.actions.push({a,b});return Promise.resolve({ok:true})},onRefresh(){},onNotice(){}});
  });
  for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:844});
   for(const theme of ['glass-aqua','glass-wine','glass-coast-light']){
    await page.evaluate(theme=>{staffPalette(theme);drawStaff()},theme);
    await page.evaluate(()=>document.fonts.ready);
    const rows=page.locator('.staff-member');assert.equal(await rows.count(),6);
    await rows.first().scrollIntoViewIfNeeded();
    const layout=await page.evaluate(()=>[...document.querySelectorAll('.staff-member')].map(row=>{
     const labels=[...row.querySelectorAll('dt')],values=[...row.querySelectorAll('dd')],phone=row.querySelector('.staff-member-phone dd'),rect=row.getBoundingClientRect();
     return {labels:labels.map(x=>x.getBoundingClientRect().top),values:values.map(x=>x.getBoundingClientRect().top),phone:phone.textContent,phoneWidth:phone.clientWidth,phoneScroll:phone.scrollWidth,overflow:document.documentElement.scrollWidth-innerWidth,width:rect.width,height:rect.height};
    }));
    for(const row of layout){
     assert(row.overflow<=1,JSON.stringify(row));
     assert(Math.max(...row.labels)-Math.min(...row.labels)<=1&&Math.max(...row.values)-Math.min(...row.values)<=1,JSON.stringify(row));
     assert(row.phoneScroll<=row.phoneWidth+1,JSON.stringify(row));
     assert(row.height<92,JSON.stringify(row));
    }
    assert.equal(await rows.first().locator('.staff-member-name dd').textContent(),'Владелец');
    assert.equal(await rows.first().locator('.staff-more').count(),0);
    assert.equal(await rows.nth(1).locator('.staff-member-phone dd').textContent(),'+79377377734');
    assert.equal(await rows.nth(5).locator('.staff-member-status dd').textContent(),'Неактивен');
    if(process.env.QA_SHOTS)await page.locator('.staff-team-card').screenshot({path:path.join(process.env.QA_SHOTS,'staff-list-'+theme+'-'+width+'.png')});
    const menu=rows.nth(1).locator('.staff-more');
    await menu.locator('summary').click();
    await menu.locator('.staff-action-menu:popover-open').waitFor();
    await menu.locator('[data-edit-member-roles]').click();
    await menu.locator('input[value="kitchen"]').check();
    const popup=await menu.locator('.staff-action-menu').boundingBox();
    assert(popup.x>=0&&popup.x+popup.width<=width+1&&popup.y>=0&&popup.y+popup.height<=844+1,JSON.stringify(popup));
    if(process.env.QA_SHOTS&&width===390)await page.screenshot({path:path.join(process.env.QA_SHOTS,'staff-actions-'+theme+'.png')});
    await menu.locator('form button[type="submit"]').click();
    const last=await page.evaluate(()=>window.actions.at(-1));
    assert.deepEqual(last,{a:'member_set',b:{user_id:'waiter',role:'waiter',roles:['waiter','kitchen','bar'],active:true}});
   }
  }
  const actionMenu=page.locator('.staff-member').nth(1).locator('.staff-more');
  await actionMenu.locator('summary').click();
  await actionMenu.locator('.staff-action-menu:popover-open').waitFor();
  await actionMenu.locator('[data-blk]').click();
  assert.deepEqual(await page.evaluate(()=>window.actions.at(-1)),{a:'member_set',b:{user_id:'waiter',role:'waiter',active:false,deleted:false}});
  await actionMenu.locator('summary').click();
  await actionMenu.locator('.staff-action-menu:popover-open').waitFor();
  const before=await page.evaluate(()=>window.actions.length);
  await actionMenu.locator('[data-del]').click();
  assert.equal(await page.evaluate(()=>window.actions.length),before);
  await actionMenu.locator('[data-del]').click();
  assert.equal(await page.evaluate(()=>window.actions.at(-1).b.deleted),true);
  await page.evaluate(()=>{window.fixtureData.role='manager';drawStaff()});
  assert.equal(await page.locator('.staff-more').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS compact staff rows and role actions, 320/390/1280, light/dark/coastal, managers read-only');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
