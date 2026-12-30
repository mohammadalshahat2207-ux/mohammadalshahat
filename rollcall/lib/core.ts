export type Role = 'admin'|'teacher'|'assistant'|'student'|'parent'
export type User = {id:string,name:string,role:Role,children?:string[],rotate?:boolean}
export type Group = {id:string,grade:string,name:string,time:string,mode:'Monthly'|'Per session',fee:number}
export type Student = {id:string,name:string,gid:string,token:string,phone:string,parent:string,quiz?:number}
export type Payment = {id:string,sid:string,at:number,by:string,value:number,discount:number,walk:boolean,voidOf?:string,reason?:string}
export type Visit = {sid:string,at:number,by:string,grace:boolean}
export type Task = {id:string,gid:string,name:string,deadline:number,grace:number}
export type Work = {sid:string,task:string,at:number,doc?:string}
export type Close = {by:string,day:string,expected:number,counted:number,at:number}
export type Lesson = {gid:string,day:string,body:string,by:string,at:number}
export type State = {lessons?:Lesson[],groups:Group[],students:Student[],payments:Payment[],visits:Visit[],tasks:Task[],work:Work[],closes:Close[]}
export type View = {state:State,user:User,revision:number,center:string,staff:User[]}
export type Command = {scores?:{id:string,value:number}[],body?:string,type:string,gid?:string,sid?:string,name?:string,parent?:string,phone?:string,value?:number,discount?:number,id?:string,reason?:string,task?:string,deadline?:number,grace?:number,token?:string,file?:string,role?:Role,day?:string}
export const money=(n:number)=>n.toLocaleString('en-US')+' EGP'
export const zone='Africa/Cairo'
export const day=(n=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(n)
export const clock=(n:number)=>new Date(n).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:zone})
export const uid=()=>crypto.randomUUID()
export const total=(p:Payment[])=>p.reduce((a,b)=>a+b.value,0)
export function check(value:unknown,msg:string):asserts value {if(!value)throw new Error(msg)}
export function phone(v:string){
 const p=String(v).replace(/[ ()-]/g,'').replace(/^(\+20|0020|20)/,'0')
 check(/^01[0125]\d{8}$/.test(p),'Use an Egyptian mobile number, e.g. 01012345678.')
 return '+2'+p
}
export function seed(now=Date.now(),demo=true):State{
 const groups:Group[]=[
 {id:'A',grade:'Grade 10',name:'Group A',time:'Sat · Mon · Wed  /  4:00 PM',mode:'Monthly',fee:400},
 {id:'B',grade:'Grade 10',name:'Group B',time:'Sun · Tue · Thu  /  6:00 PM',mode:'Per session',fee:75},
 {id:'C',grade:'Grade 11',name:'Group C',time:'Sat · Mon · Wed  /  7:00 PM',mode:'Monthly',fee:500}]
 const s:State={groups,students:[],payments:[],visits:[],tasks:[],work:[],closes:[]}
 if(!demo)return s
 const names='Youssef Adel|Farida Hassan|Omar Khaled|Malak Ahmed|Ali Mostafa|Nour Samir|Laila Tarek|Karim Nabil|Salma Hany|Adam Emad|Mariam Ziad|Seif Amr|Hana Wael|Anas Rami|Rana Essam|Ziad Magdy|Mazen Omar|Lina Tamer|Mohamed Fady|Nada Ashraf|Rami Kamal|Talia Amr|Amira Ahmed|Yaseen Karim|Ola Ali|Zeinab Medhat|Hady Fawzy|Dina Mahmoud|Amr Adel|Reem Sami'.split('|')
 groups.forEach(g=>['Linear equations','Quadratic graphs','Problem set 03','Revision sheet'].forEach((name,i)=>s.tasks.push({id:g.id+i,gid:g.id,name,deadline:now+(i-2.5)*86400000,grace:60})))
 names.forEach((name,i)=>{
  const g=groups[i<12?0:i<22?1:2],sid='STU-'+(1001+i),by='AST-1001',at=now-(i+1)*67000
  s.students.push({name,id:sid,gid:g.id,phone:'',parent:'',token:uid(),quiz:72+i%27})
  if(![2,5,9,11].includes(i%12))s.payments.push({sid,by,id:uid(),value:g.fee,at:i<8?at:now-86400000,walk:i===3,discount:0})
  if(i%12<8&&i%12!==2)s.visits.push({sid,by,at,grace:i%12===5})
  s.tasks.filter(t=>t.gid===g.id).forEach((t,k)=>{if(i%9!==2&&(i+k)%5!==0&&k<3)s.work.push({sid,task:t.id,at:t.deadline+((i+k)%4===0?600000:-3600000)})})
 })
 return s
}
export function paid(s:State,p:Student,now=Date.now()){
 const monthly=s.groups.find(g=>g.id===p.gid)!.mode==='Monthly'
 return s.payments.some(x=>x.sid===p.id&&!x.voidOf&&!s.payments.some(y=>y.voidOf===x.id)&&day(x.at).slice(0,monthly?7:10)===day(now).slice(0,monthly?7:10))
}
export const arrived=(s:State,id:string,now=Date.now())=>s.visits.find(v=>v.sid===id&&day(v.at)===day(now))
export function status(s:State,t:Task,sid:string,now=Date.now()){
 const w=s.work.find(w=>w.sid===sid&&w.task===t.id)
 return w?w.at<=t.deadline?'On time':'Late':now>t.deadline+t.grace*60000?'Missing':'Open'
}
export function drawer(s:State,id:string,now=Date.now()){
 const rows=s.payments.filter(p=>p.by===id&&day(p.at)===day(now))
 const walk=total(rows.filter(p=>p.walk)),expected=total(rows)
 return {rows,walk,expected,returning:expected-walk,closed:s.closes.find(c=>c.by===id&&c.day===day(now))}
}
export function scoped(s:State,u:User):State{
 if(['assistant','teacher','admin'].includes(u.role))return s
 const mine=(id:string)=>u.role==='student'?u.id===id:!!u.children?.includes(id)
 const students=s.students.filter(x=>mine(x.id)).map(x=>({...x,token:u.role==='student'?x.token:'',phone:'',parent:''}))
 const group=(g:string)=>students.some(x=>x.gid===g)
 return {lessons:s.lessons?.filter(x=>group(x.gid))||[],students,groups:s.groups.filter(x=>group(x.id)),payments:s.payments.filter(x=>mine(x.sid)),visits:s.visits.filter(x=>mine(x.sid)),tasks:s.tasks.filter(x=>group(x.gid)),work:s.work.filter(x=>mine(x.sid)),closes:[]}
}
export function apply(s:State,u:User,c:Command,now=Date.now()){
 const by=u.id,at=now,g=s.groups.find(g=>g.id===c.gid)
 check(g,'Select a valid group.')
 const staff=['teacher','assistant','admin'].includes(u.role)
 const amount=(v:unknown)=>{check(typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<10000000,'Enter a valid whole EGP amount.');return v}
 const label=(v:unknown)=>{check(typeof v==='string'&&v.trim().length>=2&&v.length<=80,'Use 2–80 characters.');return v.trim()}
 if(c.type==='submit'){
  const t=s.tasks.find(x=>x.id===c.task&&x.gid===g.id)
  check(u.role==='student'&&s.students.some(p=>p.id===by&&p.gid===g.id)&&t,'Access denied.')
  check(status(s,t,by,now)==='Open','Submission closed or already received.')
  check(c.file,'Select a file.')
  s.work.push({task:t.id,sid:by,at,doc:uid()});return
 }
 check(staff,'Staff access required.')
 if(c.type==='lesson'){
  check(u.role==='teacher'||u.role==='admin','Only a teacher or admin can publish a lesson.')
  check(c.day===day(at),'The date changed. Reopen your class.')
  check(typeof c.body==='string'&&c.body.trim().length>=2&&c.body.length<=600,'Write a lesson note of 2–600 characters.')
  const current={gid:g.id,day:c.day,body:c.body.trim(),by,at}
  s.lessons=[current,...(s.lessons||[]).filter(x=>x.gid!==g.id||x.day!==c.day)]
  return
 }
 if(c.type==='scores'){
  check(['teacher','admin'].includes(u.role),'Teacher access required.')
  check(Array.isArray(c.scores)&&c.scores.length>0&&c.scores.length<=s.students.length,'Enter at least one score.')
  const seen=new Set<string>()
  const rows=c.scores.map(row=>{
   const student=s.students.find(p=>p.gid===g.id&&p.id===row?.id)
   check(student&&!seen.has(student.id),'Check the class roster.')
   check(typeof row.value==='number'&&Number.isInteger(row.value)&&row.value>=0&&row.value<=100,'Use whole scores from 0 to 100.')
   seen.add(student.id)
   return {student,value:row.value}
  })
  for(const row of rows)row.student.quiz=row.value
  return
 }
 if(c.type==='assign'){
  const deadline=c.deadline,grace=amount(c.grace)
  check(typeof deadline==='number'&&Number.isSafeInteger(deadline)&&deadline>at&&deadline<at+366*86400000&&grace<=1440,'Choose a future deadline within a year and up to 24 hours of grace.')
  s.tasks.push({id:uid(),gid:g.id,name:label(c.name),deadline,grace});return
 }
 const d=drawer(s,by,now)
 if(c.type==='close'){
  check(!d.closed&&c.day===day(now),'Shift already closed or date changed.')
  s.closes.push({by,day:day(at),expected:d.expected,counted:amount(c.value),at});return
 }
 if(c.type==='void'){
  const x=d.rows.find(x=>x.id===c.id)
  check(!d.closed&&x&&!x.voidOf&&!d.rows.some(y=>y.voidOf===x.id),'Receipt unavailable for reversal.')
  s.payments.unshift({...x,at,id:uid(),value:-x.value,discount:-x.discount,voidOf:x.id,reason:label(c.reason)});return
 }
 const walk=c.type==='walk'
 let p=s.students.find(p=>p.id===c.sid)
 if(walk){
  const mobile=phone(c.phone||''),parent=phone(c.parent||'')
  check(!s.students.some(x=>x.phone===mobile)&&mobile!==parent,'Use a unique student phone and a separate parent number.')
  p={id:'STU-'+uid().slice(0,8).toUpperCase(),gid:g.id,name:label(c.name),token:uid(),phone:mobile,parent}
 }
 check(p&&p.gid===g.id,'Wrong group or unknown student.')
 const sid=p.id,settled=paid(s,p,at)
 if(walk||c.type==='pay'){
  check(!d.closed&&!settled,'Shift closed or fee already paid.')
  const discount=amount(c.discount??0),value=amount(c.value)
  check(value>0&&value+discount===g.fee,'Cash plus discount must equal the fee.')
  if(walk)s.students.push(p)
  s.payments.unshift({id:uid(),by,at,sid,value,discount,walk})
 }else if(c.type==='quiz'){
  const n=amount(c.value);check(n<=100,'Scores range from 0 to 100.');p.quiz=n;return
 }else{
  check(c.type==='check'||c.type==='allow','Unknown action.')
  check(!arrived(s,sid,at),'Already present today.')
  if(c.type==='allow'){
   check(!settled&&!s.visits.some(v=>v.sid===sid&&v.grace&&!s.payments.some(y=>y.sid===sid&&!y.voidOf&&y.at>=v.at&&!s.payments.some(z=>z.voidOf===y.id))),'Grace already used. Collect payment.')
  }else check(settled,'Payment due.')
 }
 if(!arrived(s,sid,at))s.visits.unshift({sid,at,by,grace:c.type==='allow'})
}
