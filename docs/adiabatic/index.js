import {group,bar,bead,frosted} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,red,blue,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

function dial(p,x,y,r,divisions){
  const face=group(p,null,x,y,.3)
  face.scale.setScalar(r)
  cyl(face,dark,1,.2)
  trim(face,steel,.97,.07,0,0,.12)
  const angle=f=>Math.PI*(.67-1.34*f)
  for(let j=0;j<=divisions;j++){
    const a=angle(j/divisions)
    bar(face,ivory,.044,[-.64*Math.sin(a),.64*Math.cos(a),.14],[-.82*Math.sin(a),.82*Math.cos(a),.14],8)
  }
  const hand=group(face)
  hand.name='needle'
  bar(hand,red,.064,[0,-.11,.18],[0,.69,.18],8)
  bead(face,brass,.13,0,0,.2)
  return f=>hand.rotation.z=angle(f)
}

const step=2,omega=Math.PI/(2*step)
const hi=2**.2,lo=1/hi,a=(hi-lo)/2,b=(hi+lo)/2-1
// Pick a smooth thermal speed with known integral. V = (T/T0)^(-1/0.4).
export function state(t){
  const q=t*omega,u=Math.sin(q),speed=1+a*u+b*u*u
  const distance=t+a*(1-Math.cos(q))/omega+b*(t/2-Math.sin(2*q)/(4*omega))
  const volume=speed**-5,temperature=speed**2
  return {volume,temperature,speed,distance,pressure:temperature/volume,slow:1/volume}
}

export function create(){
  const w=exhibit([0,.32,0,5.35,4.72,.09,.115])
  w.interval=step
  const squeeze=w.detail('squeeze',[-1.35,2.24,.41],[-.38,.36,0,4.99,4.67,.055,.14])
  const expand=w.detail('expand',[-1.35,-1.59,.45],[.04,.35,0,5.19,4.67,.115,.15])
  const slow=w.detail('slow',[1.35,2.24,.41],[0,.34,0,5.28,4.68,.05,.11])
  for(const [x,base,cap,quick] of [[-1.35,expand,squeeze,true],[1.35,slow,slow,false]]){
    const wall=group(base,null,x,0,0),plunger=group(cap,null,x,0,0)
    plunger.name=quick?'insulated':'bare'
    cyl(wall,dark,1,.17,0,-1.58,0,48,'y')
    cyl(wall,frosted(0x95d8ff,.09),.88,2.66,0,-.17,0,40,'y')
    for(let j=0;j<=(quick?17:4);j++){
      const q=Math.PI*j/(quick?17:4),dx=.93*Math.cos(q),z=-.93*Math.sin(q)
      bar(wall,quick?ivory:steel,quick?.083:.035,[dx,-1.5,z],[dx,1.17,z])
    }
    for(const y of [-1.44,1.16])trim(wall,steel,.929,.063,0,y,0).rotation.x=Math.PI/2
    cyl(plunger,brass,.867,.14,0,.07,0,40,'y')
    cyl(plunger,steel,.11,.4,0,.32,0,24,'y')
    cyl(plunger,dark,.285,.079,0,.52,0,24,'y')
    bar(cap,steel,.064,[x-.92,1.1,0],[x-.92,2.03,0])
    bar(cap,steel,.064,[x-.92,2.03,0],[x,2.03,0])
    const show=dial(cap,x,2.03,.532,6)
    const dots=Array.from({length:20},()=>bead(wall,cyan,.077,0,0,0,12))
    w.motion.push(t=>{
      const s=state(t),height=1.25*s.volume
      plunger.position.y=-1.5+height
      show((quick?s.pressure:s.slow)/3)
      dots.forEach((m,i)=>{
        const d=(quick?s.distance:t)*(1.3+.17*(i%4))
        m.material=quick&&s.temperature>1.07?red:quick&&s.temperature<.935?blue:cyan
        const q=d+i*2.4,r=.71*Math.sin(i*3.87+.44*d)
        const fraction=.5+.49*Math.sin(2.2*d+i*1.91)
        m.position.set(r*Math.cos(q),-1.4+(height-.2)*fraction,r*Math.sin(q))
      })
    })
  }
  w.update()
  return w
}
