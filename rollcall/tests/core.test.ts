import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,apply,scoped,drawer,paid,status,phone,day,type User} from '../lib/core.ts'
const a:User={id:'AST-1001',role:'assistant',name:'Sara'},now=Date.UTC(2026,10,1,14),fresh=()=>seed(now)
const sid='STU-1003',gid='A',pay={sid,gid,type:'pay',value:350,discount:50}
test('2 grades, 3 groups and 30 students',()=>{const s=fresh();assert.equal(new Set(s.groups.map(x=>x.grade)).size,2);assert.equal(s.groups.length,3);assert.equal(s.students.length,30)})
test('wrong group, unpaid, duplicate, grace reuse',()=>{
 const s=fresh();assert.throws(()=>apply(s,a,{...pay,gid:'B'},now));assert.throws(()=>apply(s,a,{sid,gid,type:'check'},now))
 apply(s,a,{sid,gid,type:'allow'},now)
 for(const n of [now,now+86400000])assert.throws(()=>apply(s,a,{sid,gid,type:'allow'},n))
})
test('discount, receipt, reversal and duplicate reversal',()=>{
 const s=fresh(),d=drawer(s,a.id,now);assert.throws(()=>apply(s,a,{...pay,value:-1},now));apply(s,a,pay,now)
 assert.equal(drawer(s,a.id,now).expected,d.expected+350);assert.throws(()=>apply(s,a,pay,now))
 const v={type:'void',gid,id:s.payments[0].id,reason:'Correction'}
 assert.throws(()=>apply(s,a,{...v,reason:''},now));apply(s,a,v,now);assert.throws(()=>apply(s,a,v,now));assert.equal(paid(s,s.students[2],now),false);assert.equal(drawer(s,a.id,now).expected,d.expected)
})
test('walk-in, reconciliation, per-staff close lock',()=>{
 const s=fresh(),before=drawer(s,a.id,now)
 apply(s,a,{gid,type:'walk',name:'Test student',phone:'01012345678',parent:'01112345678',value:400},now)
 const d=drawer(s,a.id,now);assert.equal(d.walk,before.walk+400);assert.equal(d.walk+d.returning,d.expected)
 apply(s,a,{gid,type:'close',day:day(now),value:d.expected},now)
 assert.throws(()=>apply(s,a,pay,now));apply(s,{...a,id:'AST-2'},pay,now)
 assert.equal(phone('01012345678'),phone('+20 1012345678'))
})
test('parent read only and family scope',()=>{
 const s=fresh(),u:User={...a,role:'parent',children:[sid]},p=scoped(s,u)
 assert.equal(p.students.length,1);assert.equal(p.students[0].token,'');assert.throws(()=>apply(s,u,pay,now))
})
test('homework grace and lock',()=>{
 const s=fresh(),t=s.tasks[3],u:User={...a,role:'student',id:sid},c={gid,type:'submit',task:t.id,file:'test'}
 assert.throws(()=>apply(s,u,c,t.deadline+3600001));apply(s,u,c,t.deadline+1200);assert.equal(status(s,t,sid),'Late')
})
