import React,{useState} from 'react'
import {ArrowRight,LogOut,Eye,EyeOff} from 'lucide-react'
import {Books} from './books'
import type {Role,Group} from '../lib/core'
import {money} from '../lib/core'

export const brand=<div className="brand">
 <svg viewBox="0 0 42 40" aria-hidden="true" fill="currentColor">
  <path d="M1 7L18 13V38L1 31ZM23 13L40 7V31L23 38Z"/>
  <path d="M8 17l6 7L32 2" fill="none" stroke="#fcf9ef" strokeWidth="7"/>
  <path d="M8 17l6 7L32 2" fill="none" stroke="#bf4426" strokeWidth="4"/>
 </svg>Rollcall</div>
export function Credit(){
 return <footer className="credit"><span>© {new Date().getFullYear()} Rollcall. All rights reserved.</span><span>Created by <strong>ENG ALSHAHAT</strong></span></footer>
}
export const roles=[
 {key:'student',name:'Student',code:'STU-1001'},
 {key:'parent',name:'Parent',code:'PAR-1001'},
 {key:'assistant',name:'Assistant',code:'AST-1001'},
 {key:'teacher',name:'Teacher',code:'TCH-1001'},
 {key:'admin',name:'Admin',code:'ADM-1001'},
 {key:'user',name:'User',code:'USR-1001'}
] as const
export type Portal=Role|'user'
type EntryProps={demo:boolean,busy:boolean,error:string,notice:string,rotate:boolean,passwordForm:React.ReactNode,clear:()=>void,login:(role:Portal,id:string,password:string)=>void}

const actions={student:'Pass & homework',parent:'Progress & fees',assistant:'Attendance & cash',admin:'Staff accounts',user:'Class schedule',teacher:'Class register'}
function Welcome({children}:{children?:React.ReactNode}){
 return <section className="welcome">
  <div className="intro">
   <h1>Demo</h1>
   <p>Mr. Mohamad Ahmad</p>
   <span>Mathematics</span>
  </div>
  <Books/>
  {children}
 </section>
}

export function Entry({demo,busy,error,notice,rotate,passwordForm,clear,login}:EntryProps){
 const [code,setCode]=useState(''),[show,reveal]=useState(false)
 const normalized=code.toUpperCase().trim()
 const role=roles.find(r=>normalized.startsWith(r.code.slice(0,4)))
 const teacher=roles.find(r=>r.key==='teacher')!
 return <div className="start">
  <div className="startbar">{brand}<span>{demo?'Interactive demo':'Center portal'}</span></div>
  <main className="startbody">
   <Welcome>
    {demo&&<button className="primary" disabled={busy} onClick={()=>login('teacher',teacher.code,'')}>Open teacher workspace <ArrowRight/></button>}
   </Welcome>
   <div className={'entrypanels'+(demo?'':' single')}>
    <section className="login">
     <h2>{rotate?'Set your password':'Sign in with a code'}</h2>
     {rotate?passwordForm:<>
      <p>{demo?'Enter a student, parent or staff code.':'Use the credentials issued by your center.'}</p>
      <form onSubmit={e=>{
       e.preventDefault()
       login(role?.key||'student',normalized,String(new FormData(e.currentTarget).get('password')||''))
      }}>
       <label htmlFor="account-code" className="sr-only">Access code</label>
       <div className="codebox"><input id="account-code" name="id" autoComplete={demo?'off':'username'} maxLength={48} spellCheck={false} placeholder="Access code, e.g. STU-1001" required value={code} onChange={e=>{setCode(e.target.value);clear()}}/>{role&&<small>{role.name}</small>}</div>
       {!demo&&<label>Password<div className="codebox"><input aria-label="Password" name="password" type={show?'text':'password'} autoComplete="current-password" required/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>reveal(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></label>}
       <button className="primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
      </form>
     </>}
     {error&&<div role="alert" className="error">{error}</div>}
     {notice&&<p role="status">{notice}</p>}
     {demo&&<small className="privacy">Use sample data only. Changes stay in this browser.</small>}
    </section>
    {demo&&<section className="quick">
     <h2>Sample accounts</h2><p>Choose a row to open that account.</p>
     <div className="quicklist">{roles.filter(r=>r.key!=='teacher').map(({key,name,code})=>
      <button disabled={busy} key={key} aria-label={'Open '+name+' demo'} onClick={()=>login(key,code,'')}>
       <b>{key==='user'?'Visitor':name}</b><span>{actions[key]}</span><code>{code}</code><ArrowRight/>
      </button>)}</div>
    </section>}
   </div>
  </main>
  <Credit/>
 </div>
}

export function Visitor({groups,leave}:{groups:Group[],leave:()=>void}){
 const [grade,setGrade]=useState('All')
 return <div className="start">
 <div className="startbar">{brand}<button className="signout" onClick={leave}><LogOut/>Sign out</button></div>
 <main className="startbody visit">
 <Welcome/>
 <div className="between"><h2>Class schedule</h2><select aria-label="Filter grade" value={grade} onChange={e=>setGrade(e.target.value)}><option value="All">All grades</option>{[...new Set(groups.map(x=>x.grade))].map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="coursegrid">{groups.filter(g=>grade==='All'||grade===g.grade).map(g=><section key={g.id}><h3>{g.grade} · {g.name}</h3><p>{g.time.replace('/', ' · ')} Cairo</p><span>{money(g.fee)} · {g.mode}</span></section>)}</div>
 <p>Ask the front desk for your student and parent codes.</p></main><Credit/></div>
}
