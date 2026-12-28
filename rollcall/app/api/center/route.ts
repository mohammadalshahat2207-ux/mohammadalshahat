import {NextRequest,NextResponse} from 'next/server'
import {createHash,randomBytes} from 'node:crypto'
import {hash,compare} from 'bcryptjs'
import {apply,scoped,check,uid,type User,type State,type Role,type Command} from '../../../lib/core'
import {db} from '../../../lib/db'
import type {Prisma} from '@prisma/client'
const digest=(s:string)=>createHash('sha256').update(s).digest('hex')
const cookie='rc_session'
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(message:string,status=400)=>json({error:message},status)
const token=(req:NextRequest)=>digest(req.cookies.get(cookie)?.value||'')
async function identify(req:NextRequest){
 const session=await db.session.findUnique({where:{digest:token(req)},include:{user:{include:{children:true}}}})
 if(!session||session.expires<=new Date())return
 const {id,role,name,rotate,children,centerId}=session.user
 const user:User={id,role:role as Role,name,rotate,children:children.map(x=>x.studentId)}
 return {user,centerId,hash:session.user.hash}
}
async function limit(key:string,max:number){
 const now=Date.now(),expires=new Date(now+900000),bucket=digest(key+':'+Math.floor(now/900000))
 await db.attempt.deleteMany({where:{expires:{lt:new Date()}}})
 const a=await db.attempt.upsert({where:{key:bucket},create:{key:bucket,expires},update:{count:{increment:1}}})
 return a.count>max
}
function bodyFile(x:string){
 const m=/^data:(application\/pdf|image\/jpeg|image\/png);base64,([a-zA-Z0-9+/=]+)$/.exec(x)
 check(m,'Use PDF, JPEG or PNG.')
 const bytes=Buffer.from(m[2],'base64'),mime=m[1]
 const sig=mime==='application/pdf'?'255044462d':mime==='image/png'?'89504e470d0a1a0a':'ffd8ff'
 check(bytes.length>10&&bytes.length<=2*1024*1024&&bytes.toString('hex',0,sig.length/2)===sig,'Invalid file or over 2 MB.')
 return {bytes,mime}
}
export async function GET(req:NextRequest){
 const auth=await identify(req)
 if(!auth)return fail('Sign in to continue.',401)
 const {user,centerId}=auth
 if(user.rotate)return json({user})
 const center=await db.center.findUniqueOrThrow({where:{id:centerId}})
 const state=scoped(center.state as unknown as State,user)
 const doc=req.nextUrl.searchParams.get('doc')
 if(doc){
  if(!state.work.some(w=>w.doc===doc))return fail('No access.',403)
  const file=await db.document.findFirst({where:{id:doc,centerId}})
  if(!file)return fail('No file.',404)
  return new NextResponse(new Uint8Array(file.bytes),{headers:{'Content-Type':file.mime,'Content-Disposition':'attachment; filename="homework.'+(file.mime==='application/pdf'?'pdf':file.mime==='image/png'?'png':'jpg')+'"','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}})
 }
 const staff=user.role==='admin'?await db.account.findMany({where:{centerId,role:{in:['admin','teacher','assistant']}},select:{name:true,id:true,role:true}}):[]
 return json({user,center:center.name,revision:center.revision,state,staff})
}
async function provision(tx:Prisma.TransactionClient,centerId:string,role:Role,name:string,id:string,phone?:string){
 const password=randomBytes(15).toString('base64url')
 await tx.account.create({data:{centerId,role,name,id,hash:await hash(password,12),phone}})
 return {id,password,role}
}
export async function POST(req:NextRequest){
 const origin=process.env.APP_ORIGIN
 if(!origin||origin!==req.headers.get('origin')||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Origin rejected.',403)
 if(Number(req.headers.get('content-length'))>3000000)return fail('Upload too large.',413)
 const raw=await req.text()
 if(raw.length>3000000)return fail('Upload too large.',413)
 let c:Command&{password?:string,next?:string,revision?:number}
 try{c=JSON.parse(raw)}catch{return fail('Invalid request.')}
 if(!c||typeof c.type!=='string')return fail('Invalid request.')
 const password=typeof c.password==='string'?c.password:''
 if(c.type==='login'){
  const id=String(c.id||'').toUpperCase().trim().slice(0,60)
  const ip=process.env.TRUST_IP_HEADER?req.headers.get(process.env.TRUST_IP_HEADER):'shared'
  if(await limit('ip:'+ip,50)||await limit('id:'+id,10))return fail('Too many attempts. Retry in 15 minutes.',429)
  const account=await db.account.findUnique({where:{id}})
  if(!account||(c.role!==undefined&&c.role!==account.role)||Buffer.byteLength(password)>72||!await compare(password,account.hash))return fail('Check your ID and password.',401)
  const key=randomBytes(32).toString('hex'),maxAge=28800
  await db.session.deleteMany({where:{OR:[{expires:{lt:new Date()}},{digest:token(req)}]}})
  await db.session.create({data:{userId:id,digest:digest(key),expires:new Date(Date.now()+maxAge*1000)}})
  const r=json({ok:true})
  r.cookies.set(cookie,key,{httpOnly:true,sameSite:'lax',secure:origin.startsWith('https://'),path:'/',maxAge})
  return r
 }
 const auth=await identify(req)
 if(!auth)return fail('Session expired. Sign in again.',401)
 const {user,centerId}=auth
 if(c.type==='logout'){
  await db.session.deleteMany({where:{digest:token(req)}})
  const r=json({ok:true});r.cookies.delete(cookie);return r
 }
 if(c.type==='password'){
  if(await limit('change:'+user.id,10))return fail('Retry in 15 minutes.',429)
  if(!await compare(password,auth.hash)||typeof c.next!=='string'||c.next.length<12||Buffer.byteLength(c.next)>72||c.next===password)return fail('Check the current password. Use a new password of 12–72 bytes.')
  await db.$transaction([db.account.update({where:{id:user.id,hash:auth.hash},data:{hash:await hash(c.next,12),rotate:false}}),db.session.deleteMany({where:{userId:user.id}})])
  return json({ok:true})
 }
 if(user.rotate)return fail('Change password first.',403)
 if(c.type==='classroom'&&['admin','assistant','teacher'].includes(user.role)&&typeof c.gid==='string'){
  const key=uid()
  await db.classroom.deleteMany({where:{expires:{lt:new Date()}}})
  await db.classroom.create({data:{key,gid:c.gid,centerId,expires:new Date(Date.now()+15000)}})
  return json({key})
 }
 try{
  const result=await db.$transaction(async tx=>{
   const center=await tx.center.findUniqueOrThrow({where:{id:centerId}})
   const s=center.state as unknown as State
   const issued=[]
   if(center.revision!==c.revision)throw Error('Refresh and retry. Another change was saved.')
   if(c.type==='join'){
    const pass=await tx.classroom.findFirst({where:{key:String(c.token),centerId,expires:{gt:new Date()}}})
    check(pass&&user.role==='student','Expired classroom code. Scan again.')
    apply(s,{...user,role:'assistant'},{gid:pass.gid,type:'check',sid:user.id})
   }else if(c.type==='staff'){
    check(user.role==='admin'&&(c.role==='assistant'||c.role==='teacher')&&typeof c.name==='string'&&c.name.trim().length>=2&&c.name.length<=70,'Administrator and staff details required.')
    issued.push(await provision(tx,centerId,c.role,c.name.trim(),(c.role==='teacher'?'TCH-':'AST-')+uid().slice(0,8).toUpperCase()))
   }else{
    apply(s,user,c)
    if(c.type==='walk'){
     const p=s.students.at(-1)!
     issued.push(await provision(tx,centerId,'student',p.name,p.id))
     let parentId=(await tx.account.findFirst({where:{centerId,phone:p.parent,role:'parent'}}))?.id
     if(!parentId){
      parentId='PAR-'+uid().slice(0,8).toUpperCase()
      issued.push(await provision(tx,centerId,'parent','Parent',parentId,p.parent))
     }
     await tx.familyLink.create({data:{parentId,studentId:p.id}})
    }
    if(c.type==='submit'){
     const file=bodyFile(c.file!)
     await tx.document.create({data:{id:s.work.at(-1)!.doc!,centerId,student:user.id,...file}})
    }
   }
   const write=await tx.center.updateMany({where:{id:centerId,revision:center.revision},data:{revision:{increment:1},state:s}})
   check(write.count===1,'Refresh and retry. Another change was saved.')
   const event=['walk','pay','void'].includes(c.type)?s.payments[0]:c.type==='close'?s.closes.at(-1)!:{type:c.type}
   await tx.entry.create({data:{id:uid(),centerId,actor:user.id,event}})
   return {issued}
  },{timeout:15000})
  return json(result)
 }catch(e){
  const msg=e instanceof Error&&e.constructor===Error?e.message:'Unable to save. Refresh and retry.'
  return fail(msg.slice(0,140))
 }
}
