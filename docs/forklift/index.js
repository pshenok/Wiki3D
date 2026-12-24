import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bead,cyl,tau,dark,charcoal,steel} from '../gears/parts.js'
const {sin,cos}=Math
const ochre=metal(0xec9c27),black=metal(0x192332)
function wheel(w,p,x,y,z,r,d,m,rate=0){
  const s=z>0?1:-1,g=group(p,null,x,y,z)
  cyl(g,black,r,d)
  for(let i=0;i<24;i++){
    const k=group(g)
    k.rotation.z=i*tau/24
    box(k,charcoal,r*.157,.105*r,d*1.015,0,r,0)
  }
  cyl(g,m,r*.62,d*1.052)
  cyl(g,dark,r*.254,d*1.09)
  for(let i=0;i<8;i++)bead(g,steel,r*.055,r*.381*cos(i*tau/8),r*.381*sin(i*tau/8),s*d*.529,8)
  w.motion.push(t=>g.rotation.z=-t*rate/r)
}
export function create(){
  const w=exhibit([0,0.812,0,8.4,6.31,0.704,0.321])
  const a=w.detail('forks',[2.64,1,0.729],[2.64,1,0.729,3.89,3.2287,0.46,0.32])
  const b=w.detail('mast',[1.428,1.823,0],[1.428,1.823,0,4.86,4.0338,0.46,0.32])
  const c=w.detail('weight',[-1.76,0.629,0],[-1.76,0.629,0,3.88,3.2204,-0.828,0.32])

  const frame=group(a)
  for(const s of [-1,1]){
    const z=s*.712
    box(frame,steel,2.08,.119,.277,2.748,0,z)
    box(frame,dark,.171,1.325,.287,1.726,.604,z)
    box(b,black,.217,3.906,.198,1.401,1.677,z)
    for(const x of [-1.379,.857])wheel(w,c,x,-.142,s*1.054,.648,.467,dark)
    for(const x of [-1,.728])box(c,black,.097,1.744,.116,x,1.627,s*.838)
  }
  box(frame,dark,.231,.253,2.191,1.63,1.073,0)
  box(b,dark,.255,.176,1.692,1.401,3.61,0)
  cyl(b,steel,.128,3.47,1.394,1.666,0,24,'y')
  box(c,ochre,3.719,.815,1.98,-.556,.307,0)
  box(c,ochre,1.233,.713,1.98,-1.793,1.011,0)
  box(c,ochre,2.054,.149,1.993,-.087,2.553,0)
  box(c,dark,.811,.242,.863,-.492,1.021,0)
  box(c,dark,.237,.732,.866,-.799,1.468,0)
  w.motion.push(t=>{
    frame.position.y=.553+.819*sin(t)
    a.userData.anchor=[2.64,frame.position.y,.712]
  })
  return w
}
