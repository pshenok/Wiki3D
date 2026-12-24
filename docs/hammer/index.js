import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {box,cyl,plate,paint,steel,dark,light,teal,brass} from '../gears/parts.js'

export function create(){
  const w=exhibit([0,-1.75,0,4,6.1,.42,.37])
  const f=w.detail('face',[-1.48,0,0],[-1,0,0,2.1,1.9,-1,.4])
  const c=w.detail('claw',[1.35,.03,.19],[1,0,0,2.5,1.9,.84,1])
  const h=w.detail('handle',[0,-3.2,.24],[0,-2.7,0,2.5,4.8,.5,.21])
  box(f,steel,.94,.93,.84,0,0,0)
  cyl(f,steel,.43,.64,-.77,0,0,32,'x',.33)
  cyl(f,steel,.52,.36,-1.25,0,0,32,'x',.43)
  cyl(f,light,.483,.07,-1.462,0,0,32,'x',.52)
  for(const s of [-1,1]){
    const sh=new T.Shape()
    sh.moveTo(.4,.46).quadraticCurveTo(1.51,.5,2,-.48).lineTo(1.97,-.54)
    sh.quadraticCurveTo(1.2,.02,.41,-.22).closePath()
    plate(c,steel,sh,.34,0,0,.135*s).rotation.y=-s*.105
  }
  const oak=paint(0xc67a35,.09)
  cyl(h,oak,.28,3.55,0,-1.27,0,28,'y',.384).scale.z=.83
  box(h,dark,.46,.06,.072,0,.51,0)
  cyl(h,dark,.41,2.08,0,-3.51,0,28,'y',.327).scale.z=.82
  for(let i=0;i<10;i++)cyl(h,i===9||!i?brass:teal,.417-i*.009,.066,0,-4.49+i*.218,0,28,'y').scale.z=.83
  w.motion.push(t=>w.root.rotation.y=.37*Math.sin(t))
  w.update(0)
  return w
}
