import {surface,bead,sky,frosted} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass,trim,cyl} from '../gears/parts.js'

const end=3.25,neck=.91
// The area changes smoothly over one unit on each shoulder.
export function state(x){
  const d=Math.abs(x),u=Math.max(0,Math.min(1,d-neck))
  const area=.75-.25*Math.cos(Math.PI*u),speed=1/area
  // Integral of area from the center. Equal volumes pass in equal times.
  const volume=Math.sign(x)*(.5*Math.min(d,neck)+.75*u-.25*Math.sin(Math.PI*u)/Math.PI+Math.max(0,d-neck-1))
  return {area,speed,volume,head:2.46-.46*(speed*speed-1)}
}
const capacity=2*state(end).volume
function position(v){
  let a=-end,b=end
  for(let i=0;i<25;i++){
    const mid=(a+b)/2
    if(state(mid).volume<v)a=mid
    else b=mid
  }
  return (a+b)/2
}
export function create(){
  const w=exhibit([0,.09,0,7,3.72,.025,.12])
  const inlet=w.detail('approach',[-2.56,1.46,0],[-1.02,.14,0,5.08,3.62,.03,.12])
  const throat=w.detail('throat',[.02,-1.28,0],[0,.11,0,5.98,3.71,.05,.08])
  const outlet=w.detail('recovery',[2.51,1.46,0],[0,.09,0,6.94,3.57,.08,.12])
  const y=-1,glass=frosted(0x91d8ff,.25),water=frosted(sky,.69)
  for(const [part,start,stop,tap] of [[inlet,-end,-neck,-2.56],[throat,-neck,neck,0],[outlet,neck,end,2.56]]){
    surface(part,glass,(u,v)=>{
      const x=start+u*(stop-start),r=.42*Math.sqrt(state(x).area)
      return [x,y+r*Math.sin(2*Math.PI*v),r*Math.cos(2*Math.PI*v)]
    },32,28)
    const {head,area}=state(tap)
    const foot=.42*Math.sqrt(area)
    cyl(part,glass,.16,2.74-foot,tap,y+(2.74+foot)/2,0,32,'y')
    cyl(part,water,.135,head-foot,tap,y+(head+foot)/2,0,32,'y')
    const rim=trim(part,brass,.15,.033,tap,y+head,0)
    rim.name='reading'
    rim.rotation.x=Math.PI/2
    trim(part,steel,.165,.02,tap,y+2.74,0).rotation.x=Math.PI/2
    for(const p of [start,stop])if(Math.abs(p)===end||part===throat)
      trim(part,steel,.43*Math.sqrt(state(p).area),.041,p,y,0).rotation.y=Math.PI/2
  }
  const beads=Array.from({length:19},(_,i)=>{
    const b=bead(w.root,brass,.088,0,y,0,16)
    b.name='tracer'+i
    return b
  })
  w.motion.push(t=>{
    beads.forEach((m,i)=>m.position.x=position((.82*t+capacity*i/beads.length)%capacity-capacity/2))
  })
  w.update()
  return w
}
