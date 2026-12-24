import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,tau,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,8.03,5.43,0.39,0.43])
  const a=w.detail('rolls',[0,1.15,.61],[0,1.15,.61,4.88,4.88,0.51,0.38])
  const b=w.detail('inlet',[-2,.26,0],[-2,.26,0,4,4,0.51,0.38])
  const c=w.detail('output',[2,.17,0],[2,.17,0,4,4,0.51,0.38])
  const rotors=[1,-1].map(s=>{
    const rotor=group(a,null,0,1.22*s,0)
    cyl(rotor,steel,1.07,2.44,0,0,0,64)
    cyl(rotor,dark,.638,2.51)
    cyl(rotor,teal,.384,3.44)
    for(let j=0;j<6;j++)cyl(rotor,j?light:brass,.075,.15,.501*cos(j*tau/6),.501*sin(j*tau/6),1.25,6)
    return rotor
  })
  box(b,copper,3.303,.57,1.89,-2.172,0,0)
  for(let i=0;i<24;i++){
    const x=-.52*(1-(i+.5)/24)
    box(b,copper,.023,2*(1.22-sqrt(1.07**2-x*x)),1.89,x,0,0)
  }
  box(c,brass,3.8,.3,1.89,1.9,0,0)
  const marks=[]
  for(const side of [-1,1]){
    const g=side<0?b:c
    for(let j=0;j<(side<0?8:4);j++){
      const line=box(g,dark,.042,.035,1.94,side,side<0?.278:.145,0)
      marks.push(t=>{
        line.position.x=side<0?-3.8+(j*.4+t*.65)%3.2:.025+(j*.76+t*1.235)%3.04
      })
    }
  }
  w.motion.push(t=>{
    rotors[0].rotation.z=.89*t
    rotors[1].rotation.z=-.89*t
    marks.forEach(f=>f(t))
  })
  return w
}
