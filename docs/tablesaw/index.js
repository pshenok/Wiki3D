import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,tau,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
const {sin}=Math
export function create(){
  const w=exhibit([0,-1.01,0,7.99,6.21,0.6,0.52])
  const a=w.detail('blade',[0,.44,0],[0,.44,0,3.24,3.24,.26,0.38])
  const b=w.detail('guide',[0,.24,-1.02],[0,.24,-1.02,5,5,0.51,0.38])
  const c=w.detail('stand',[0,-1.2,1.32],[0,-1.2,1.32,5,5,0.51,0.38])
  for(const sign of [-1,1]){
    box(c,steel,6,.26,1.97,0,-.13,sign*1.09)
    box(c,dark,1.69,.26,.22,sign*2.155,-.13,0)
    box(c,teal,5.66,.37,.18,0,-.4,sign*2)
    for(const z of [-1,1])box(c,steel,.42,2.16,.42,2.48*sign,-1.29,z*1.55)
    box(c,teal,.42,.52,3.29,2.48*sign,-1.75,0)
  }
  const rotor=group(a,null,0,-.67,0)
  cyl(rotor,light,1.32,.1,0,0,0,64)
  cyl(rotor,dark,.41,.68)
  cyl(rotor,steel,.19,2.83)
  for(let j=0;j<30;j++){
    const tooth=group(rotor)
    tooth.rotation.z=j*tau/30
    box(tooth,steel,.16,.19,.13,0,1.35,0).rotation.z=.32
    if(j%5===0)cyl(tooth,dark,.084,.122,0,.92,0)
  }
  const rail=group(b)
  box(rail,brass,6.22,.47,.26,0,.246,0)
  box(rail,dark,.31,.84,.49,3.144,.076,0)
  cyl(rail,copper,.15,.54,3.35,-.08,0,16,'x')
  w.motion.push(t=>{
    rotor.rotation.z=2.7*t
    rail.position.z=-1.12+.52*sin(t*.83)
    b.userData.anchor=[0,.28,rail.position.z]
  })
  return w
}
