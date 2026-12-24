'use strict';
const fs=require('node:fs'),path=require('node:path');
// Ship only files referenced by the entry point, not printer tools or design demos.
function prepare(source,dest){
 const seen=new Set();
 function copy(relative){
  relative=relative.split(/[?#]/)[0];
  const full=path.resolve(source,relative);
  if(!full.startsWith(path.resolve(source)+path.sep))throw Error('Asset outside app: '+relative);
  if(seen.has(relative))return;
  const data=fs.readFileSync(full);seen.add(relative);
  const output=path.join(dest,relative);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,data);
  if(relative.endsWith('.css'))for(const match of data.toString().matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)){
   if(/^(?:data:|https?:)/.test(match[1]))continue;
   copy(path.posix.join(path.posix.dirname(relative),match[1]));
  }
 }
 let html=fs.readFileSync(path.join(source,'index.html'),'utf8');
 html=html.replace(/<script src="(?:pwa|push-ui)\.js[^\"]*"><\/script>/g,'');
 html=html.replace(/<link rel="manifest"[^>]*>/g,'');
 for(const match of html.matchAll(/(?:src|href)="([^\"]+)"/g)){
  if(!/^(?:https?:|#|data:)/.test(match[1]))copy(match[1]);
 }
 html=html.replace('</head>','<link rel="stylesheet" href="native-shell.css"></head>');
 html=html.replace('<script src="supabase-client.js','<script src="native-shell.js"></script><script src="phone-station.js"></script><script src="supabase-client.js');
 fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(path.join(dest,'index.html'),html);
 for(const file of ['native-shell.js','native-shell.css','phone-station.js'])fs.copyFileSync(path.join(__dirname,file),path.join(dest,file));
 return [...seen];
}
if(require.main===module){const files=prepare(path.resolve(__dirname,'../../app'),path.join(__dirname,'www'));console.log('Prepared bundled app:',files.length,'assets');}
module.exports={prepare};
