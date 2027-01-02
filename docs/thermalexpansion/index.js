import {box,bead} from '../lib/forms.js'
import {brass,steel,dark,trim,cyl} from '../gears/parts.js'
import {ivory,red,blue} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const step=2.5
export function state(t){
  const degrees=(Math.floor(t/step)%2)*100
  const brass=19e-6*degrees,steel=12e-6*degrees
  return {degrees,brass,steel,scale:1+100*brass}
}
export function create(){
  const w=exhibit([0,0,0,7.82,3.97,.09,.15])
  w.interval=step
  const atoms=w.detail('spacing',[-2.31,1.223,0],[-1.61,.62,0,4.43,2.72,.08,.13])
  const bars=w.detail('strips',[-2.78,-1.19,0],[-1.56,-.54,0,4.58,2.81,.12,.15])
  const hole=w.detail('hole',[2.135,1.1,0],[2.135,0,0,3.7,3.67,.13,.07])
  const dots=Array.from({length:7},()=>bead(atoms,blue,.168,0,0,0,16))
  box(bars,dark,.27,1.978,.84,-3.46,-.57,0)
  box(bars,ivory,.058,1.849,.11,-.373,-.57,-.38)
  const rods=[brass,steel].map((mat,i)=>box(bars,mat,1,.404,.58,0,-.104-i*.943,0))
  const ring=trim(hole,brass,1.097,.224,2.135,0,0)
  ring.name='ring'
  for(const d of [-1,1]){
    cyl(hole,ivory,.074,.67,2.135+d*.79,0,0,20)
  }
  w.motion.push(t=>{
    const s=state(t)
    ring.scale.setScalar(s.scale)
    rods.forEach((m,i)=>{
      const length=2.96*(1+100*(i?s.steel:s.brass))
      m.scale.x=length
      m.position.x=-3.333+length/2
    })
    dots.forEach((m,i)=>{
      const shake=s.degrees?.054:.021
      m.position.set(-3.244+.479*i*s.scale+shake*Math.cos(12*t+1.8*i),
        1.15+shake*Math.sin(16*t+2.41*i),shake*Math.sin(9*t+i))
      m.material=s.degrees?red:blue
    })
  })
  w.update()
  return w
}
