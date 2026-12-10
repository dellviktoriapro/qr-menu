const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/operations.js','utf8');
const start=source.indexOf(' async function loadBillHistoryRange('),end=source.indexOf('\n function historySnapshot(',start);
assert.ok(start>0&&end>start);let calls=[],message='',draws=0;
const index={cafe_id:'c',days:[{day:'2026-01-01'},{day:'2026-01-05'},{day:'2026-02-01'}]};
const ctx={cafe:{id:'c'},generation:1,billHistory:null,status:m=>message=m,render:()=>draws++,Promise,Map,rpc:async(name,args)=>{calls.push(args.selected_day);return {...index,bills:[{id:args.selected_day}],orders:[{id:'order-'+args.selected_day}],tables:[],checks:[]}}};
vm.createContext(ctx);vm.runInContext(source.slice(start,end)+';this.load=loadBillHistoryRange;',ctx);
(async()=>{await ctx.load('2026-01-01','2026-01-31');assert.deepEqual(calls,['2026-01-01','2026-01-01','2026-01-05']);assert.equal(ctx.billHistory.bills.length,2);assert.equal(draws,1);await ctx.load('2026-02-01','2026-01-01');assert.match(message,/период/);assert.equal(calls.length,3);console.log('PASS history range: only dates in range, combined receipts, invalid dates rejected')})().catch(e=>{console.error(e);process.exitCode=1});
