import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,-0.07,0,5.03,6.31,0.88,0.3])
  const a=w.detail('belt',[.87,.15,0],[.87,.15,0,4.82,4.82,1.04,0.38])
  const b=w.detail('drive',[0,-1.33,.47],[0,-1.33,.47,3.36,3.36,0.51,0.38])
  const c=w.detail('idler',[0,1.67,.38],[0,1.67,.38,3.37,3.37,0.51,0.38])
  box(b,dark,3.46,.34,3.01,0,-2.51,0)
  box(b,teal,1.45,4.51,.64,0,-.143,-.94)
  box(c,steel,.41,1.53,.69,0,1.596,-.96)
  box(a,dark,.23,2.64,1.24,.64,.19,0)
  const rollers=[b,c].map((g,i)=>{
    const y=-1.31+2.94*i
    const r=group(g,null,0,y,0)
    cyl(r,steel,.78,1.34)
    cyl(r,teal,.63,1.41)
    cyl(r,dark,.29,1.49,0,0,0,6)
    cyl(r,light,.087,.15,.49,0,.707)
    return r
  })
  for(const s of [-1,1]){
    box(a,copper,.075,2.94,1.25,.82*s,.16,0)
    for(let i=0;i<28;i++){
      const q=PI*(i+.5)/28
      box(a,copper,.072,.099,1.25,.82*cos(q),.16+s*(1.47+.82*sin(q)),0).rotation.z=s*q
    }
  }
  const marks=Array.from({length:14},()=>box(a,brass,.014,.031,1.23,.861,0,0))
  w.motion.push(t=>{
    rollers.forEach(r=>r.rotation.z=-1.4*t)
    marks.forEach((m,i)=>m.position.y=1.63-(i*.21+t*1.148)%2.94)
  })
  return w
}
