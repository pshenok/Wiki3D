import {box,bead,frosted,sky} from '../lib/forms.js'
import {cyl,brass,steel,dark,trim} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
import {red,blue,ivory,cyan,arrow} from '../lib/kinetics.js'

const interval=2.45
// One interval is one wave transit. Step stops halfway through a transit.
// x is the fraction along the undisturbed pipe. At the reservoir the
// wave reflects with pressure reversed. At the gate velocity reverses.
export function state(t,x){
  const q=(t/interval+.5)%4
  const sign=q<2?1:-1,front=Math.abs(q%2-1)
  const displacement=sign*Math.min(1-front,1-x)
  const trip=Math.floor(q)
  return {front,displacement,pressure:x>front?sign:0,trip,velocity:x<front?([1,-1,-1,1][trip]):0}
}
export function surge(rho,c,v){return rho*c*v}

export function create(){
  const w=exhibit([0,0,0,6.85,4.49,.06,.14])
  w.interval=interval
  const shut=w.detail('shut',[2.85,1.39,0],[.56,1,0,5.73,2.15,.07,.16])
  const wave=w.detail('wave',[-2.86,1.63,0],[0,.85,0,6.65,2.62,.07,.15])
  const cushion=w.detail('cushion',[2.1,.13,0],[0,-.48,0,6.68,3.63,.11,.18])
  const glass=frosted(0x83daff,.22)
  const length=5.22,start=-2.53
  box(wave,frosted(sky,.56),.68,3.31,.92,-2.9,.04,0)
  for(const y of [-1.66,1.74])box(wave,dark,.85,.14,1.08,-2.9,y,0)

  const direction=arrow(wave,brass,1,.055),flow=arrow(wave,ivory,1,.049)
  direction.name='wave direction'
  flow.name='water direction'
  for(const [p,y,strain] of [[wave,.98,.19],[cushion,-1.17,.06]]){
    cyl(p,glass,.264,length,.08,y,0,28,'x')
    for(const x of [start,2.63,2.94])cyl(p,steel,.31,.095,x,y,0,28,'x')
    const gate=p===wave?shut:cushion
    box(gate,red,.19,.76,.64,2.79,y,0)
    cyl(gate,steel,.057,.25,2.79,y+.5,0,14,'y')
    trim(gate,red,.237,.046,2.79,y+.63).rotation.x=Math.PI/2
    const ring=trim(p,brass,.298,.042,0,y,0)
    ring.rotation.y=Math.PI/2
    const beads=Array.from({length:33},()=>bead(p,cyan,.078,0,y,0,12))
    w.motion.push(t=>{
      const {front}=state(t,0)
      const at=x=>start+length*(x+strain*state(t,x).displacement)
      ring.position.x=at(front)
      if(p===wave){
        const {trip,velocity}=state(t,0)
        const sign=trip%2?1:-1
        direction.scale.y=.72
        direction.rotation.z=-sign*Math.PI/2
        direction.position.set(ring.position.x-.36*sign,y+.53,0)
        const width=ring.position.x-start
        flow.visible=width>.26
        flow.scale.y=Math.min(.87,width*.7)
        flow.rotation.z=-velocity*Math.PI/2
        flow.position.set(start+(width-velocity*flow.scale.y)/2,y-.5,0)
      }
      beads.forEach((m,i)=>{
        const x=(i-6+.5)/27
        const {pressure}=state(t,x)
        m.position.x=at(x)
        m.visible=m.position.x>start
        m.material=i===18?ivory:pressure>0?brass:pressure<0?blue:cyan
      })
    })
  }

  // A short piston separates the sealed gas from the lower water column.
  const x=2.1
  cyl(cushion,glass,.31,1.21,x,-.45,0,28,'y')
  cyl(cushion,dark,.34,.1,x,.16,0,28,'y')
  const piston=cyl(cushion,brass,.293,.088,x,0,0,28,'y')
  const water=cyl(cushion,frosted(sky,.63),.285,1,x,0,0,28,'y')
  w.motion.push(t=>{
    const s=state(t,0)
    piston.position.y=-.51+.33*s.displacement
    water.scale.y=piston.position.y+1.03
    water.position.y=-1.05+water.scale.y/2
  })
  w.update()
  return w
}
