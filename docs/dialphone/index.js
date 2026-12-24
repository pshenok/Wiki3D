import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,bead,trim,plate,circle,paint,steel,charcoal,light,brass,tau} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([-.15,1.26,0,7.1,5.93,.38,.61])
  const d=w.detail('dial',[0,1.61,.73],[0,1.54,.55,3.98,3.51,.15,.98])
  const s=w.detail('stop',[1.326,1.99,1.311],[1.22,1.61,1.23,2.08,2.13,.72,.78])
  const h=w.detail('handset',[0,3.07,-1.02],[0,2.91,-1.03,6.96,2.87,.36,.32])
  const red=paint(0xb72e36,.19),wine=paint(0x651927,.23)
  const body=new T.Shape()
  body.moveTo(-2.54,0).lineTo(2.54,0).lineTo(2.54,.66).lineTo(2.12,1.3)
  body.lineTo(-2.12,1.3).lineTo(-2.54,.66).closePath()
  plate(w.root,red,body,4.17,0,0,0,.139)
  box(w.root,wine,5.29,.144,4.25,0,-.117,0)
  for(const x of [-1.39,1.39]){
    box(w.root,wine,.407,1.171,1.27,x,1.953,-1.054)
    for(const z of [-1.57,-.53])bead(w.root,red,.265,x,2.525,z)
  }
  const base=group(w.root,null,0,1.546,.534)
  base.rotation.x=-Math.PI/2
  cyl(base,charcoal,1.504,.224)
  trim(base,brass,1.453,.04,0,0,.093)
  const sh=new T.Shape()
  sh.absarc(0,0,1.366,0,tau,false)
  for(let i=0;i<10;i++){
    const hole=new T.Path(),a=.472+i*tau/12
    hole.absarc(1.018*Math.cos(a),1.018*Math.sin(a),.199,0,tau,true)
    sh.holes.push(hole)
  }
  const wheel=plate(d,steel,sh,.113,0,1.746,.534)
  wheel.rotation.order='YXZ'
  wheel.rotation.x=-Math.PI/2
  cyl(base,wine,.668,.329,0,0,.164)
  cyl(base,light,.539,.074,0,0,.328)
  trim(base,brass,.596,.032,0,0,.352)
  box(s,brass,.692,.163,.236,1.157,1.988,1.219).rotation.y=-.531
  cyl(s,brass,.107,.566,1.461,1.769,1.391,24,'y')
  path(h,red,u=>[5.295*(u-.5),2.682+.485*Math.sin(Math.PI*u),-1.05],.364,37)
  for(const x of [-2.39,2.39]){
    cyl(h,red,.754,.739,x,2.573,-1.054,32,'y',.427)
    cyl(h,wine,.761,.163,x,2.161,-1.054,32,'y')
    circle(9,.467,(a,b)=>cyl(h,charcoal,.072,.065,x+a,2.069,b-1.054,9,'y'))
  }
  path(h,charcoal,u=>[-2.71-.683*Math.sin(u*Math.PI)+.115*Math.cos(11*tau*u),2.56-1.866*u,-1.05+.124*Math.sin(11*tau*u)],.058,181)
  w.motion.push(t=>wheel.rotation.y=-1.555*(1-Math.cos(1.98*t)))
  w.update(0)
  return w
}
