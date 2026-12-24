const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const source=fs.readFileSync(__dirname+'/operations.js','utf8').split('\n').find(s=>s.startsWith(' async function acceptIncoming('));
const stored=new Map(),calls=[];let fail=true,table='01';const ctx={incoming:[{id:'guest',channel:'table',checks:[{items:[{note:'guest note'}]}]}],cafe:{id:'cafe'},busy:false,readIncomingDraft:()=>({table,comment:'overall',wishes:['drinksfirst'],checks:[{items:[{note:'staff note'}]}],additions:[{items:[{id:'new',quantity:2,note:'extra'}]}]}),sessionStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},crypto:{randomUUID:()=> 'request1'},controls(){},refresh:async()=>{},status(){},core:{definitive:()=>false,error:e=>e.message},document:{querySelector:()=>({focus(){}})},dialog(){throw Error('Accept must not open a dialog')},incomingDraftKey:id=>'draft:'+id,rpc:async(name,args)=>{assert.equal(name,'rp_accept_and_print');assert.equal(args.a,'prepare_incoming');
assert.equal(args.direct,false);calls.push(args);if(fail)throw Error('network lost');return {ok:true,print_jobs:[]}}};ctx.language='ru';
ctx.window={saveNotice:{show(){}}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/print-core.js','utf8'),ctx);
const ops=fs.readFileSync(__dirname+'/operations.js','utf8');
const kitchen=ops.slice(ops.indexOf('async function acceptAndPrint('),ops.indexOf('async function acceptIncoming('));
vm.runInContext(kitchen+source+';this.accept=acceptIncoming;',ctx);
(async()=>{assert.equal(await ctx.accept('guest'),false);fail=false;assert.equal(await ctx.accept('guest'),true);assert.equal(JSON.stringify(calls[1]),JSON.stringify(calls[0]));assert.equal(calls[1].b.table,'01');assert.equal(calls[1].b.checks[0].items[0].note,'staff note');assert.equal(calls[1].b.additions[0].items[0].quantity,2);table='';const count=calls.length;await ctx.accept('guest');assert.equal(calls.length,count);console.log('PASS incoming accept: no dialog, manual table retained, prepared notes/additions, stable retry, missing table blocked');})().catch(e=>{console.error(e);process.exitCode=1});

