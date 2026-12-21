const assert = require('node:assert/strict');
const vm = require('node:vm');
const code = require('node:fs').readFileSync(__dirname+'/order-recovery.js','utf8');
function storage() {
 const data = new Map();
 return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}
let now = 0;
const ctx = {sessionStorage:storage(),localStorage:storage(),Date:{now:()=>now}};
const recovery = vm.runInNewContext(code+";orderRecovery('key','demo','online',true)",ctx);
const order = {slug:'demo',channel:'online',r:'original',phone:'+84900000000',items:[{id:'i',quantity:1,price:100}]};
ctx.localStorage.setItem('key',JSON.stringify(order));
assert.equal(recovery.read().r,'original');
assert.equal(ctx.localStorage.getItem('key'),undefined);
now+=30*60000;
assert.equal(recovery.read(),null);
assert.equal(ctx.sessionStorage.getItem('key'),undefined);
recovery.persist({...order,slug:'other'});
assert.equal(recovery.read(),null);
ctx.sessionStorage=null;
assert.doesNotThrow(()=>recovery.persist(order));
assert.equal(recovery.read(),null);
console.log('PASS recovery across reload, expiry, isolated cafe and blocked storage');
