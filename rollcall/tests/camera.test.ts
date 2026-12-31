import test from 'node:test'
import assert from 'node:assert/strict'
import {chooseLens,normalZoom} from '../lib/camera.ts'

const lenses=['Front Camera','Back Ultra Wide Camera','Back Dual Wide Camera','Back Wide Angle Camera','Back Telephoto Camera']
 .map((label,i)=>({label,deviceId:String(i)}))

test('prefer a physical rear wide lens over 0.5x, composite, telephoto and selfie',()=>{
 for(const lens of lenses)assert.equal(chooseLens(lenses,lens).deviceId,'3')
 for(const label of ['Rear 0.5×','Back ultra-wide','Back 0,5x','كاميرا خلفية واسعة جدا']){
  const options=[{label,deviceId:'a'},{label:'كاميرا خلفية رئيسية',deviceId:'b'}]
  assert.equal(chooseLens(options,options[0]).deviceId,'b')
 }
})
test('opaque labels keep the current lens unless the user chose another',()=>{
 const devices=['a','b'].map(deviceId=>({deviceId,label:'Camera '+deviceId}))
 assert.equal(chooseLens(devices,devices[1]).deviceId,'b')
 assert.equal(chooseLens(devices,devices[1],'a').deviceId,'a')
 assert.equal(chooseLens(lenses,lenses[1],'expired').deviceId,'3')
})
test('request 1x on adjustable tracks and tolerate unsupported zoom',async()=>{
 const calls:unknown[]=[]
 const track=(min:number)=>({getCapabilities:()=>({zoom:{min,max:4}}),applyConstraints:(c:unknown)=>{calls.push(c);throw Error('Unsupported')}} as unknown as MediaStreamTrack)
 await normalZoom(track(0.5))
 await normalZoom(track(2))
 await normalZoom({} as MediaStreamTrack)
 assert.deepEqual(calls,[{advanced:[{zoom:1}]}])
})
