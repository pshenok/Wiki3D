import {group,box,bar,bead,path} from '../lib/forms.js'
import {brass,steel,dark} from '../gears/parts.js'
import {red,cyan,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// A reaction coordinate is not a clock. The profiles illustrate relative
// energy levels. The two product indicators come from an independent A ⇌ B
// model with the same multiplier on the forward and reverse rates.
const profiles=[[-.246,2.734,-.901],[-.246,1.174,.546,.992,-.901]]
const level=(k,u)=>{
  const y=profiles[k],j=u*(y.length-1),i=Math.min(y.length-2,Math.floor(j))
  return y[i]+(y[i+1]-y[i])*(.5-.5*Math.cos(Math.PI*(j-i)))
}
const point=(k,u)=>[5.556*(u-.5),level(k,u),(k?.411:-.411)*Math.sin(Math.PI*u)]
export function state(k,t){
  const age=t%15,u=1-Math.abs(1-Math.min(age/6,2))
  const multiplier=k?4:1,kf=.45*multiplier,kr=.15*multiplier
  const fraction=kf/(kf+kr)*(1-Math.exp(-(kf+kr)*age))
  return {position:point(k,u),fraction,kf,kr,u}
}

export function create(){
  const w=exhibit([-.076,.064,0,7.52,6.183,.087,.139])
  w.interval=1.5
  const direct=w.detail('direct',[-.869,2.086,-.344],[0,.978,0,6.738,4.66,.067,.126])
  const lower=w.detail('catalysed',[1.389,.997,.286],[0,.703,0,6.619,4.866,.12,.222])
  const ends=w.detail('ends',[1.247,-2.17,.236],[0,-1.182,0,6.409,3.634,.093,.127])
  const axis=arrow(ends,steel,4.001,.048)
  axis.position.set(-3.317,-.911,-.265)
  for(const y of [-.901,-.246]){
    for(let j=0;j<17;j++)bar(ends,steel,.017,[-2.771+j*.331,y,-.183],[-2.61+j*.331,y,-.183],7)
  }
  for(const [x,y] of [[-2.778,-.246],[2.778,-.901]]){
    bead(ends,brass,.15,x,y,0)
    box(ends,steel,.617,.11,.73,x,y-.173,0)
    bar(ends,dark,.074,[x,y-.196,0],[x,-1.584,0])
  }
  const board=group(ends,null,0,-2.158,0)
  box(board,dark,6.214,1.229,.367)
  const length=5.374
  for(const [k,m] of [red,cyan].entries()){
    const target=k?lower:direct
    path(target,m,u=>point(k,u),.079,132)
    const marker=bead(target,ivory,.171,0,0,0,20)
    marker.name='tracer'+k
    const row=.269-k*.538
    box(board,steel,length+.08,.269,.101,0,row,.205)
    const indicator=box(board,m,1,.204,.092,0,row,.298)
    indicator.name='amount'+k
    w.motion.push(t=>{
      const s=state(k,t)
      marker.position.set(...s.position)
      marker.visible=k===0||(s.u>.034&&s.u<.966)
      indicator.visible=s.fraction>0
      indicator.scale.x=Math.max(.0001,length*s.fraction)
      indicator.position.x=(indicator.scale.x-length)/2
    })
  }
  box(board,brass,.084,1.062,.117,length*.25,0,.439)
  w.update()
  return w
}
