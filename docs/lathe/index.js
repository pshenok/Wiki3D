import {exhibit} from '../lib/exhibit.js'
import {group,box,bar,cyl,trim,tau,steel,light,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
const {sin}=Math
export function create(){
  const w=exhibit([0,-0.02,0,8.2,5.25,0.43,0.33])
  const a=w.detail('chuck',[-2,.57,.36],[-2,.57,.36,3.5,3.5,.86,0.38])
  const b=w.detail('tool',[0,.56,1],[0,.56,1,4,4,.4,0.38])
  const c=w.detail('bed',[0,-.86,.6],[0,-.86,.6,6.3,6.3,0.51,0.38])
  box(c,dark,7.3,.45,2,0,-1.23,0)
  for(const s of [-1,1]){
    box(c,teal,.96,.6,1.78,s*2.87,-1.71,0)
    box(c,steel,7.12,.23,.28,0,-.9,.58*s)
  }
  box(a,teal,1.23,2.53,1.94,-2.93,.49,0)
  box(a,dark,1.3,.14,2,-2.93,1.78,0)
  for(let i=0;i<3;i++)cyl(a,[brass,light,copper][i],.115,.15,-3.28+.35*i,1.23,1)
  const rotor=group(a,null,-1.99,.64,0)
  cyl(rotor,steel,1.03,.62,0,0,0,52,'x')
  cyl(rotor,dark,.85,.04,.31,0,0,52,'x')
  for(let i=0;i<3;i++){
    const j=group(rotor)
    j.rotation.x=i*tau/3
    box(j,steel,.34,.53,.26,.47,.655,0)
    cyl(j,charcoal,.075,.06,.64,.76,0,6,'x')
  }
  cyl(rotor,brass,.39,4.13,2.34,0,0,48,'x')
  cyl(rotor,copper,.4,.11,.87,0,0,48,'x')
  cyl(c,steel,.018,.63,2.7,.64,0,24,'x',.35)
  box(c,teal,.81,2.02,1.16,3,.236,0)
  const slide=group(b)
  box(slide,steel,1.31,.33,2.33,0,-.62,.28)
  box(slide,dark,.92,.8,.68,0,-.11,1.13)
  box(slide,teal,.85,.7,.71,0,.59,1.15)
  for(let x of [-.26,.26])cyl(slide,light,.109,.125,x,1,1.15,6,'y')
  box(slide,copper,.205,.18,.59,0,.62,.686)
  trim(slide,brass,.33,.061,0,-.67,1.62)
  bar(slide,brass,.054,[-.33,-.67,1.62],[.33,-.67,1.62])
  cyl(slide,steel,.09,.59,0,-.67,1.46)
  w.motion.push(t=>{
    rotor.rotation.x=-3*t
    slide.position.x=.45+1.38*sin(t)
    b.userData.anchor=[slide.position.x,.64,.55]
  })
  return w
}
