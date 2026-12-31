import React,{useEffect,useRef,useState} from 'react'
import {chooseLens,normalZoom,type Lens} from '../lib/camera'

const preference='rollcall.qr.lens'
function previous(){try{return localStorage.getItem(preference)||''}catch{return ''}}
function remember(id:string){try{localStorage.setItem(preference,id)}catch{}}
function message(error:unknown){
 switch((error as Error)?.name){
  case 'NotAllowedError': return 'Allow camera access in site settings or enter the code below.'
  case 'NotReadableError': return 'Camera busy. Close other camera apps and try again.'
  default: return 'Camera unavailable. Try again or enter the code below.'
 }
}

export function Camera({onRead,busy}:{onRead:(id:string)=>void,busy:boolean}){
 const video=useRef<HTMLVideoElement>(null)
 const [devices,setDevices]=useState<Lens[]>([]),[active,setActive]=useState('')
 const [choice,select]=useState({id:''})
 const [state,setState]=useState('Opening camera…'),[error,fail]=useState('')
 const callback=useRef(onRead),locked=useRef(busy)
 callback.current=onRead
 locked.current=busy
 useEffect(()=>{
  const v=video.current!
  let done=false,stream:MediaStream|undefined,timer:number|undefined
  const stop=()=>{
   window.clearTimeout(timer)
   stream?.getTracks().forEach(t=>t.stop())
   if(v.srcObject===stream)v.srcObject=null
  }
  async function acquire(id=''){
   const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{
    ...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'environment'}}),
    width:{ideal:1280},height:{ideal:720}
   }})
   if(done){next.getTracks().forEach(t=>t.stop());return}
   stream=next
   return next.getVideoTracks()[0]
  }
  async function start(){
   fail('');setState('Opening camera…')
   let fallback=false
   try{
    let track:MediaStreamTrack|undefined
    try{track=await acquire(choice.id)}
    catch(e){
     if(done||!choice.id||(e as Error).name==='NotAllowedError')throw e
     fallback=true
     track=await acquire()
    }
    if(!track||done)return
    let list:Lens[]=[]
    try{list=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&d.deviceId)}catch{}
    if(done)return
    setDevices(list)
    const current={deviceId:track.getSettings().deviceId||'',label:track.label}
    const target=chooseLens(list,current,previous())
    if(!choice.id&&target.deviceId&&target.deviceId!==current.deviceId&&
       (current.deviceId||target.label!==current.label)){
     // Mobile browsers may require releasing one camera before opening another.
     stop()
     try{track=await acquire(target.deviceId)}
     catch(e){
      if(done||(e as Error).name==='NotAllowedError')throw e
      fallback=true
      track=await acquire()
     }
    }
    if(!track||done)return
    const actual=track.getSettings().deviceId||list.find(d=>d.label===track!.label)?.deviceId||''
    setActive(actual)
    await normalZoom(track)
    if(done)return
    v.srcObject=stream!
    await v.play()
    if(done)return
    if(choice.id&&!fallback&&actual===choice.id)remember(actual)
    const {default:decode}=await import('jsqr')
    if(done)return
    const tip=fallback?'Selected lens unavailable. Using the default camera.':'Hold the QR code inside the frame.'
    setState(tip)
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})!
    let last=''
    const tick=()=>{
     if(done)return
     if(!locked.current&&v.readyState>=2&&v.videoWidth&&v.videoHeight){
      const scale=Math.min(1,850/Math.max(v.videoWidth,v.videoHeight))
      canvas.width=Math.round(v.videoWidth*scale)
      canvas.height=Math.round(v.videoHeight*scale)
      ctx.drawImage(v,0,0,canvas.width,canvas.height)
      const qr=decode(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height)
      if(qr&&last!==qr.data){
       last=qr.data
       setState('Code read. Move it away to scan again.')
       callback.current(qr.data)
      }else if(!qr&&last){last='';setState(tip)}
     }
     timer=window.setTimeout(tick,200)
    }
    track.onended=()=>{if(!done){stop();fail('Camera stopped. Reopen it or enter the code below.')}}
    tick()
   }catch(e){if(!done){stop();fail(message(e))}}
  }
  start()
  return()=>{done=true;stop()}
 },[choice])
 return <div className="scanner">
  <video muted playsInline ref={video} hidden={!!error} aria-label="QR camera preview"/>
  <p role="status">{error||state}</p>
  {error&&<button className="textbtn" type="button" onClick={()=>select({id:''})}>Retry camera</button>}
  {devices.length>1&&<label>Camera
   <select value={active} onChange={e=>{setActive(e.target.value);select({id:e.target.value})}}>
    {!active&&<option value="" disabled>Choose a camera</option>}
    {devices.map((d,i)=><option key={d.deviceId} value={d.deviceId}>{d.label||'Camera '+(i+1)}</option>)}
   </select>
   <small>Too wide? Choose your main rear lens. This browser remembers your choice.</small>
  </label>}
 </div>
}
