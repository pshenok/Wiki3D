import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,light,dark,teal,copper,steel} from '../gears/parts.js'
const red=metal(0xd6492b),blue=metal(0x1475ba),glass=metal(0x153854),ochre=metal(0xec9c27)

export function create(){
  const w=exhibit([0,0.744,0,11.151,6.52,0.452,0.257])
  const a=w.detail('towers',[2.31,1.327,0],[2.31,1.327,0,5.8,4.814,0.46,0.32])
  const b=w.detail('stays',[-2.98,1.43,0.536],[-2.98,1.43,0.536,4.75,3.9425,0.46,0.32])
  const c=w.detail('road',[0,0.005,0.451],[0,0.005,0.451,5.2,4.316,0.31,0.633])

  box(c,blue,10.376,.136,3.711,0,-1.441,0)
  box(c,dark,10.047,.226,1.676,0,0,0)
  for(let i=-12;i<=12;i++)box(c,light,.239,.024,.051,i*.407,.123,0)
  for(const z of [-.838,.838])box(c,steel,10.082,.171,.064,0,.054,z)
  for(const s of [-1,1]){
    const x=s*2.434
    box(c,steel,.427,1.358,1.816,s*4.792,-.781,0)
    box(a,steel,.739,.62,2.417,x,-1.162,0)
    box(a,light,.367,.302,1.993,x,-.278,0)
    for(const k of [-1,1]){
      bar(a,light,.128,[x,-1.236,k*1.111],[x,3.557,k*.669],8)
      for(const side of [-1,1])for(let i=0;i<7;i++){
        const start=x+side*(.426+.301*i)
        const y=1.835+i*.259
        bar(b,ochre,.029,[start,.087,k*.809],[x,y,k*(1.111-.442*(y+1.236)/4.793)])
        box(b,copper,.114,.164,.104,start,.162,k*.806)
      }
    }
    bar(a,light,.092,[x,2.971,-.722],[x,2.971,.722])
  }
  for(const s of [-1,1]){
    const vehicle=group(c,null,0,.189,s*.368)
    box(vehicle,s<0?red:teal,.46,.144,.223,0,0,0)
    box(vehicle,glass,.256,.078,.209,-s*.044,.108,0)
    w.motion.push(t=>vehicle.position.x=s*((t*.721+2.26)%9.44-4.72))
  }
  return w
}
