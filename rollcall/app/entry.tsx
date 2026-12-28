import React,{useState,useRef} from 'react'
import {GraduationCap,Users,ClipboardCheck,Presentation,ShieldCheck,UserRound,ArrowRight,CheckCircle2,KeyRound,HelpCircle,MapPin,Clock3,CalendarDays,ArrowDownToLine,LogOut,BookOpen,Eye,EyeOff} from 'lucide-react'
import type {Role,Group} from '../lib/core'
import {money} from '../lib/core'
import {Campus} from './campus'

export const brand=<div className="brand"><span><GraduationCap/></span>Rollcall</div>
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
export function Entry({demo,initial,busy,error,notice,rotate,passwordForm,clear,login}:EntryProps){
 const [role,choose]=useState<Portal>(initial)
 const [code,setCode]=useState(''),[show,reveal]=useState(false),[guide,help]=useState(false)
 const selected=roles.find(r=>r.key===role)!
 const input=useRef<HTMLInputElement>(null)
 function example(){setCode(selected.code);clear();input.current?.focus()}
 return <div className="gateway">
 <div className="entrybar">{brand}<div className="row">{demo&&<span className="pilot">Interactive demo</span>}<button className="how" aria-expanded={guide} onClick={()=>help(!guide)}><HelpCircle/>{guide?'Close help':'How to sign in'}</button></div></div>
 <main className="entrystage">
 <section className="postcard">
  <div className="schoolcopy"><div className="place"><MapPin/>Nasr City, Cairo</div>
  <h1>Nile Learning <br/>Center<span>.</span></h1>
  <p>Mathematics with Ahmed Ali</p><p className="sub">Grades 10 &amp; 11</p></div>
  <Campus/>
 </section>
 <section className="access">
 {rotate?<><h2>Set a new password</h2><p>Choose your own password before opening your portal.</p>{passwordForm}</>:<>
 <h2>Sign in to Rollcall</h2>
 <p>{demo?'Choose your role, then enter a code or try the example.':'Choose your role and enter your center credentials.'}</p>
 {guide&&<div className="helpbox" role="note">{demo?'Select a role below. Tap “Use code” to fill in the example, then sign in. To explore another portal, select Sign out. The User portal is a read-only visitor view.':'Use the ID and password issued by your center. Contact your center administrator if you need a new code.'}</div>}
 <fieldset disabled={busy}><legend>1 <span>Choose your role</span></legend>
 <div className="roles">{roles.filter(r=>demo||r.key!=='user').map(({key,name,icon:Icon})=><button type="button" aria-pressed={key===role} key={key} onClick={()=>{choose(key);setCode('');clear()}}><Icon/>{name}{key===role&&<CheckCircle2 className="chosencheck"/>}</button>)}</div>
 </fieldset>
 <div className="purpose" aria-live="polite">{selected.desc}</div>
 <form onSubmit={e=>{e.preventDefault();login(role,code.trim().toUpperCase(),String(new FormData(e.currentTarget).get('password')||''))}}>
 <label htmlFor="account-code" className="step">2 <span>Enter your {selected.name.toLowerCase()} code</span></label>
 <div className="codebox"><KeyRound/><input id="account-code" aria-label={demo?selected.name+' code':'Account ID'} name="id" ref={input} maxLength={48} autoComplete={demo?'off':'username'} spellCheck={false} autoCapitalize="characters" placeholder={'e.g. '+selected.code} required value={code} onChange={e=>{setCode(e.target.value);clear()}}/></div>
 {demo?<div className="example"><span>Demo code <b>{selected.code}</b></span><button type="button" onClick={example}>Use code <ArrowDownToLine/></button></div>:<label>Password<div className="codebox"><KeyRound/><input type={show?'text':'password'} aria-label="Password" name="password" autoComplete="current-password" required/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>reveal(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></label>}
 {error&&<div className="error" role="alert">{error}</div>}
 <button className="primary enter" disabled={busy}>{busy?'Signing in…':'Sign in as '+selected.name}<ArrowRight/></button>
 </form>
 </>}
 {notice&&<p role="status">{notice}</p>}{rotate&&error&&<div role="alert" className="error">{error}</div>}
 {demo&&<small className="privacy">Demo only · Use fictional information on this device.</small>}
 </section>
 </main>
 <Credit/>
 </div>
}

export function Visitor({groups,leave}:{groups:Group[],leave:()=>void}){
 const [grade,setGrade]=useState('All')
 return <div className="gateway"><div className="entrybar">{brand}<span className="pilot">Visitor demo</span><button className="how" onClick={leave}><LogOut/>Sign out</button></div>
 <main className="visit">
 <section className="visitHero"><div><div className="place"><MapPin/>Nasr City, Cairo</div><h1>Nile Learning Center</h1><p>Mathematics with Ahmed Ali</p></div><Campus/></section>
 <div className="between"><h2>Class schedule</h2><select aria-label="Filter grade" value={grade} onChange={e=>setGrade(e.target.value)}><option value="All">All grades</option>{[...new Set(groups.map(x=>x.grade))].map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="coursegrid">{groups.filter(g=>grade==='All'||grade===g.grade).map(g=><section className="panel pad" key={g.id}><div className="between"><span className="pill blue">{g.grade}</span><BookOpen/></div><h2>{g.name}</h2><p className="row"><CalendarDays/>{g.time.split('/')[0]}</p><p className="row"><Clock3/>{g.time.split('/')[1]} · Cairo</p><div className="line"><strong>{money(g.fee)}</strong>{g.mode}</div></section>)}</div>
 <p>For enrollment, ask the front desk for your student and parent codes.</p></main><Credit/></div>
}
