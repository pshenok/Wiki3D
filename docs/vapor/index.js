import {bar,bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass,cyl,trim} from '../gears/parts.js'
import {arrow,red,blue,cyan} from '../lib/kinetics.js'
const {PI,sin,cos,sqrt,floor}=Math
export function create(){
  const w=exhibit([0,0,0,6.03,6.29,.36,.31])
  const liquid=w.detail('liquid',[0,-1.02,1.21],[0,-1.19,0,5.6,3.94,.61,.35])
  const top=w.detail('vapor',[0,2,0],[0,.98,0,5.73,4.11,.4,.23])
  const exchange=w.detail('exchange',[0,0,0],[0,0,0,5.74,6.13,.21,.34])
  for(const sign of [-1,1]){
    cyl(sign>0?top:liquid,steel,2.04,.146,0,sign*2.14,0,56,'y')
    trim(liquid,blue,1.974,.043,0,sign*.17-.46,0).rotation.x=PI/2
    bar(top,steel,.051,[sign*2,-2.1,0],[sign*2,2.1,0])
  }
  for(let i=0;i<184;i++){
    const a=i*2.4,r=1.75*sqrt((i%46+.5)/46)
    const p=bead(liquid,cyan,.177,r*cos(a),0,r*sin(a),12)
    w.motion.push(t=>p.position.y=-1.86+.38*floor(i/46)+.096*cos(t*4+i))
  }
  for(let i=0;i<13;i++){
    const p=bead(top,cyan,.15)
    w.motion.push(t=>p.position.set(1.57*cos(i*1.38+t),.78+1.056*cos(2*t+i*1.7),1.57*sin(i*1.38+t)*sin(i)))
  }
  for(const sign of [-1,1]){
    const x=sign*.96
    const a=arrow(exchange,sign>0?red:brass,1.04)
    a.position.set(x+.36,.51-sign*.53,1.23)
    const p=bead(exchange,sign>0?red:brass,.197)
    w.motion.push(t=>{
      const direction=sign*(cos(1.81*t)>0?1:-1)
      a.rotation.z=direction>0?0:PI
      a.position.y=.51-direction*.53
      p.position.set(x,.46+sign*1.338*sin(1.81*t),1.13)
    })
  }
  return w
}
