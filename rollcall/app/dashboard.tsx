'use client'
import React,{useState,useEffect,useRef,type FormEvent} from 'react'
import {GraduationCap,Users,Check,ScanLine,UserPlus,Search,BookOpen,Wallet,ClipboardCheck,Settings,LogOut,PanelLeft,Clock3,Building2,Plus,ArrowRight,CalendarDays,Download,ChevronRight,X,Banknote,ShieldCheck,ArrowUpRight,DoorOpen,UserCheck,AlarmClock,RotateCcw,School,ReceiptText,CheckCircle2,QrCode,Printer,Info,LockKeyhole,NotebookPen,ListChecks,FileText,PenLine,BookMarked,ArrowLeft,ChevronDown} from 'lucide-react'
import {seed,apply,paid,day,clock,drawer,status,scoped,total,zone,arrived,money,type State,type User,type View,type Command,type Student,type Payment,type Task} from '../lib/core'
import QRCode from 'qrcode'
import {Entry,Visitor,Credit,brand,type Portal} from './entry'
import {fresh,readDemo,storageKey,persist,linkWalkIn,addStaff,saveDoc,downloadDoc,clearDocs,demoView,type Demo} from '../lib/demo'
const date=(at:number,short=false)=>new Date(at).toLocaleDateString('en-GB',{timeZone:zone,day:'numeric',month:'short',...(short?{}:{weekday:'long',year:'numeric'})})
function tomorrowEvening(){
 const d=new Date()
 d.setDate(d.getDate()+1)
 d.setHours(20,0,0,0)
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
function initials(name:string){return name.split(' ').slice(0,2).map(v=>v[0]).join('').toUpperCase()}
const nav=[['Attendance',ClipboardCheck],['Homework',BookOpen],['Students',Users],['Cash register',Wallet],['Close shift',DoorOpen],['Staff',ShieldCheck],['Settings',Settings]] as const
async function api(data?:object){
 const r=await fetch('/api/center',data?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'})
 if(!r.headers.get('content-type')?.includes('json'))throw Error('Service unavailable. Retry shortly.')
 const body=await r.json()
 if(!r.ok)throw Error(body.error)
 return body
}
function QR({value}:{value:string}){
 const [src,set]=useState('')
 useEffect(()=>{let active=true;QRCode.toDataURL(value,{width:260,margin:3,color:{dark:'#12213d'}}).then(x=>{if(active)set(x)});return()=>{active=false}},[value])
 return src?<img src={src} width="224" height="224" alt="Attendance QR code" className="qr"/>:null
}
function Camera({onRead}:{onRead:(id:string)=>void}){
 const ref=useRef<HTMLVideoElement>(null),[err,set]=useState(''),cb=useRef(onRead)
 cb.current=onRead
 useEffect(()=>{
  let stopped=false,stream:MediaStream|undefined
  async function start(){
   try{
    const {default:decode}=await import('jsqr')
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
    if(stopped){stream.getTracks().forEach(t=>t.stop());return}
    const v=ref.current!;v.srcObject=stream;await v.play()
    const cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true})!
    const tick=()=>{
     if(stopped)return
     if(v.videoWidth){
      cv.width=540;cv.height=Math.round(540*v.videoHeight/v.videoWidth)
      ctx.drawImage(v,0,0,cv.width,cv.height)
      const qr=decode(ctx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height)
      if(qr){cb.current(qr.data);return}
     }
     setTimeout(tick,220)
    };tick()
   }catch{set('Camera unavailable. Enter the code below.')}
  }
  start();return()=>{stopped=true;stream?.getTracks().forEach(t=>t.stop())}
 },[])
 return err?<p>{err}</p>:<video muted playsInline ref={ref}/>
}
function Classroom({demo,gid}:{demo:boolean,gid:string}){
 const [code,set]=useState('')
 useEffect(()=>{
  let active=true
  const update=async()=>{try{const id=demo?gid+'-'+Math.floor(Date.now()/15000):(await api({type:'classroom',gid})).key;if(active)set(id)}catch{if(active)set('')}}
  update();const timer=setInterval(update,demo?500:15000);return()=>{active=false;clearInterval(timer)}
 },[gid,demo])
 return <div className="center">{code?<QR value={code}/>:<p>Waiting for a code…</p>}<p>Refreshes every 15 seconds. Students scan in their portal.</p>{demo&&<small>Demo classroom code <b>{code}</b></small>}</div>
}
function Field({label,name,type='text',defaultValue,min,max}:{label:string,name:string,type?:string,defaultValue?:string|number,min?:number,max?:number}){
 return <label>{label}<input name={name} type={type} min={min} max={max} required defaultValue={defaultValue} maxLength={type==='password'?72:80}/></label>
}
function Modal({title,onClose,children}:{title:string,onClose:()=>void,children:React.ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=ref.current!;d.showModal();return()=>d.close()},[])
 return <dialog ref={ref} onCancel={onClose} aria-label={title}><div className="between"><h2>{title}</h2><button aria-label="Dismiss" onClick={onClose} className="icon"><X/></button></div>{children}</dialog>
}
async function workbook(s:State,students:Student[],tasks:Task[]){
 const Excel=(await import('exceljs/dist/exceljs.min.js')).default
 const book=new Excel.Workbook(),sheet=book.addWorksheet('Homework')
 sheet.addRow(['ID','Student',...tasks.map(t=>t.name)])
 for(const p of students){
  const row=sheet.addRow([p.id,p.name,...tasks.map(t=>status(s,t,p.id))])
  row.eachCell(cell=>{const color=({'On time':'BBF7D0',Late:'FDE68A',Missing:'FECACA'} as Record<string,string>)[String(cell.value)];if(color)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+color}}})
 }
 sheet.columns.forEach(c=>{c.width=24});sheet.getRow(1).font={bold:true}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));a.download='Homework-'+day()+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function encode(file:File){
 if(!file.size||file.size>12000000)throw Error('Choose a PDF under 2 MB or an image under 12 MB.')
 let blob:Blob=file
 if(['image/png','image/jpeg'].includes(file.type)){
  const img=await createImageBitmap(file),cv=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.width,img.height))
  cv.width=img.width*scale;cv.height=img.height*scale
  const ctx=cv.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);img.close()
  blob=await new Promise<Blob>((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(Error('Image unavailable')),'image/jpeg',.78))
 }else if(file.type!=='application/pdf')throw Error('Use a PDF, JPEG or PNG.')
 if(blob.size>2097152)throw Error('File exceeds 2 MB after compression.')
 return new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Read failed'));r.readAsDataURL(blob)})
}
export default function Dashboard({demo=false}:{demo?:boolean}){
 const [v,setV]=useState<View>(),[ready,setReady]=useState(false),[rotate,setRotate]=useState(false)
 const [page,go]=useState('Attendance'),[gid,group]=useState('A'),[q,search]=useState(''),[filter,select]=useState('All')
 const [modal,open]=useState(''),[sid,pick]=useState(''),[receipt,show]=useState<Payment>(),[amount,count]=useState(''),[discount,reduce]=useState(0)
 const [toast,say]=useState(''),[error,warn]=useState(''),[busy,lock]=useState(false),[mobile,menu]=useState(false)
 const [issued,credentials]=useState<{id:string,role:string,password:string}[]>([])
 const [taskId,chooseTask]=useState(''),[onlyMissing,miss]=useState(false)
 const [visitor,visit]=useState(false)
 const local=useRef<Demo|undefined>(undefined),[stamp,refreshTime]=useState(0)
 function close(){open('');warn('');reduce(0);credentials([])}
 function navigate(name:string){go(name);chooseTask('');miss(false);search('');select('All');menu(false);close()}
 function readLocal(){
  try{
   const next=readDemo()
   if(!local.current||next.rev>local.current.rev)local.current=next
  }catch{local.current??=fresh()}
  return local.current!
 }
 function leave(){
  run(async()=>{
   if(!demo)await api({type:'logout'})
   setV(undefined);visit(false);navigate('Attendance');pick('');count('');show(undefined);say('')
  })
 }
 function login(role:Portal,id:string,password:string){
  run(async()=>{
   if(!id)throw Error('Enter your code to continue.')
   if(demo){
    const data=readLocal()
    if(role==='user'){
     if(id!=='USR-1001')throw Error('Use USR-1001 to explore the visitor portal.')
     visit(true);return
    }
    const view=demoView(data,role,id)
    try{persist(data)}catch{say('Storage unavailable. This session is temporary.')}
    setV(view)
   }else{
    await api({type:'login',id,password,role})
    await load()
   }
   group('A');pick('');count('')
   navigate(role==='admin'?'Staff':'Attendance')
  })
 }
 async function resetDemo(){
  const d=fresh()
  d.rev=(local.current?.rev||0)+1
  await clearDocs().catch(()=>{})
  persist(d);local.current=d;visit(false);setV(undefined)
  navigate('Attendance');pick('');count('');say('Demo restored. Sign in with a sample code.')
 }
 async function load(){
  try{const data=await api();setRotate(!!data.user.rotate);setV(data.user.rotate?undefined:data)}
  catch(e){setV(undefined);if((e as Error).message!=='Sign in to continue.')warn((e as Error).message)}
  finally{setReady(true)}
 }
 useEffect(()=>{if(demo)setReady(true);else load()
  const t=setInterval(()=>refreshTime(Date.now()),30000);return()=>clearInterval(t)
 },[demo])
 useEffect(()=>{
  if(!demo||!v)return
  const {id,role}=v.user
  function sync(e:StorageEvent){
   if(e.key!==storageKey)return
   try{
    const data=readLocal()
    setV(demoView(data,role,id));close();say('Updated from another tab.')
   }catch{setV(undefined);navigate('Attendance')}
  }
  window.addEventListener('storage',sync)
  return()=>window.removeEventListener('storage',sync)
 },[demo,v])
 useEffect(()=>{if(!demo&&v&&!modal&&!busy){const t=setInterval(()=>{api().then(data=>{if(data.state&&data.revision!==v.revision)setV(data)}).catch(()=>{})},15000);return()=>clearInterval(t)}},[demo,v,modal,busy])
 useEffect(()=>{if(toast){const t=setTimeout(()=>say(''),4000);return()=>clearTimeout(t)}},[toast])
 function run(fn:()=>Promise<void>){
  if(busy)return
  lock(true);warn('');fn().catch(e=>warn(e.message||'Please retry.')).finally(()=>lock(false))
 }
 function form(fn:(d:FormData)=>Promise<void>){return(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const d=new FormData(e.currentTarget);run(()=>fn(d))}}
 const errorBox=error&&<div role="alert" className="error">{error}</div>
 const passwordForm=<form onSubmit={form(async d=>{await api({type:'password',password:d.get('password'),next:d.get('next')});setV(undefined);setRotate(false);navigate('Attendance');say('Password changed. Sign in again.')})}><Field name="password" label="Current password" type="password"/><Field name="next" label="New password (12–72 bytes)" type="password"/><button disabled={busy} className="primary">Save password</button></form>
 if(!ready)return <main className="loading">{brand}</main>
 if(demo&&visitor)return <Visitor groups={local.current!.groups} leave={leave}/>
 if(!v)return <Entry demo={demo} busy={busy} rotate={rotate} passwordForm={passwordForm} login={login} clear={()=>{warn('');say('')}} error={error} notice={toast}/>
 const {user:u,state:s}=v, family=['student','parent'].includes(u.role)
 const child=s.students.find(p=>p.id===sid)||s.students[0]
 const g=s.groups.find(x=>x.id===(family?child?.gid:gid))||s.groups[0]
 const roster=s.students.filter(p=>p.gid===g?.id),tasks=s.tasks.filter(t=>t.gid===g?.id)
 const present=roster.filter(p=>arrived(s,p.id)),due=roster.filter(p=>!paid(s,p))
 const d=drawer(s,u.id),percent=roster.length?Math.round(100*present.length/roster.length):0
 const person=s.students.find(p=>p.id===sid),target=person||child
 const visible=roster.filter(p=>(p.id+' '+p.name).toLowerCase().includes(q.trim().toLowerCase())&&(filter==='All'||(filter==='Present'?!!arrived(s,p.id):filter==='Due'?!paid(s,p):!arrived(s,p.id))))
 async function save(c:Command,message:string){
  c.gid=g.id
  let ids=[]
  if(demo){
   const data=readLocal()
   if(data.rev!==v!.revision){
    setV(demoView(data,u.role,u.id));close();throw Error('Records changed. Review the updated page and try again.')
   }
   const copy=structuredClone(data)
   if(c.type==='staff'){
    ids=addStaff(copy,c.name!,c.role!)
   }else if(c.type==='join'){
    if(c.token!==g.id+'-'+Math.floor(Date.now()/15000))throw Error('Expired classroom code. Scan the current one.')
    apply(copy,{...u,role:'assistant'},{gid:g.id,type:'check',sid:u.id})
   }else{
    apply(copy,u,c)
    if(c.type==='walk')ids=linkWalkIn(copy)
    if(c.type==='submit')await saveDoc(copy.work.at(-1)!.doc!,c.file!)
   }
   copy.rev++
   try{persist(copy)}catch{message+=' Session only.'}
   local.current=copy
   setV(demoView(copy,u.role,u.id))
  }else{
   const r=await api({...c,revision:v!.revision});ids=r.issued||[];await load()
  }
  if(c.type==='assign'){chooseTask('');miss(false)}
  close();say(message)
  if(ids.length){credentials(ids);open(demo?'Demo access codes':'New credentials')}
 }
 function scan(value:string){
  if(family){run(()=>save({type:'join',token:value},'Attendance saved'));return}
  const p=s.students.find(p=>p.id===value.trim().toUpperCase()||p.token===value.trim())
  if(!p||p.gid!==g.id){warn(p?'Wrong group. Select '+s.groups.find(x=>x.id===p.gid)?.name+'.':'Unknown pass. Check the student ID.');return}
  pick(p.id);warn('')
  if(!paid(s,p))open('Collect cash')
  else if(arrived(s,p.id)){close();say(p.name+' is already present.')}
  else run(()=>save({type:'check',sid:p.id},p.name+' checked in'))
 }
 const actions=(p:Student)=>!paid(s,p)?<button className="textbtn feeAction" onClick={()=>{pick(p.id);open('Collect cash')}}>Collect cash <ChevronRight/></button>:arrived(s,p.id)?<span className="time"><Check/>{clock(arrived(s,p.id)!.at)}</span>:<button className="textbtn" onClick={()=>scan(p.id)}><Check/>Check in</button>
 const avatar=(p:Student)=><span className={'avatar a'+(p.name.charCodeAt(0)%5)}>{initials(p.name)}</span>
 const badge=(p:Student)=><span className={'pill '+(paid(s,p)?'green':arrived(s,p.id)?.grace?'amber':'red')}>{paid(s,p)?'Paid':arrived(s,p.id)?.grace?'Grace':'Due'}</span>
 const name=(id:string)=>s.students.find(p=>p.id===id)?.name||id
 const ledger=(rows:Payment[])=><div>{rows.length===0&&<p className="empty">No payments yet.</p>}{rows.map(p=><button className="ledger" key={p.id} onClick={()=>{show(p);open('Receipt')}}><span className="square"><ReceiptText/></span><span className="grow"><b>{name(p.sid)}</b><small>{p.voidOf?'Reversal':p.walk?'Walk-in':'Returning'} · {date(p.at,true)} · {clock(p.at)}</small></span><strong>{money(p.value)}</strong><ChevronRight/></button>)}</div>
 const header=(title:string,desc:string,children?:React.ReactNode)=><div className="between heading"><div><h1>{title}</h1><p>{desc}</p></div><div className="row">{children}</div></div>
 const selector=g&&<div className="classes" role="group" aria-label="Select class">
  {s.groups.map(x=><button key={x.id} aria-pressed={g.id===x.id} onClick={()=>{group(x.id);navigate(page);pick('')}}>
    <span>{x.grade} <span className="separator">·</span> {x.name}</span>
    <small>{x.time.split('/')[1]}</small>
  </button>)}
 </div>
 const studentRow=(p:Student)=><button className="person" onClick={()=>{pick(p.id);open('Student details')}}>{avatar(p)}<span><b>{p.name}</b><small>{p.id}</small></span></button>
 const teaching=u.role==='teacher'||u.role==='admin'
 const ordered=[...visible].sort((a,b)=>Number(!!arrived(s,a.id))-Number(!!arrived(s,b.id)))
 const nameOfPage=(value:string)=>value==='Attendance'?'Classroom':value==='Cash register'?'Payments':value
 const currentTask=tasks.find(t=>t.id===taskId)??tasks.at(-1)
 const behind=roster.map(student=>({student,missing:tasks.filter(t=>status(s,t,student.id)==='Missing')})).filter(row=>row.missing.length>0).sort((a,b)=>b.missing.length-a.missing.length)
 const recentNote=s.lessons?.find(x=>x.gid===g?.id)
 const todayNote=recentNote?.day===day()?recentNote:undefined
 const mainTitle=family?(u.role==='student'?'Student portal':'Parent portal'):nameOfPage(page)
 const checks=page==='Attendance'
 const now=stamp||Date.now()
 const lastArrival=child&&arrived(s,child.id,now)
 const feePaid=child&&paid(s,child,now)
 const download=(doc:string)=>demo?<button className="textbtn" onClick={()=>run(()=>downloadDoc(doc))}><Download/>File</button>:<a className="textbtn" href={'/api/center?doc='+doc}><Download/>File</a>
 return <div className="shell">
 {mobile&&<button className="scrim" aria-label="Close menu" onClick={()=>menu(false)}/>}
 <aside className={mobile?'show':''}>{brand}
 <div className="centername"><div className="centerIcon"><Building2/></div><div><b>{v.center}</b><small>Mathematics</small></div></div>
 <small className="caption">Workspace</small>
 <nav>{family?<button className={page!=='Settings'?'chosen':''} onClick={()=>navigate('Attendance')}><School/>{mainTitle}</button>:nav.slice(0,6).map(([item,Icon])=>(item!=='Staff'||u.role==='admin')&&<button className={page===item?'chosen':''} onClick={()=>navigate(item)} key={item}><Icon/>{nameOfPage(item)}</button>)}</nav>
 <div className="bottom">
 <button onClick={()=>navigate('Settings')}><Settings/> Settings</button>
 <div className="profile"><span className="avatar a1">{initials(u.name)}</span><div className="grow"><b>{u.name}</b><small className="capitalize">{u.role} · {u.id}</small></div></div>
 </div></aside>
 <div className="workspace">
 <header>
  <button className="icon mobile" aria-label="Menu" onClick={()=>menu(true)}><PanelLeft/></button>
  <span className="crumb">{v.center}<ChevronRight/></span><b>{page==='Settings'?page:mainTitle}</b>
  <span className="push today"><CalendarDays/>{date(now)}</span>
  {demo?<span className="pilot">Demo</span>:<button className="icon" aria-label="Refresh" onClick={load}><RotateCcw/></button>}
  <button className="signout" onClick={leave}><LogOut/>Sign out</button>
 </header>
 {!family&&<nav className="smallnav" aria-label="Quick links">{nav.slice(0,4).map(([item,Icon])=><button key={item} className={page===item?'chosen':''} onClick={()=>navigate(item)}><Icon/>{nameOfPage(item)}</button>)}</nav>}
 <main className="content">
 {!modal&&errorBox}
 {page==='Settings'?<>{header('Settings',u.name+' · '+u.id)}<section className="panel pad narrow">{demo?<><h2>Reset demo data</h2><p>Restore the original students, payments and shifts on this device.</p><button className="outline" onClick={()=>open('Reset demo')}><RotateCcw/>Reset demo</button></>:<><h2>Change password</h2>{passwordForm}</>}</section></>:
 family?<>
 {child&&g?<>{header(child.name,g.grade+' · '+g.name+' · '+g.time,u.role==='parent'?<select aria-label="Child" value={child.id} onChange={e=>pick(e.target.value)}>{s.students.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>:<button className="primary" onClick={()=>open('Scan classroom')}><ScanLine/>Scan classroom</button>)}
 {recentNote&&<section className="panel pad recap"><div className="between"><h2>Lesson recap</h2><small>{date(recentNote.at,true)}</small></div><p>{recentNote.body}</p></section>}
 <div className="familyhero">
  <section className="panel"><div className="row"><Clock3/>Arrival today</div><h2>{lastArrival?clock(lastArrival.at):'Not checked in'}</h2></section>
  <section className="panel"><div className="row"><Wallet/>{g.mode} fee</div><h2>{feePaid?'Paid':money(g.fee)+' due'}</h2></section>
  <section className="panel"><div className="row"><ClipboardCheck/>Latest quiz</div><h2>{child.quiz===undefined?'No score yet':child.quiz+' / 100'}</h2></section>
 </div>
 <div className="split"><section className="panel pad familywork"><h2>Homework</h2>
 {demo&&u.role==='student'&&<small>Use a sample PDF, JPG or PNG. Files stay in this browser.</small>}{tasks.slice().reverse().map(t=>{const st=status(s,t,child.id),doc=s.work.find(w=>w.sid===child.id&&w.task===t.id)?.doc;return <div key={t.id} className="line"><div className="grow"><b>{t.name}</b><small>Due {date(t.deadline,true)} · {clock(t.deadline)} Cairo (+{t.grace} min)</small></div><span className={'pill '+tones[st]}>{st}</span>{doc&&download(doc)}{st==='Open'&&u.role==='student'&&<label className="outline upload">Submit<input type="file" accept="image/png,image/jpeg,application/pdf" onChange={e=>{const file=e.target.files?.[0];e.currentTarget.value='';if(file)run(async()=>save({type:'submit',task:t.id,file:await encode(file)},demo?'Homework saved on this device.':'Submitted'))}}/></label>}</div>})}{!tasks.length&&<p>No assignments.</p>}<h2>Receipts</h2>{ledger(s.payments.filter(p=>p.sid===child.id))}</section>
 <div className="stack">
  <section className="tagcard">
   <div className="between"><small>{u.role==='student'?'STUDENT PASS':'STUDENT RECORD'}</small><GraduationCap/></div>
   <h2>{child.name}</h2><small>{child.id} · {g.grade} · {g.name}</small>
   {u.role==='student'&&<><QR value={child.token}/><small>Show this pass to your assistant at the door.</small></>}
   <div className="line"><CalendarDays/><strong>{g.time}</strong></div>
  </section>
  <section className="panel pad"><h2>Recent arrivals</h2>
   {s.visits.filter(x=>x.sid===child.id).sort((a,b)=>b.at-a.at).slice(0,5).map(x=><div className="line" key={x.at}><span>{date(x.at,true)}</span><b>{clock(x.at)}</b></div>)}
   {!s.visits.some(x=>x.sid===child.id)&&<p>No arrivals yet.</p>}
  </section>
 </div></div></>:<p>No student linked.</p>}
 </>:checks||page==='Students'?<>
 {header(checks?'Class register':'Students',checks?u.name+' · Mathematics':'Select a student to see their pass, fees and latest quiz.',
  <>
   <button className="outline" onClick={()=>open('Add walk-in')}><UserPlus/>Add walk-in</button>
   {checks?<button className="primary" onClick={()=>open('Scan pass')}><ScanLine/>Scan pass</button>:teaching&&<button className="primary" onClick={()=>open('Quiz scores')}><ListChecks/>Quiz scores</button>}
  </>)}
 {selector}
 <div className={checks?'classGrid':''}>
 <section className="panel roster">
  <div className="between pad">
   <div><h2>Student roster</h2><small>{g.grade} · {g.name} · {roster.length} students</small></div>
   <label className="search"><Search/><input aria-label="Find student" value={q} onChange={e=>search(e.target.value)} placeholder="Find by name or ID"/></label>
  </div>
  {checks&&<div className="rollbar">
   <div className="between"><b>{present.length} of {roster.length} present</b><span>{percent}%</span></div>
   <progress value={present.length} max={roster.length||1} aria-label="Attendance"/>
  </div>}
  <div className="tabs">{[['All',roster.length],['Waiting',roster.length-present.length],['Present',present.length],['Due',due.length]].map(([x,n])=><button aria-pressed={filter===x} className={filter===x?'active':''} key={x} onClick={()=>select(String(x))}>{x}<span>{n}</span></button>)}</div>
  <div className="scroll"><table><thead><tr><th>Student</th><th>Fee</th><th>{checks?'Attendance':'Latest quiz'}</th></tr></thead><tbody>
   {(checks?ordered:visible).map(p=><tr key={p.id}>
    <td>{studentRow(p)}</td>
    <td>{badge(p)}</td>
    <td>{checks?arrived(s,p.id)?<span className="time"><Check/>{clock(arrived(s,p.id)!.at)}</span>:actions(p):(p.quiz??'—')+' / 100'}</td>
   </tr>)}
  </tbody></table></div>
  {!visible.length&&<div className="empty"><p>{!q&&filter==='Waiting'?'Everyone is checked in.':'No matching students.'}</p><button className="textbtn" onClick={()=>{search('');select('All')}}>Show all</button></div>}
 </section>
 {checks&&<div className="stack tools">
  <section className="panel pad">
   <div className="between"><h2>Class tools</h2><button className="icon" title="Show classroom QR" aria-label="Classroom QR" onClick={()=>open('Classroom QR')}><QrCode/>Class QR</button></div>
   <small>{g.time}</small>
   {teaching&&<button className="tool" onClick={()=>open('Quiz scores')}><ListChecks/>Enter quiz scores<ChevronRight/></button>}
   <button className="tool" onClick={()=>open('New assignment')}><BookMarked/>Assign homework<ChevronRight/></button>
   <button className="tool" onClick={()=>open('Missing work')}><BookOpen/>Missing work<span>{behind.length}</span><ChevronRight/></button>
   {teaching&&<button className="tool" onClick={()=>open('Lesson recap')}><NotebookPen/>{todayNote?'Edit lesson recap':'Write lesson recap'}<ChevronRight/></button>}
  </section>
  {teaching&&<section className="panel pad recap">
    <div className="between"><h2>Lesson recap</h2><FileText/></div>
    {recentNote?<><small>{date(recentNote.at,true)} · {g.name}</small><p>{recentNote.body}</p></>:<p>Share what you covered and what to practice with students and parents in {g.name}.</p>}
   
  </section>}
  {!teaching&&<section className="panel pad"><h2>My drawer</h2><div className="big">{money(d.expected)}</div><small>All groups · {d.rows.length} entries today</small><div className="line"><span>Returning</span><b>{money(d.returning)}</b></div><div className="line"><span>Walk-ins</span><b>{money(d.walk)}</b></div><button className="textbtn" onClick={()=>navigate('Close shift')}>Close shift <ArrowRight/></button></section>}
 </div>}
 </div>
 </>:
 page==='Cash register'?<>
 {header('Cash register','Select a receipt to view or reverse it.',<button className="primary" onClick={()=>navigate('Close shift')}><DoorOpen/>Close shift</button>)}
 {selector}<div className="split"><section className="panel pad"><h2>{g.name} · Payment history</h2>{ledger(s.payments.filter(x=>roster.some(p=>p.id===x.sid)))}</section><section className="panel pad"><h2>Outstanding fees</h2>{!due.length&&<p>No outstanding fees.</p>}{due.map(p=><div className="line" key={p.id}>{studentRow(p)}{actions(p)}</div>)}</section></div>
 </>:page==='Close shift'?<>
 {header('Close shift',u.id+' · All groups · '+date(now))}
 <div className="split equal"><section className="panel pad"><h2>Cash breakdown</h2><div className="line">Returning students<b>{money(d.returning)}</b></div><div className="line">New walk-ins<b>{money(d.walk)}</b></div><div className="line">Expected total<h2>{money(d.expected)}</h2></div>
 {d.closed?<div className="notice"><CheckCircle2/>Closed at {clock(d.closed.at)} · Counted {money(d.closed.counted)} · Difference {money(d.closed.counted-d.expected)}</div>:<>
 <label>Counted cash (EGP)<input placeholder="0" type="number" min="0" value={amount} onChange={e=>count(e.target.value)}/></label>
 <div className="line">Difference <b>{amount?money(+amount-d.expected):'—'}</b></div>
 <button className="primary full" disabled={amount===''||+amount<0||!Number.isSafeInteger(+amount)} onClick={()=>open('Confirm shift close')}><LockKeyhole/>{demo?'Close mock shift':'Close shift'}</button></>}</section>
 <section className="panel pad"><h2>My receipts today</h2>{ledger(d.rows)}</section></div></>:
 page==='Staff'?<>{header('Center staff','Manage teacher and assistant accounts.',<button className="primary" onClick={()=>open('Add staff')}><Plus/>Add staff</button>)}<section className="panel pad"><h2>{s.students.length} students · {s.groups.length} groups · {money(total(s.payments))} collected</h2>{v.staff.map(x=><div key={x.id} className="line"><b>{x.name}</b><span className="capitalize">{x.role} · {x.id}</span></div>)}</section></>:
 <>{header('Homework','Review deadlines and submissions by group.',<><button className="outline" onClick={()=>run(()=>workbook(s,roster,tasks))}><Download/>Excel</button><button className="primary" onClick={()=>open('New assignment')}><Plus/>Assignment</button></>)}
 {selector}
 <section className="panel hw">
  {currentTask?<><div className="between pad">
   <div>
    <label>Assignment
     <select aria-label="Assignment" value={currentTask.id} onChange={e=>{chooseTask(e.target.value);miss(false)}}>
      {tasks.slice().reverse().map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
     </select>
    </label>
    <small>Due {date(currentTask.deadline,true)} · {clock(currentTask.deadline)} Cairo</small>
   </div>
   <button className={onlyMissing?'primary':'outline'} aria-pressed={onlyMissing} onClick={()=>miss(!onlyMissing)}>{onlyMissing?'Show all':'Missing only'}</button>
  </div>
  <div className="scroll"><table><thead><tr><th>Student</th><th>Status</th><th>File</th></tr></thead><tbody>
   {roster.filter(p=>!onlyMissing||status(s,currentTask,p.id)==='Missing').map(p=>{
    const st=status(s,currentTask,p.id)
    const doc=s.work.find(w=>w.sid===p.id&&w.task===currentTask.id)?.doc
    return <tr key={p.id}><td>{studentRow(p)}{tasks.filter(t=>status(s,t,p.id)==='Missing').length>=3&&<small className="danger">3+ missed</small>}</td><td><span className={'pill '+tones[st]}>{st}</span></td>
     <td>{doc?demo?<button className="textbtn" aria-label={'Download '+p.name+' '+currentTask.name} onClick={()=>run(()=>downloadDoc(doc))}><Download/>File</button>:download(doc):'—'}</td></tr>
   })}
  </tbody></table></div>
  {onlyMissing&&!roster.some(p=>status(s,currentTask,p.id)==='Missing')&&<p className="empty">No missing work for this assignment.</p>}
  </>:<p className="empty">No assignments yet. Add the first one for {g.name}.</p>}
 </section>
 <button className="outline" onClick={()=>open('Missing work')}>Review missing work</button></>}
 </main><Credit/></div>
 {toast&&<div className="toast" role="status"><CheckCircle2/>{toast}</div>}
 {modal&&<Modal title={modal} onClose={close}>
 {errorBox}
 {modal==='Quiz scores'&&<form onSubmit={form(async data=>{
  const scores=roster.flatMap(p=>{
   const value=data.get(p.id)
   return value===null||value===''||Number(value)===p.quiz?[]:[{id:p.id,value:Number(value)}]
  })
  if(!scores.length)throw Error('Change at least one score to save.')
  await save({type:'scores',scores},'Quiz scores saved')
 })}>
 <p>{g.grade} · {g.name} · Scores out of 100. Blank fields keep existing scores.</p>
 <div className="scorelist" onKeyDown={e=>{
   if(e.key!=='Enter')return
   e.preventDefault()
   const fields=Array.from(e.currentTarget.querySelectorAll('input'))
   const next=fields[fields.indexOf(e.target as HTMLInputElement)+1]
   if(next){next.focus();next.select()}else e.currentTarget.parentElement?.querySelector('button')?.focus()
  }}>{roster.map(p=><label key={p.id}><span>{p.name}</span><input name={p.id} onFocus={e=>e.currentTarget.select()} aria-label={'Score for '+p.name} type="number" inputMode="numeric" defaultValue={p.quiz} min={0} max={100} placeholder="—"/></label>)}</div>
 <button className="primary" disabled={busy}>Save scores</button></form>}
 {modal==='Lesson recap'&&<form onSubmit={form(async data=>save({type:'lesson',body:String(data.get('body')),day:String(data.get('day'))},'Recap shared with '+g.name))}>
  <p>{g.grade} · {g.name} · {date(now,true)}</p>
  <input type="hidden" name="day" defaultValue={day()}/>
  <label>What should students review?<textarea name="body" rows={5} maxLength={600} required defaultValue={todayNote?.body} placeholder="Today we solved quadratic equations. Practice questions 1–5 on page 24."/></label>
  <small>Visible to this group’s students and linked parents{demo?' in this browser':''}.</small>
  <button className="primary" disabled={busy}>{todayNote?'Update recap':'Publish recap'}</button>
 </form>}
 {modal==='Reset demo'&&<><p>Replace this browser's demo changes with the original data?</p><button className="primary" disabled={busy} onClick={()=>run(resetDemo)}>Restore demo</button></>}
 {modal==='Classroom QR'&&<Classroom demo={demo} gid={g.id}/>}
 {(modal==='Scan pass'||modal==='Scan classroom')&&<><Camera onRead={scan}/><form onSubmit={e=>{e.preventDefault();scan(String(new FormData(e.currentTarget).get('id')))}}><Field label={family?'Classroom code':'Student ID or QR code'} name="id"/>{demo&&!family&&<small>Try STU-1003 for payment or STU-1009 for check-in.</small>}<button className="primary" disabled={busy}>Check in</button></form></>}
 {modal==='Student details'&&target&&<><div className="between"><b>{target.name} · {target.id}</b>{badge(target)}</div><QR value={target.token}/><button className="outline full" onClick={()=>window.print()}><Printer/>Print pass</button><div className="line">Attendance{actions(target)}</div><form onSubmit={form(async f=>save({type:'quiz',sid:target.id,value:Number(f.get('score'))},'Score saved'))}><Field label="Quiz score / 100" type="number" min={0} max={100} name="score" defaultValue={target.quiz}/><button className="primary" disabled={busy}>Save score</button></form></>}
 {(modal==='Add walk-in'||modal==='Collect cash')&&<form onSubmit={form(async f=>save({type:modal==='Add walk-in'?'walk':'pay',sid,name:String(f.get('name')),parent:String(f.get('parent')),phone:String(f.get('phone')),value:g.fee-discount,discount},'Cash recorded · Present'))}>
 {modal==='Add walk-in'?<>{demo&&<small>Use fictional numbers only. Try 01000000001 and 01100000002.</small>}<Field label="Student name" name="name"/><Field label="Student phone" name="phone" type="tel"/><Field label="Parent phone" name="parent" type="tel"/></>:<h3>{person?.name} · {sid}</h3>}
 <p>{g.grade} · {g.name} · {g.mode} · {money(g.fee)}</p>
 <label>Discount (EGP)<input type="number" min={0} max={g.fee-1} value={discount||''} placeholder="0" onChange={e=>reduce(+e.target.value)}/></label>
 <button className="primary" disabled={busy||!!d.closed}><Banknote/>{d.closed?'Drawer closed':'Collect '+money(g.fee-discount)+' & check in'}</button>
 {modal==='Collect cash'&&!arrived(s,sid)&&<button className="outline" type="button" disabled={busy} onClick={()=>run(()=>save({type:'allow',sid},'Grace used · Present'))}>Allow once · Pay next time</button>}</form>}
 {modal==='New assignment'&&<form onSubmit={form(async f=>save({type:'assign',name:String(f.get('name')),deadline:new Date(String(f.get('deadline'))).getTime(),grace:Number(f.get('grace'))},'Assignment added'))}><Field name="name" label="Title"/><Field type="datetime-local" name="deadline" label="Deadline (your device time)" defaultValue={tomorrowEvening()}/><Field name="grace" label="Grace period in minutes" type="number" defaultValue={0} min={0} max={1440}/><button className="primary" disabled={busy}>Assign to {g.name}</button></form>}
 {modal==='Missing work'&&<>
  <p>{g.grade} · {g.name} · {behind.length} students</p>
  {behind.length===0&&<p>No missing assignments in this group.</p>}
  {behind.map(({student:p,missing})=><section className="line" key={p.id}>
   <div className="grow"><b>{p.name}</b>
    {missing.map(t=><button key={t.id} className="textbtn missingLink" onClick={()=>{navigate('Homework');chooseTask(t.id);miss(true)}}>{t.name}<ChevronRight/></button>)}
   </div>
   {!demo&&p.parent&&<a className="textbtn" target="_blank" rel="noreferrer" href={'https://wa.me/'+p.parent.slice(1)+'?text='+encodeURIComponent('Please check the parent portal for missing homework for '+p.name+'.')}>WhatsApp <ArrowUpRight/></a>}
  </section>)}
 </>}
 {modal==='Add staff'&&<form onSubmit={form(async f=>save({type:'staff',name:String(f.get('name')),role:f.get('role') as 'teacher'|'assistant'},'Staff added'))}><Field label="Full name" name="name"/><label>Role<select aria-label="Staff role" name="role"><option value="assistant">Assistant</option><option value="teacher">Teacher</option></select></label><button disabled={busy} className="primary">Create account</button></form>}
 {(modal==='New credentials'||modal==='Demo access codes')&&<><p>{demo?'These codes work on this device. Sign out and choose the matching role to try each account.':'Shown once. Share each password privately. A change is required on first sign-in.'}</p>{issued.map(x=><div key={x.id}><b>{x.role} · {x.id}</b>{!demo&&<p><code>{x.password}</code></p>}</div>)}</>}
 {modal==='Confirm shift close'&&<><p>Counted {money(+amount)}. Difference {money(+amount-d.expected)}. This locks your cash entries for today.</p><button className="primary" disabled={busy} onClick={()=>run(()=>save({type:'close',day:day(),value:+amount},'Shift closed'))}>Confirm close</button></>}
 {modal==='Receipt'&&receipt&&<><small>Receipt {receipt.id}</small><h2>{name(receipt.sid)}</h2><div className="line">{date(receipt.at)}<b>{clock(receipt.at)}</b></div><div className="line">Collected by <b>{receipt.by}</b></div><div className="line">Discount <b>{money(receipt.discount)}</b></div><div className="line">Cash <b>{money(receipt.value)}</b></div>{receipt.reason&&<p>Reversal · {receipt.reason}</p>}<button className="outline" onClick={()=>window.print()}><Printer/>Print receipt</button>
 {!family&&!d.closed&&!receipt.voidOf&&receipt.by===u.id&&day(receipt.at)===day()&&!s.payments.some(x=>x.voidOf===receipt.id)&&<form onSubmit={form(async f=>save({type:'void',id:receipt.id,reason:String(f.get('reason'))},'Reversal recorded'))}><Field name="reason" label="Reason for reversal"/><button disabled={busy} className="outline danger">Reverse payment</button></form>}</>}
 </Modal>}
 </div>
}
const tones={'On time':'green','Missing':'red','Open':'blue','Late':'amber'}
