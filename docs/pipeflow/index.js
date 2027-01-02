import {group,box,bar,bead,sky,aqua,frosted} from '../lib/forms.js'
import {cyl,steel,brass,trim,dark} from '../gears/parts.js'
import {red} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=3,head=2.32,r=.8
const taps=[-2.04,-1.24,-.44,.44,1.24,2.04]
// At constant Darcy factor, loss per length scales as v²/D = const × Q²/D⁵.
export function state(t){
  const q=Math.floor(t/interval)%3/2
  const heights=taps.map(x=>head-.204*q*q*(2.39+Math.min(0,x)+Math.max(0,x)/r**5))
  return {q,heights}
}

export function create(){
  const w=exhibit([-.03,0,0,6.85,3.72,0,.095])
  w.interval=interval
  const columns=w.detail('columns',[-2.83,1.31,0],[0,.02,0,6.8,3.6,.07,.14])
  const narrow=w.detail('narrow',[2.04,1.46,0],[0,.04,0,5.1,3.45,.05,.08])
  const valve=w.detail('valve',[2.77,-1.27,0],[.04,0,0,6.76,3.62,.07,.16])
  const y=-1.04,blue=frosted(sky,.65),glass=frosted(0xb7e6ff,.23)
  box(columns,dark,1,.17,1,-2.88,y-.39,0)
  box(columns,blue,.94,head+.3,.94,-2.88,y+(head-.3)/2,0)
  box(columns,frosted(aqua,.94),.96,.044,.96,-2.88,y+head,0)
  for(const p of [-1,1])for(const q of [-1,1])
    box(columns,steel,.047,2.87,.047,-2.88+.47*p,y+1.13,.47*q)
  for(const [part,x,size] of [[columns,-1.22,.24],[narrow,1.25,.24*r]]){
    cyl(part,frosted(sky,.35),size,2*Math.abs(x),x,y,0,24,'x')
    for(const u of [.2,1.8])cyl(part,steel,size+.026,.08,x*u,y,0,24,'x')
  }
  cyl(narrow,brass,.27,.13,0,y,0,24,'x')
  const gauges=taps.map((x,i)=>{
    const parent=i<3?columns:narrow
    cyl(parent,glass,.116,head+.18,x,y+(head+.18)/2,0,24,'y')
    const fluid=cyl(parent,blue,.094,1,x,0,0,20,'y')
    const band=trim(parent,brass,.117,.035,x,0,0)
    band.name='level'+i
    band.rotation.x=Math.PI/2
    trim(parent,steel,.116,.013,x,y+head+.18).rotation.x=Math.PI/2
    return h=>{
      band.position.y=y+h
      fluid.scale.y=h
      fluid.position.y=y+h/2
    }
  })
  for(const x of [2.51,2.91])cyl(valve,steel,.27,.17,x,y,0,24,'x')
  const gate=group(valve,null,2.71,0,0)
  box(gate,brass,.164,.46,.43,0,0,0)
  bar(gate,steel,.045,[0,.23,0],[0,.8,0])
  trim(gate,red,.29,.057,0,.8,0).rotation.x=Math.PI/2
  bar(gate,red,.041,[-.29,.8,0],[.29,.8,0])
  const beads=Array.from({length:14},()=>bead(w.root,brass,.075,0,y,0,10))
  w.motion.push(t=>{
    const {q,heights}=state(t)
    gauges.forEach((set,i)=>set(heights[i]))
    gate.position.y=y+.47*q
    const length=2.39+2.45*r*r
    beads.forEach((m,i)=>{
      const u=(i*length/beads.length+q*t)%length-2.39
      m.position.x=u<=0?u:u/(r*r)
      m.visible=q>0
    })
  })
  w.update()
  return w
}
