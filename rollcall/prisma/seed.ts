import 'dotenv/config'
import {PrismaClient} from '@prisma/client'
import {hash} from 'bcryptjs'
import {seed} from '../lib/core'
const db=new PrismaClient()
const demo=process.env.SEED_DEMO==='true'
const pw=process.env.PILOT_PASSWORD
if(!pw||pw.length<14||Buffer.byteLength(pw)>72)throw Error('Set a unique PILOT_PASSWORD (14–72 bytes) for initial setup.')
const data=seed(Date.now(),demo)
const accounts=[['ADM-1001','Center owner','admin']]
if(demo)accounts.push(['AST-1001','Sara Ali','assistant'],['TCH-1001','Ahmed Ali','teacher'],['PAR-1001','Demo parent','parent'],...data.students.map(p=>[p.id,p.name,'student']))
const hashValue=await hash(pw,12)
try{
 await db.$transaction(async tx=>{
  await tx.center.create({data:{id:'pilot',name:process.env.CENTER_NAME||'Nile Learning Center',state:data}})
  await tx.account.createMany({data:accounts.map(([id,name,role])=>({id,name,role,centerId:'pilot',rotate:!demo,hash:hashValue}))})
  if(demo)await tx.familyLink.createMany({data:['STU-1001','STU-1023'].map(studentId=>({studentId,parentId:'PAR-1001'}))})
 })
 console.log('Created pilot center. Sign in with ADM-1001.')
}finally{await db.$disconnect()}
