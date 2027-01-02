import {bead,box,frosted,sky,aqua,grape} from '../lib/forms.js'
import {brass,steel,light,dark,cyl,trim} from '../gears/parts.js'
import {ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// In the Stokes regime, speed = 2 r² g (ball density - liquid density) / (9 viscosity).
export function state(k,t){
  const viscosity=2**k,speed=2.88/(1.8*viscosity)
  return {viscosity,speed,y:1.44-Math.min(2.88,t%8.7*speed)}
}
export function create(){
  const w=exhibit([0,0,0,5.12,4.26,.09,.12])
  w.interval=1.8
  w.nextStep=t=>t<1.8?1.8:t<3.6?3.6:t<7.2?7.2:0
  const ids=['thin','middle','thick']
  ids.forEach((id,k)=>{
    const x=1.76*(k-1)
    const p=w.detail(id,[x+(k-1)*.42,k===1?-1.74:1.76,0],[k===0?0:(k-1)*1.03,0,0,k===0?5.1:3.58,4.34,.09,.12])
    const color=[aqua,sky,grape][k]
    cyl(p,dark,.74,.17,x,-1.8,0,36,'y')
    cyl(p,frosted(color,.24),.625,3.44,x,0,0,36,'y')
    cyl(p,frosted(color,.67),.62,.03,x,1.72,0,36,'y')
    for(const y of [-1.69,1.82])trim(p,steel,.66,.044,x,y).rotation.x=Math.PI/2
    box(p,dark,.095,3.33,.066,x-.455,0,-.44)
    for(let j=0;j<=4;j++)box(p,ivory,j%2?.16:.26,.042,.075,x-.42,1.44-j*.72,-.39)
    const ball=bead(p,light,.242,x,0,.04,28)
    ball.name='ball'
    const stripe=trim(p,brass,.24,.02,x,0,.04)
    stripe.rotation.x=Math.PI/2
    w.motion.push(t=>stripe.position.y=ball.position.y=state(k,t).y)
  })
  w.update()
  return w
}
