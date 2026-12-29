import {box,group,bead,metal} from '../lib/forms.js'
import {brass,steel,dark} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2,clamp=x=>Math.max(0,Math.min(1,x))
function ease(x){
  const u=clamp(x)
  return u*u*(3-2*u)
}
// Replay one event. The fraction is an illustrative energy ledger.
export function state(t){
  const q=t/interval%4
  const stretch=ease(q/1.33),travel=ease((q-1.415)/1.585)
  const gap=.36+.624*stretch+1.158*travel
  const free=ease((q-1.69)/1.27)
  return {gap,stretch,travel,free,released:travel,available:1-travel}
}
export function create(){
  const w=exhibit([0,0,0,7.13,5.38,.032,.096])
  w.interval=interval
  const split=w.detail('split',[-.43,1.35,0],[0,.43,0,7.08,4.23,.14,.106])
  const free=w.detail('free',[.43,1.16,0],[0,.49,0,7.23,4.67,-.084,.138])
  const energy=w.detail('energy',[1.62,-1.99,.07],[0,-.057,0,6.73,4.98,0,.02])
  const core=metal(0x8e4462)
  const neck=bead(split,core,1,0,.41,0,24)
  neck.name='neck'
  const lobes=[]
  for(const sign of [-1,1]){
    const lump=group(split)
    lump.name=sign<0?'left':'right'
    bead(lump,core,.678,0,0,0,22)
    for(let i=0;i<26;i++){
      const y=2*(i+.5)/26-1,a=2.4*i+sign*.65,r=Math.sqrt(1-y*y)
      bead(lump,i%3?blue:red,.237,.611*r*Math.cos(a),.611*y,.611*r*Math.sin(a),12)
    }
    const neutron=bead(free,ivory,.141,0,0,0,18)
    neutron.name='neutron'
    lobes.push({lump,neutron,sign})
  }
  box(energy,dark,5.46,.636,.49,0,-1.93,0)
  const reserve=box(energy,brass,1,.354,.154,0,-1.93,.245)
  const carried=box(energy,cyan,1,.354,.154,0,-1.93,.245)
  reserve.name='available'
  carried.name='released'
  for(const x of [-2.613,2.613])box(energy,steel,.058,.502,.149,x,-1.93,.24)
  w.motion.push((t,id)=>{
    const s=state(t)
    energy.visible=!id||id==='energy'
    neck.visible=s.travel<.132
    neck.scale.set(.64,Math.max(.002,.71-.483*s.stretch-1.72*s.travel),Math.max(.002,.71-.483*s.stretch-1.72*s.travel))
    for(const {sign,lump,neutron} of lobes){
      lump.position.set(sign*s.gap,.41+sign*.218*s.travel,0)
      lump.scale.set(1.016-.095*s.stretch,1.112-.167*s.stretch,1.05-.11*s.stretch)
      lump.rotation.z=.27*sign*s.stretch+.438*s.travel
      const a=1-s.free
      neutron.position.set(sign*(s.gap*a+1.26*s.free),.41+sign*(.45+.218*s.travel*a+1.113*s.free),.2+.528*a)
    }
    split.userData.anchor=[-s.gap,1.271-.218*s.travel,0]
    free.userData.anchor=lobes[1].neutron.position.toArray()
    for(const [p,amount,sign] of [[reserve,s.available,-1],[carried,s.released,1]]){
      p.visible=amount>1e-7
      p.scale.x=Math.max(1e-7,5.11*amount)
      p.position.x=sign*(2.555-p.scale.x/2)
    }
  })
  w.update()
  return w
}
