import {exhibit} from '../lib/exhibit.js'
import {path} from '../lib/forms.js'
import {group,cyl,bead,tau,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0.05,0,7.71,5.72,0.65,0.45])
  const a=w.detail('drum',[0,1.16,0],[0,1.16,0,4.26,4.26,0.51,0.38])
  const b=w.detail('rope',[0,0,1.18],[0,0,1.18,4,4,0.51,0.38])
  const c=w.detail('pull',[2.32,-1.04,1.145],[2.32,-1.04,1.145,4.25,4.25,0.51,0.38])
  cyl(a,dark,1.126,2.64,0,0,0,56,'y')
  for(let s of [-1,1]){
    cyl(a,teal,1.416,.28,0,1.414*s,0,48,'y')
    cyl(a,steel,1.24,.135,0,1.6*s,0,48,'y')
  }
  for(let i=0;i<8;i++)cyl(a,brass,.086,.106,.95*sin(i*tau/8),1.69,.95*cos(i*tau/8),6,'y')
  cyl(a,dark,.49,.208,0,1.75,0,6,'y')
  const wrap=u=>[1.215*sin(2*tau*u),1.009-2.018*u,1.215*cos(2*tau*u)]
  path(b,brass,wrap,.097,186)
  for(let s of [-1,1]){
    cyl(c,brass,.097,3.216,1.608*s,-1.009*s,1.215,14,'x')
    const arrow=group(c,null,3.17*s,-1.009*s,1.215)
    arrow.rotation.z=-s*PI/2
    cyl(arrow,s===1?copper:teal,.226,.537,0,.161,0,26,'y',0)
  }
  const marker=bead(b,light,.137)
  w.motion.push(t=>{
    marker.position.set(...wrap(t%6/6))
    b.userData.anchor=marker.position.toArray()
  })
  return w
}
