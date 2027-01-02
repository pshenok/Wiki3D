import {group,bar,bead,box,frosted} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,red,blue} from '../lib/kinetics.js'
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

// Reflect at the walls without carrying state between frames.
const bounce=u=>1-Math.abs((u%2+2)%2-1)
function jar(p,x,fraction,divisions){
  const g=group(p,null,x,-.37,0)
  box(g,dark,1.89,.16,1.45,0,-1.29,0)
  box(g,steel,1.89,.104,1.45,0,1.26,0)
  box(g,frosted(0x91cfff,.12),1.78,2.42,1.38,0,0,0)
  for(const dx of [-.89,.89])for(const z of [-.69,.69])
    bar(g,steel,.026,[dx,-1.21,z],[dx,1.21,z],8)
  cyl(g,brass,.1,.29,0,1.435,0,16,'y')
  dial(g,0,2.05,.53,divisions)(fraction)
  return g
}

// All velocities have the same kinetic energy at this temperature.
// The three direction components change sign on reflection.
export function state(k,i,t){
  const count=[16,4,20][k],oxygen=k===1||(k===2&&i%5===1)
  const speed=1.28*Math.sqrt(28/(oxygen?32:28))
  const pressure=count/20
  const rows=count/4
  const u=((i%4)+.5)/4,v=(Math.floor(i/4)+.5)/rows
  const a=i*2.4,z=.78*Math.sin(i*4.17),r=Math.sqrt(1-z*z)
  const travel=t*speed
  const x=1.51*(bounce(u+travel*r*Math.cos(a)/1.51)-.5)
  const y=2.12*(bounce(v+travel*r*Math.sin(a)/2.12)-.5)
  const depth=1.04*(bounce(.5+.36*Math.cos(i*4)+travel*z/1.04)-.5)
  return {count,pressure,speed,oxygen,position:[x,y,depth]}
}

export function create(){
  const w=exhibit([0,.23,0,6.85,4.58,.04,.085])
  const ids=['nitrogen','oxygen','mixture']
  ids.forEach((id,k)=>{
    const x=(k-1)*2.31
    const p=w.detail(id,[x,k===1?-1.64:2.15,.3],[k===2?0:-1.15,.21,0,k===2?6.83:4.47,4.54,.05,.08])
    const {count,pressure}=state(k,0,0)
    const body=jar(p,x,pressure,5)
    const dots=Array.from({length:count},(_,i)=>{
      const m=state(k,i,0).oxygen?red:blue
      return bead(body,m,.097,0,0,0,12)
    })
    w.motion.push(t=>dots.forEach((m,i)=>m.position.set(...state(k,i,t).position)))
  })
  w.update()
  return w
}
