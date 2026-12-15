const assert=require('node:assert/strict');
const calendar=require('./date-range.js');
assert.deepEqual(calendar.choose('','','2026-12-31',false),{start:'2026-12-31',end:'2026-12-31',waiting:true});
assert.deepEqual(calendar.choose('2026-12-31','2026-12-31','2026-12-15',true),{start:'2026-12-15',end:'2026-12-31',waiting:false});
assert.deepEqual(calendar.choose('2026-12-15','2026-12-31','2027-01-02',false),{start:'2027-01-02',end:'2027-01-02',waiting:true});
assert.equal(calendar.addDays('2027-01-01',-1),'2026-12-31');assert.equal(calendar.shiftMonth('2026-12-31',1),'2027-01-01');assert.equal(calendar.addDays('2024-03-01',-1),'2024-02-29');
assert.match(calendar.markup('','','ru'),/Все даты/);assert.match(calendar.markup('2026-12-15','2026-12-15','ru'),/15 дек/);
console.log('PASS date ranges: single day, reverse selection, restart, month/year and leap-day boundaries');
