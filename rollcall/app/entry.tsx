import React,{useState} from 'react'
import {GraduationCap,Users,ClipboardCheck,Presentation,ShieldCheck,UserRound,ArrowRight,KeyRound,Clock3,CalendarDays,LogOut,BookOpen,Eye,EyeOff,ChevronRight,ArrowLeft} from 'lucide-react'
import type {Role,Group} from '../lib/core'
import {money} from '../lib/core'

export const brand=<div className="brand">
 <svg viewBox="0 0 36 36" aria-hidden="true" fill="none">
  <rect width="36" height="36" rx="10" fill="#294EC9"/>
  <path d="M7 11L16 15V28L7 24Z" fill="#acc3ff"/>
  <path d="M19 15L29 10V23L19 28Z" fill="#fff"/>
  <path d="M12 8L17.5 11L24 6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>Rollcall</div>
export function Credit(){
 return <footer className="credit"><span>© {new Date().getFullYear()} Rollcall. All rights reserved.</span><span>Created by <strong>ENG ALSHAHAT</strong></span></footer>
}
export const roles=[
 {key:'student',name:'Student',icon:GraduationCap,code:'STU-1001',desc:'View your QR pass, submit homework and check your grades.'},
 {key:'parent',name:'Parent',icon:Users,code:'PAR-1001',desc:'Check attendance, homework and payments for your children.'},
 {key:'assistant',name:'Assistant',icon:ClipboardCheck,code:'AST-1001',desc:'Check students in, collect fees and reconcile your drawer.'},
 {key:'teacher',name:'Teacher',icon:Presentation,code:'TCH-1001',desc:'Assign homework, review submissions and record quiz scores.'},
 {key:'admin',name:'Admin',icon:ShieldCheck,code:'ADM-1001',desc:'Review center activity and create staff accounts.'},
 {key:'user',name:'User',icon:UserRound,code:'USR-1001',desc:'Visit the center as a guest to explore schedules and fees.'}
] as const
export type Portal=Role|'user'
type EntryProps={demo:boolean,initial:Portal,busy:boolean,error:string,notice:string,rotate:boolean,passwordForm:React.ReactNode,clear:()=>void,login:(role:Portal,id:string,password:string)=>void}

function Surface(){
 // Project a sine surface onto the graph paper, drawing strips back to front.
 const point=(u:number,v:number)=>{
  const z=Math.sin(u*1.2+v*.86)*Math.cos(v*.74)*50+Math.sin(v*1.6)*18
  return [(218+u*49-v*33).toFixed(1),(124+u*12+v*17-z).toFixed(1)].join(',')
 }
 const ticks=Array.from({length:33},(_,i)=>(i-16)/6)
 return <svg className="surface" viewBox="0 0 436 258" fill="none" aria-hidden="true">
  <defs><pattern id="graph" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#7396d8" strokeWidth=".8" opacity=".3"/></pattern>
  <linearGradient id="ribbon" x1="0" x2=".9" y1="0" y2=".8"><stop stopColor="#f8fbff"/><stop offset=".55" stopColor="#c2d6ff"/><stop offset="1" stopColor="#8aaafa"/></linearGradient></defs>
  <rect width="436" height="258" fill="url(#graph)"/>
  <g stroke="#547cc6" strokeDasharray="3 5" opacity=".7"><path d="M218 0V258M0 124H436"/></g>
  {ticks.slice(1).map((v,i)=>{
   const back=ticks.map(u=>point(u,ticks[i]))
   const front=ticks.map(u=>point(u,v))
   return <g key={i} stroke="#315fc1" strokeWidth=".85" strokeLinejoin="round">
    <polygon fill="url(#ribbon)" points={[...back,...front.slice().reverse()].join(' ')}/>
    <path d={front.map((p,k)=>'M'+back[k]+'L'+p).join(' ')}/>
   </g>
  })}
  <circle cx="218" cy="124" r="5.5" stroke="white" strokeWidth="2" fill="#f2784e"/>
 </svg>
}

export function Entry({demo,busy,error,notice,rotate,passwordForm,clear,login}:EntryProps){
 const [code,setCode]=useState(''),[show,reveal]=useState(false)
 const normalized=code.toUpperCase().trim()
 const role=roles.find(r=>normalized.startsWith(r.code.slice(0,4)))
 const teacher=roles.find(r=>r.key==='teacher')!
 return <div className="start">
  <div className="startbar">{brand}<span>{demo?'Interactive demo':'Center portal'}</span></div>
  <main className="startbody">
   <section className="welcome">
    <Surface/>
    <div className="intro">
     <div className="eyebrow">Tutoring center</div>
     <h1>Demo</h1>
     <p>Mr. Mohamad Ahmad <span>·</span> Mathematics</p>
     {demo&&<button className="primary" disabled={busy} onClick={()=>login('teacher',teacher.code,'')}>Open teacher workspace <ArrowRight/></button>}
    </div>
   </section>
   <div className={'entrypanels'+(demo?'':' single')}>
    <section className="login">
     <h2>{rotate?'Set your password':'Sign in with a code'}</h2>
     {rotate?passwordForm:<>
      <p>{demo?'Enter a student, parent or staff code.':'Use the credentials issued by your center.'}</p>
      <form onSubmit={e=>{
       e.preventDefault()
       login(role?.key||'student',normalized,String(new FormData(e.currentTarget).get('password')||''))
      }}>
       <label htmlFor="account-code">Access code</label>
       <div className="codebox"><KeyRound/><input id="account-code" name="id" autoComplete={demo?'off':'username'} maxLength={48} spellCheck={false} placeholder="e.g. STU-1001" required value={code} onChange={e=>{setCode(e.target.value);clear()}}/>{role&&<small>{role.name}</small>}</div>
       {!demo&&<label>Password<div className="codebox"><KeyRound/><input aria-label="Password" name="password" type={show?'text':'password'} autoComplete="current-password" required/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>reveal(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></label>}
       <button className="primary" disabled={busy}>{busy?'Signing in…':'Sign in'}<ArrowRight/></button>
      </form>
     </>}
     {error&&<div role="alert" className="error">{error}</div>}
     {notice&&<p role="status">{notice}</p>}
     {demo&&<small className="privacy">Use sample data only. Changes stay in this browser.</small>}
    </section>
    {demo&&<section className="quick">
     <h2>Try another role</h2><p>Select a role to open its sample account.</p>
     <div className="quicklist">{roles.filter(r=>r.key!=='teacher').map(({key,name,icon:Icon,code})=>
      <button disabled={busy} key={key} aria-label={'Open '+name+' demo'} onClick={()=>login(key,code,'')}>
       <Icon/><b>{key==='user'?'Visitor':name}</b><code>{code}</code><ChevronRight/>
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
 <section className="welcome"><Surface/><div className="intro"><div className="eyebrow">Tutoring center</div><h1>Demo</h1><p>Mr. Mohamad Ahmad · Mathematics</p></div></section>
 <div className="between"><h2>Class schedule</h2><select aria-label="Filter grade" value={grade} onChange={e=>setGrade(e.target.value)}><option value="All">All grades</option>{[...new Set(groups.map(x=>x.grade))].map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="coursegrid">{groups.filter(g=>grade==='All'||grade===g.grade).map(g=><section className="panel pad" key={g.id}><div className="between"><span className="pill blue">{g.grade}</span><BookOpen/></div><h2>{g.name}</h2><p className="row"><CalendarDays/>{g.time.split('/')[0]}</p><p className="row"><Clock3/>{g.time.split('/')[1]} · Cairo</p><div className="line"><strong>{money(g.fee)}</strong>{g.mode}</div></section>)}</div>
 <p>Ask the front desk for your student and parent codes.</p></main><Credit/></div>
}
