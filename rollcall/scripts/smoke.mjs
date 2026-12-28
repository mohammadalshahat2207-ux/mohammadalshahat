import assert from 'node:assert/strict'
const origin=process.env.APP_ORIGIN
async function request(body,cookie='',expected=200){
 const res=await fetch(origin+'/api/center',{method:body?'POST':'GET',headers:{origin,'Content-Type':'application/json',cookie},body:body?JSON.stringify(body):undefined})
 const result=await res.json()
 assert.equal(res.status,expected,JSON.stringify(result.error))
 return {...result,cookie:res.headers.get('set-cookie')?.split(';')[0]}
}
const login=async id=>(await request({type:'login',id,password:process.env.PILOT_PASSWORD})).cookie
await request(null,'',401)
const p=await login('PAR-1001'),a=await login('AST-1001'),s=await login('STU-1001')
const parent=await request(null,p),student=await request(null,s)
assert.deepEqual(parent.state.students.map(x=>x.id),['STU-1001','STU-1023'])
assert.equal(student.state.students.length,1)
const {revision}=await request(null,a)
const c={type:'pay',value:400,sid:'STU-1003',gid:'A',revision}
await request(c,p,400)
await request(c,a)
await request(c,a,400)
const v=await request(null,a)
assert.equal(v.revision,revision+1)
assert.equal(v.state.payments[0].by,'AST-1001')
const w=await request({type:'walk',name:'Test Student',phone:'01000000001',parent:'01100000002',gid:'A',value:400,revision:v.revision},a)
assert.equal(w.issued.length,2)
const {id,password}=w.issued[0]
const t=await request({type:'login',id,password})
assert.equal((await request(null,t.cookie)).user.rotate,true)
await request(c,t.cookie,403)
await request({type:'password',password,next:'new-secure-test-password'},t.cookie)
await request(null,t.cookie,401)
console.log('Postgres API smoke tests passed')
