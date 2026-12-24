import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,group,mesh,cyl,bead,trim,plate,circle,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,0,0,5.3,5.64,.24,.36])
  const rotor=w.detail('cups',[0,1.57,0],[0,1.54,0,5.04,4.2,.47,.73])
  const vane=w.detail('vane',[1.6,-.32,0],[0,-.32,0,5,2.8,.18,.22])
  const mast=w.detail('spindle',[0,.735,.3],[0,.7,0,2.8,2.49,-.6,.2])
  cyl(mast,steel,.13,3.65,0,-.36,0,30,'y')
  cyl(mast,teal,.39,1.03,0,.73,0,32,'y')
  for(const h of [.24,1.22,-.2,-.5])cyl(mast,dark,.42,.072,0,h,0,32,'y')
  cyl(mast,steel,.62,.166,0,-2.2,0,32,'y')
  circle(6,.48,(x,z)=>cyl(mast,dark,.068,.1,x,-2.1,z,6,'y'))
  const inner=paint(0x175378)
  circle(3,1.77,(x,z,a)=>{
    const arm=group(rotor,null,x,1.57,z)
    arm.rotation.y=-a
    cyl(arm,steel,.05,1.4,-.873,0,0,12,'x')
    for(const [r,m] of [[.55,light],[.518,inner]]){
      const cup=mesh(arm,m,new T.SphereGeometry(r,28,14,0,Math.PI))
      if(m===inner)cup.scale.x=-1
    }
    trim(arm,brass,.54,.039)
  })
  cyl(rotor,dark,.263,.38,0,1.57,0,32,'y')
  bead(rotor,brass,.238,0,1.73,0)
  cyl(vane,brass,.265,.35,0,-.35,0,24,'y')
  cyl(vane,steel,.074,3.95,0,-.35,0,16,'x')
  cyl(vane,copper,0,.58,-1.97,-.35,0,24,'x',.256)
  const fin=new T.Shape()
  fin.moveTo(.94,-.35)
  fin.lineTo(2.03,.24)
  fin.lineTo(1.88,-.35)
  fin.lineTo(2.03,-.94)
  fin.closePath()
  plate(vane,brass,fin,.078)
  w.motion.push(t=>{
    rotor.rotation.y=1.64*t+.45*Math.sin(t)
    vane.rotation.y=.34*Math.sin(.71*t)
  })
  return w
}
