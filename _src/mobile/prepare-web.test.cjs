'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {prepare}=require('./prepare-web.cjs');
test('bundles existing app locally, without browser push, service worker or bridge archive',()=>{
 const dest=fs.mkdtempSync(path.join(os.tmpdir(),'restaurant-mobile-'));
 try{
  const files=prepare(path.resolve(__dirname,'../../app'),dest),html=fs.readFileSync(path.join(dest,'index.html'),'utf8');
  assert(files.includes('thermal-receipt.js'));assert(files.includes('print-core.js'));
  assert(files.includes('login.js'));assert(files.includes('flow-ui.js'));
  assert(files.some(f=>f.endsWith('.webp')));assert(files.some(f=>f.endsWith('.woff2')));
  assert(!files.includes('print-bridge.zip'));assert(!files.includes('pwa.js'));assert(!files.includes('push-ui.js'));
  assert(html.indexOf('native-shell.js')<html.indexOf('supabase-client.js'));
  assert(!html.includes('rel="manifest"'));
  assert(html.includes('phone-station.js'));
  assert(fs.existsSync(path.join(dest,'phone-station.js')));
  const config=require('./capacitor.config.json');assert(!config.server.url);assert(!config.server.allowNavigation);
 }finally{fs.rmSync(dest,{recursive:true,force:true});}
});
