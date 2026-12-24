import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,steel,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0.12,0,9.71,5.81,0.45,0.31])
  const a=w.detail('ram',[-1,1.53,.1],[-1,1.53,.1,5,5,0.51,0.38])
  const b=w.detail('tool',[1.52,.71,.2],[1.52,.71,.2,4.4,4.4,0.51,0.38])
  const c=w.detail('work',[1.68,-.53,.57],[1.68,-.53,.57,4.67,4.67,0.51,0.38])
  box(c,dark,7.5,.4,2.88,0,-1.78,0)
  box(a,teal,2.93,2.68,2.01,-2.019,-.22,0)
  box(a,dark,3.46,.36,2.26,-2,1.03,0)
  for(let i=0;i<6;i++)box(a,dark,1.26,.067,.056,-2.4,.49-.19*i,1.02)
  cyl(a,steel,.45,.15,-1.18,-.88,1.06)
  cyl(a,brass,.169,.24,-1.18,-.88,1.14,6)
  const slide=group(a)
  box(slide,steel,5.08,.77,1.47,-.95,1.59,0)
  box(slide,teal,5.14,.21,1.48,-.95,2.08,0)
  box(b,teal,.56,1.31,1.08,0,1.52,0)
  cyl(b,brass,.314,1.19,0,1.41,0)
  box(b,dark,.28,.99,.33,.09,.73,0)
  box(b,copper,.26,.22,.26,.146,.184,0).rotation.z=.273
  box(c,teal,2.85,.72,1.89,1.47,-1.23,0)
  box(c,steel,3.37,.33,2.29,1.47,-.69,0)
  box(c,brass,1.94,.575,1.29,1.74,-.23,0)
  for(const s of [-1,1])box(c,dark,.84,.42,.24,1.66,-.307,s*.767)
  w.motion.push(t=>{
    const u=t%3
    const phase=u<2?u*.5:3-u
    const x=1.53-1.26*cos(PI*phase)
    slide.position.x=x-1.53
    b.position.set(x,u<2?0:.14*sin(PI*phase),0)
    b.userData.anchor=[.13,.4,.15]
  })
  return w
}
