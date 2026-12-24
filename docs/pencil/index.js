import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,mesh,box,cyl,paint,steel,dark,charcoal,light,teal,brass,tau} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([-.14,0,0,8.89,2.21,-.306,.276])
  const b=w.detail('button',[-3.428,0,0],[-2.327,0,0,4.793,2.169,-.436,.387])
  const c=w.detail('chuck',[1.314,.23,0],[1.47,0,0,3.215,1.908,.19,.27])
  const l=w.detail('lead',[3.32,0,0],[2.86,0,0,3.166,1.91,.29,.346])
  const rod=(p,m,r,d,x,n=40,end=r)=>cyl(p,m,r,d,x,0,0,n,'x',end)
  const half=(p,x,len,r,m)=>{
    const body=mesh(p,m,new T.CylinderGeometry(r,r,len,36,1,true,Math.PI/2,Math.PI),x,0,0)
    body.rotation.z=-Math.PI/2
    m.side=T.DoubleSide
    for(let j of [-1,1])box(p,m,len,.103,.084,x,r*j,0)
  }
  half(w.root,-.623,5.568,.686,paint(0x196288))
  for(const x of [-3.37,2.126])rod(w.root,dark,.744,.176,x)
  rod(b,teal,.463,.953,-3.937)
  rod(b,brass,.505,.161,-4.335)
  rod(b,steel,.272,4.333,-1.427)
  rod(b,brass,.5,.097,-1.91)
  rod(w.root,brass,.5,.097,-.355)
  const spring=group(w.root,null,-.414)
  path(spring,light,u=>[-1.436*u,.423*Math.sin(tau*6*u),.423*Math.cos(tau*6*u)],.051,126)
  half(c,1.039,.498,.428,paint(0xed792d))
  const jaws=group(c)
  for(const s of [-1,1]){
    const g=group(jaws)
    box(g,brass,.882,.205,.322,1.051,s*.216,0)
    box(g,brass,.218,.264,.369,1.41,s*.238,0)
  }
  rod(l,steel,.722,1.029,2.693,36,.19)
  rod(l,brass,.197,.282,3.309)
  const tip=rod(l,charcoal,.091,3.031,2.264)
  w.motion.push(t=>{
    const u=t%4
    const forward=.374*Math.min(1,u,Math.max(0,3-u))
    const open=.183*Math.max(0,Math.min(1,(u-1)*5,(3-u)*5))
    b.position.x=jaws.position.x=forward
    spring.scale.x=1-forward/1.436
    jaws.children.forEach((g,i)=>g.position.y=i?open:-open)
    tip.position.x=2.264+.374*Math.min(1,u)
  })
  w.update(0)
  return w
}
