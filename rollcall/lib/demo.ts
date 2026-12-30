import {seed,scoped,uid,check,day,type State,type User,type View,type Role} from './core.ts'

export type Demo = State & { staff:User[], parents:User[], rev:number, stamp:string }
export const storageKey='rollcall-demo-v2'
const owner:User={role:'admin',id:'ADM-1001',name:'Center owner'}
const staff:User[]=[{role:'assistant',name:'Sara Ali',id:'AST-1001'},{role:'teacher',name:'Mr. Mohamad Ahmad',id:'TCH-1001'},owner]

export function fresh(now=Date.now()):Demo{
 const data=seed(now)
 const parents:User[]=[]
 for(const p of data.students){
  if(p.id==='STU-1023')continue
  parents.push({id:p.id.replace('STU-','PAR-'),name:'Parent of '+p.name.split(' ')[0],role:'parent',children:p.id==='STU-1001'?[p.id,'STU-1023']:[p.id]})
 }
 return {...data,parents,staff:[...staff],rev:0,stamp:day(now)}
}
export function demoView(data:Demo,role:Role,input:string):View{
 const id=input.trim().toUpperCase()
 const p=data.students.find(p=>p.id===id)
 const u:User|undefined=p?{id:p.id,name:p.name,role:'student'}:[...data.parents,...data.staff].find(x=>x.id===id)
 check(u,'Code not found. Use the example for this role or check your code.')
 check(u.role===role,'That code belongs to a different role. Choose '+u.role+' or use the example below.')
 return {user:u,state:scoped(data,u),staff:u.role==='admin'?data.staff:[],revision:data.rev,center:'Demo'}
}
export function linkWalkIn(data:Demo){
 const p=data.students.at(-1)!
 const sibling=data.students.find(x=>x.id!==p.id&&x.parent===p.parent)
 let parent=sibling&&data.parents.find(x=>x.children?.includes(sibling.id))
 if(!parent){
  parent={id:'PAR-'+uid().slice(0,8).toUpperCase(),name:'Parent of '+p.name.split(' ')[0],role:'parent',children:[]}
  data.parents.push(parent)
 }
 parent.children!.push(p.id)
 return [{id:p.id,role:'student',password:''},{id:parent.id,role:'parent',password:''}]
}
export function addStaff(data:Demo,name:string,role:Role){
 check(role==='teacher'||role==='assistant','Choose a staff role.')
 check(name.trim().length>=2&&name.length<=70,'Use a name with 2–70 characters.')
 const id=(role==='teacher'?'TCH-':'AST-')+uid().slice(0,8).toUpperCase()
 data.staff.push({id,name:name.trim(),role})
 return [{id,role,password:''}]
}
export function readDemo(){
 const raw=localStorage.getItem(storageKey)
 if(raw){
  const d=JSON.parse(raw) as Demo
  const teacher=d.staff.find(x=>x.id==='TCH-1001')
  if(teacher)teacher.name='Mr. Mohamad Ahmad'
  return d
 }
 const d=fresh()
 // Preserve records from the first pilot, including students added at the door.
 const old=localStorage.getItem('rollcall-demo-1')
 if(old){
  const previous=JSON.parse(old) as State
  if(previous.groups?.length&&previous.students?.length>=30){
   Object.assign(d,previous)
   const extra=d.students.splice(30)
   for(const p of extra){d.students.push(p);linkWalkIn(d)}
  }
 }
 return d
}
export function persist(data:Demo){
 localStorage.setItem(storageKey,JSON.stringify(data))
}
async function docs<T>(operation:(store:IDBObjectStore)=>IDBRequest<T>){
 return new Promise<T>((resolve,reject)=>{
  const request=indexedDB.open('rollcall-files-v1',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('homework')
  request.onerror=()=>reject(Error('Enable local browser storage for homework files.'))
  request.onsuccess=()=>{
   const db=request.result
   const tx=db.transaction('homework','readwrite')
   const action=operation(tx.objectStore('homework'))
   tx.oncomplete=()=>{db.close();resolve(action.result)}
   tx.onabort=()=>{db.close();reject(Error('Cannot save this file. Check device storage.'))}
  }
 })
}
export const saveDoc=(id:string,file:string)=>docs(s=>s.put(file,id))
export const clearDocs=()=>docs(s=>s.clear())
export async function downloadDoc(id:string){
 const file=await docs(s=>s.get(id))
 check(typeof file==='string'&&/^data:(application\/pdf|image\/(png|jpeg));base64,/.test(file),'This file is unavailable in this browser.')
 const a=document.createElement('a')
 a.download='Homework-'+id.slice(0,8)+(file.startsWith('data:application')?'.pdf':file.startsWith('data:image/png')?'.png':'.jpg')
 a.href=file;a.click()
}
