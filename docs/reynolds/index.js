import {bead,frosted} from '../lib/forms.js'
import {steel,brass,dark,cyl,trim} from '../gears/parts.js'
import {ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const speed=[.55,.96,2.15],length=5.28
const {sin,cos,PI}=Math
// Mean speed is scaled for viewing. Only the middle jet pulses.
export function state(k,t,i){
  const s=(i/42*length+t*speed[k])%length
  const burst=(.5+.5*sin(t*2.2-s))**3
  const a=[0,.19*burst,.414][k]*Math.min(1,s/2.5)
  const phase=2.4*s+sin(s*3-t)*k+t*(1+k)
  const r=a*(k===2?.5+.5*sin(7*i+t):1)
  return [s-2.52,r*cos(phase),r*sin(phase)]
}

export function create(){
  const w=exhibit([0,0,0,6.57,4.84,.09,.17])
  const glass=frosted(0x6bcfff,.26)
  const ids=['smooth','changing','turbulent']
  ids.forEach((id,k)=>{
    const y=1.64*(1-k)
    const p=w.detail(id,[-2.83,y+(1-k)*.44,0],[.01,y,0,6.41,1.79,.1,.08])
    cyl(p,glass,.53,5.62,0,y,0,32,'x')
    for(const x of [-2.79,2.79])trim(p,steel,.54,.051,x,y,0).rotation.y=PI/2
    cyl(p,dark,.16,.47,-2.89,y,0,20,'x')
    cyl(p,brass,.105,.25,-2.65,y,0,20,'x')
    const dots=Array.from({length:42},(_,i)=>bead(p,i%8?brass:ivory,.057,0,0,0,10))
    w.motion.push(t=>dots.forEach((m,i)=>{
      const [x,dy,z]=state(k,t,i)
      m.position.set(x,y+dy,z)
    }))
  })
  w.update()
  return w
}
