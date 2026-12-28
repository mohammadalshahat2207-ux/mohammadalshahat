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
