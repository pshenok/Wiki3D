import {group,bar,bead,box,sky,frosted} from '../lib/forms.js'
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

// Pressure in units of the pure solvent vapor pressure.
export function state(k){
  const solute=2*k,solvent=8-solute
  const fraction=solvent/(solvent+solute)
  return {solvent,solute,pressure:fraction,vapor:4*fraction}
}
export function create(){
  const w=exhibit([0,.23,0,6.85,4.58,.05,.09])
  const ids=['pure','dilute','rich']
  ids.forEach((id,k)=>{
    const x=(k-1)*2.31,s=state(k)
    const p=w.detail(id,[x,k===1?-1.65:2.16,.3],[k===2?0:-1.12,.22,0,k===2?6.96:4.63,4.56,.035,.08])
    const g=jar(p,x,s.pressure,4)
    box(g,frosted(sky,.32),1.77,1.14,1.37,0,-.64,0)
    const liquid=group(g),gas=group(g)
    liquid.name='liquid'
    gas.name='vapor'
    const order=[0,6,3,5]
    for(let i=0;i<8;i++){
      const guest=order.slice(0,s.solute).includes(i)
      const m=bead(liquid,guest?red:blue,.161,0,0,0,16)
      m.name=guest?'solute':'solvent'
      const x=(i%4-1.5)*.42,y=i<4?-.89:-.4
      w.motion.push(t=>m.position.set(x+.031*Math.cos(2*t+i),
        y+.042*Math.sin(t*3+2.4*i),.23*Math.cos(i*3+.82*t)))
    }
    for(let i=0;i<s.vapor;i++){
      const m=bead(gas,blue,.092,0,0,0,14)
      m.name='solvent'
      w.motion.push(t=>m.position.set((i-(s.vapor-1)/2)*.415+.093*Math.sin(t*2.3+i),
        .08+bounce(t*1.1+.2+.48*i),.43*Math.sin(t+i*2.4)))
    }
  })
  w.update()
  return w
}
