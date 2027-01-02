import {group,box,bead,bar,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark,cyl} from '../gears/parts.js'
import {red,ivory,cyan,blue,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// Equal cross sections. Solve the pressure balance at the final dilution,
// then conserve the amount of solute in all three snapshots.
const step=4,rho=1000,g=9.80665,RT=8.314462618*298
const solute=rho*g*.5*1.25/RT
export function state(t){
  const k=Math.floor(t/step)%3,right=k?1.25:1,left=2-right
  const concentration=solute/right,osmotic=concentration*RT
  const head=rho*g*(right-left),applied=k===2?solute*RT:0
  const net=(osmotic-head-applied)/(solute*RT)
  return {left,right,head,applied,concentration,osmotic,
    forward:1+Math.max(0,net),back:1+Math.max(0,-net)}
}

const floor=-2.245,H=3.04
export function create(){
  const w=exhibit([0,.17,0,7.56,5.687,.079,.151])
  w.interval=step
  const screen=w.detail('membrane',[-.049,-1.998,.687],[0,-.78,0,5.153,3.927,.269,.218])
  const tank=w.detail('levels',[-2.947,floor+H,.853],[0,-.126,0,7.48,4.971,.054,.108])
  const load=w.detail('piston',[1.713,2.166,.345],[.261,.281,0,6.929,5.547,.035,.123])
  box(tank,dark,6.781,.18,1.997,0,floor-.09,0)
  const liquid=[-1,1].map(d=>{
    const x=d*3.264
    for(const z of [-.885,.885])bar(tank,steel,.055,[x,floor,z],[x,1.958,z])
    bar(tank,steel,.056,[x,1.958,-.885],[x,1.958,.885])
    box(tank,frosted(sky,.089),.072,4.17,1.821,x,-.145,0)
    box(tank,ivory,.549,.063,.079,d*2.971,floor+H,.928)
    const pool=box(tank,frosted(sky,.425),3.143,1,1.661,d*1.641,0,0)
    pool.name=d<0?'pure':'solution'
    return pool
  })
  box(screen,frosted(0x99dfdf,.356),.089,4.114,1.764,0,-.189,0)
  for(const z of [-.868,0,.868])bar(screen,steel,.04,[0,floor,z],[0,1.871,z])
  for(let i=0;i<=12;i++){
    const y=floor+i*.343
    bar(screen,steel,.028,[0,y,-.872],[0,y,.872])
  }
  const piston=group(load,null,1.642,2.166,0)
  piston.name='piston'
  box(piston,dark,3.066,.151,1.62)
  box(piston,steel,3.057,.048,1.626,0,.09,0)
  cyl(piston,steel,.19,.481,0,.349,0,24,'y')
  const push=arrow(piston,red,1.155,.103)
  push.position.set(0,1.218,.492)
  push.rotation.z=Math.PI
  push.name='push'
  const sugar=Array.from({length:12},()=>{
    const m=bead(tank,brass,.114,0,0,0,14)
    m.name='sugar'
    return m
  })
  const lanes=[1,-1].map((d,i)=>{
    const p=group(screen,null,0,i?-1.483:-.59,.316)
    const a=arrow(p,ivory,1.494,.062)
    a.rotation.z=-d*Math.PI/2
    a.name=i?'back':'forward'
    a.position.z=.72
    const dots=Array.from({length:8},()=>bead(p,i?blue:cyan,.094,0,0,0,12))
    return {a,d,dots}
  })
  w.motion.push(t=>{
    const s=state(t)
    liquid.forEach((m,i)=>{
      m.scale.y=H*(i?s.right:s.left)
      m.position.y=floor+m.scale.y/2
    })
    tank.userData.anchor[1]=floor+s.left*H
    piston.position.y=s.applied?floor+s.right*H+.0755:2.132
    load.userData.anchor[1]=piston.position.y
    push.visible=s.applied>0
    sugar.forEach((m,j)=>{
      const q=j*2.54+t*Math.PI/2
      const h=(.116+.244*Math.floor(j/3)+.027*Math.sin(q))*s.right
      m.position.set(.582+.919*(j%3)+.145*Math.cos(q),floor+H*h,-.387+.192*Math.cos(q))
    })
    for(const {a,d,dots} of lanes){
      const rate=d===1?s.forward:s.back
      a.scale.y=rate
      a.position.x=-d*.747*rate
      dots.forEach((m,j)=>m.position.set(d*5.98*((j/8+rate*t/step)%1-.5),.221,0))
    }
  })
  w.update()
  return w
}
