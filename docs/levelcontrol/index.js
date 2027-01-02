import {group,box,bead,bar,sky,frosted} from '../lib/forms.js'
import {steel,brass,dark,cyl,trim} from '../gears/parts.js'
import {cyan,ivory,blue} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// Constant cross section and linear inlet, in relative units.
// Solve dh/dt = 1 - h - out on each half of the periodic cycle.
const span=6,decay=Math.exp(-span),high=(.8+.4*decay)/(1+decay),low=1.2-high
const floor=-1.98,H=3.45,pivot=floor+H,arm=3.86,short=1.03
const bolt=-2.738,nozzle=bolt+short,lip=1.926
export function state(t){
  const phase=t%(2*span),fast=phase<span,dt=phase%span
  const out=fast?.6:.2,level=1-out+((fast?high:low)-(1-out))*Math.exp(-dt)
  const input=1-level,y=floor+H*level,angle=Math.asin((y-pivot)/arm)
  const x=bolt+arm*Math.cos(angle),gap=H*input*short/arm
  const volume=fast?.6*dt:.6*span+.2*dt
  return {level,input,out,x,y,angle,gap,volume}
}

export function create(){
  const w=exhibit([.1,.16,0,7.42,5.25,.1,.163])
  w.interval=1.5
  const f=w.detail('float',[1,.62,.3],[-.735,.571,0,4.973,3.182,.089,.157])
  const v=w.detail('valve',[nozzle,lip,0],[-1.52,1.252,0,3.967,3.37,.077,.102])
  const p=w.detail('draw',[2.611,-2.006,.292],[.277,-.696,0,7.48,4.003,.046,.177])
  const glass=frosted(0x9eddff,.094)
  const water=box(f,frosted(sky,.48),5.113,1,1.667,-.546,0,0)
  water.name='water'
  box(f,dark,5.344,.16,1.96,-.54,floor-.08,0)
  for(const x of [-3.142,2.056]){
    box(f,glass,.078,3.69,1.786,x,floor+1.845,0)
    for(const z of [-.911,.911])bar(f,steel,.041,[x,floor,z],[x,1.721,z])
    bar(f,steel,.04,[x,1.721,-.911],[x,1.721,.911])
  }
  for(let i=1;i<=5;i++)box(f,ivory,.386,.047,.063,1.812,floor+H*i/5,.928)
  const lever=group(f,null,bolt,pivot,0)
  lever.name='lever'
  box(f,steel,.459,.215,.491,-2.944,pivot,0)
  cyl(f,brass,.128,.601,bolt,pivot,0)
  bar(lever,steel,.068,[0,0,0],[arm,0,0])
  const ball=bead(f,brass,.55,0,0,0)
  ball.name='float'
  ball.scale.y=.724
  cyl(v,steel,.361,.721,nozzle,lip+.361,0,36,'y')
  trim(v,dark,.36,.075,nozzle,lip,0).rotation.x=Math.PI/2
  const valve=group(v,null,nozzle,lip,0)
  valve.name='valve'
  cyl(valve,brass,.405,.115,0,-.0575,0,40,'y')
  box(valve,steel,.081,.357,.099,0,-.275,.237)
  for(const d of [-1,1])box(valve,brass,.537,.042,.105,-.073,pivot-lip+d*.098,.237)
  cyl(lever,ivory,.079,.515,short,0,.136)
  const stream=group(v)
  const jet=cyl(stream,frosted(sky,.65),1,1,0,0,0,16,'y')
  jet.name='jet'
  const droplets=Array.from({length:7},()=>bead(stream,cyan,.049))
  cyl(p,frosted(sky,.36),.236,1.713,2.84,-1.49,0,36,'x')
  for(const x of [2.053,3.688])trim(p,steel,.228,.058,x,-1.49,0).rotation.y=Math.PI/2
  cyl(p,dark,.556,.534,2.614,-1.49,0)
  trim(p,steel,.513,.059,2.614,-1.49,.286)
  const wheel=group(p,null,2.614,-1.49,.33)
  wheel.name='pump'
  for(let i=0;i<5;i++){
    const blade=group(wheel)
    blade.rotation.z=i*2*Math.PI/5
    box(blade,blue,.147,.348,.086,.035,.265,0)
  }
  cyl(p,brass,.13,.17,2.614,-1.49,.368)
  const spray=Array.from({length:6},()=>bead(p,cyan,.049))
  const sideJet=cyl(stream,frosted(sky,.63),1,.605,0,0,0,18,'x')
  sideJet.name='sideJet'
  w.motion.push(t=>{
    const s=state(t)
    water.scale.y=H*s.level
    water.position.y=(s.y+floor)/2
    lever.rotation.z=s.angle
    ball.position.set(s.x,s.y,0)
    f.userData.anchor=[s.x,s.y+.218,.412]
    valve.position.y=lip-s.gap
    v.userData.anchor[1]=lip-s.gap-.049
    const top=lip-s.gap/2,x=nozzle+.519,r=.167*Math.sqrt(s.input)
    jet.scale.set(r,top-s.y,r)
    jet.position.set(x,(top+s.y)/2,0)
    sideJet.position.set(nozzle+.213,top,0)
    sideJet.scale.set(r,1,r)
    droplets.forEach((m,i)=>m.position.set(x,top-(top-s.y)*((t*.98+i/7)%1),r))
    wheel.rotation.z=-s.volume*Math.PI*2/.8
    spray.forEach((m,i)=>m.position.set(3.063+.621*((s.volume*3.75+i/6)%1),-1.49,.177))
  })
  w.update()
  return w
}
