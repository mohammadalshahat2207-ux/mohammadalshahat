export type Lens = {deviceId:string,label:string}

// Compare only the names the browser exposes after permission. Device order
// and numeric IDs are not reliable indicators of focal length.
export function lensRank(label:string){
 const name=label.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 if(/front|selfie|user facing|avant|frontal|vorder|امامي/.test(name))return -10
 if(/ultra|super.?wide|0[.,][456]\s*[x×]?|telephoto|teleobj|macro|depth|واسع[ةه] جدا|مقرب/.test(name))return -5
 const rear=/back|rear|environment|arriere|traser|ruck|hinten|خلفي/.test(name)
 const primary=/\b(main|primary|standard|normal|principal[e]?|1([.,]0)?\s*[x×])|رئيسي/.test(name)
 const wide=/wide|grand.angle|weitwinkel|واسع/.test(name)
 const composite=/dual|triple|logical|multi|ثلاثي|مزدوج/.test(name)
 return (rear?5:0)+(primary?8:wide?3:0)-(composite?2:0)
}

export function chooseLens(lenses:Lens[],current:Lens,saved=''){
 const manual=lenses.find(d=>saved&&d.deviceId===saved)
 if(manual)return manual
 const initial=lenses.find(d=>d.deviceId===current.deviceId)||current
 const best=lenses.reduce((best,d)=>lensRank(d.label)>lensRank(best.label)?d:best,initial)
 return lensRank(best.label)>0?best:initial
}

type Range={min:number,max:number,step?:number}
export async function normalZoom(track:MediaStreamTrack){
 try{
  const {zoom}=track.getCapabilities() as MediaTrackCapabilities & {zoom?:Range}
  if(zoom && zoom.min<=1 && zoom.max>=1){
   await track.applyConstraints({advanced:[{zoom:1} as MediaTrackConstraintSet]})
  }
 }catch{ /* Zoom adjustment is optional. Keep the working camera. */ }
}
