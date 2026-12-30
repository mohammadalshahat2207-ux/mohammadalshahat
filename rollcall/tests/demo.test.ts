import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,demoView,addStaff,linkWalkIn} from '../lib/demo.ts'
import {apply} from '../lib/core.ts'
test('codes are scoped to their matching role',()=>{
 const d=fresh()
 assert.throws(()=>demoView(d,'teacher','AST-1001'))
 assert.throws(()=>demoView(d,'student','STU-9999'))
 assert.equal(demoView(d,'student',' stu-1023 ').state.students.length,1)
 assert.equal(demoView(d,'parent','PAR-1001').state.students.length,2)
 for(const p of d.students)assert.equal(demoView(d,'student',p.id).user.id,p.id)
})
test('new staff, walk-in and sibling codes survive a reload',()=>{
 const d=fresh(),[staff]=addStaff(d,'Demo Assistant','assistant')
 const a=demoView(d,'assistant',staff.id)
 for(const n of [1,2]){
  apply(d,a.user,{type:'walk',name:'Test '+n,gid:'A',phone:'0100000000'+n,parent:'01100000000',value:400})
  const [p,parent]=linkWalkIn(d)
  const saved=JSON.parse(JSON.stringify(d))
  assert.equal(demoView(saved,'student',p.id).state.payments.length,1)
  assert.equal(demoView(saved,'parent',parent.id).state.students.length,n)
 }
})

test('a class recap reaches just its own students and families',()=>{
 const d=fresh(),t=demoView(d,'teacher','TCH-1001').user
 assert.equal(t.name,'Mr. Mohamad Ahmad')
 const c={type:'lesson',gid:'A',body:'Practice factoring',day:d.stamp}
 assert.throws(()=>apply(d,d.staff[0],c))
 apply(d,t,c)
 apply(d,t,{...c,body:'Practice factoring, page 7'})
 assert.equal(demoView(d,'student','STU-1001').state.lessons?.length,1)
 assert.equal(demoView(d,'parent','PAR-1001').state.lessons?.[0].body,'Practice factoring, page 7')
 assert.equal(demoView(d,'student','STU-1015').state.lessons?.length,0)
})
test('bulk scores reject invalid or cross-group rows without partial writes',()=>{
 const d=fresh(),t=demoView(d,'teacher','TCH-1001').user
 const c={type:'scores',gid:'A',scores:[{id:'STU-1001',value:0},{id:'STU-1002',value:98}]}
 const before=d.students[0].quiz
 for(const bad of [{id:'STU-1016',value:72},{id:'STU-1003',value:101},{id:'STU-1001',value:2}]){
  assert.throws(()=>apply(d,t,{...c,scores:[c.scores[0],bad]}))
  assert.equal(d.students[0].quiz,before)
 }
 apply(d,t,c)
 assert.equal(demoView(d,'student','STU-1001').state.students[0].quiz,0)
 assert.equal(d.students[1].quiz,98)
})
