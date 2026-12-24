import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,cyl,trim,tau,steel,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const w=exhibit([0,0.26,0,5.97,6.42,0.57,0.36])
  const a=w.detail('hot',[0,1.78,.98],[0,1.78,.98,3.39,3.39,0.51,0.38])
  const b=w.detail('cold',[0,1.8,-1.06],[0,1.8,-1.06,3.38,3.38,1.91,0.38])
  const c=w.detail('crank',[0,-1.18,.28],[0,-1.18,.28,4.52,4.52,0.51,0.38])
  const blue=metal(0x368dee)
  const parts=[1,-1].map((sign,i)=>{
    const g=i?b:a,m=i?blue:copper,z=1.007*sign
    cyl(g,m,.736,.161,0,2.48,z,42,'y')
    trim(g,m,.645,.093,0,.28,z).rotation.x=PI/2
    for(let j=0;j<14;j++){
      const q=PI*(.75+j/13)
      box(g,m,.157,2.18,.118,.64*cos(q),1.37,z+.64*sin(q)).rotation.y=-q
    }
    for(let j=0;j<4;j++){
      const r=trim(g,m,.673,.055,0,2.14+j*.137,z)
      r.rotation.x=PI/2
    }
    const piston=group(g,null,0,0,z)
    cyl(piston,steel,.548,.42,0,0,0,40,'y')
    cyl(piston,dark,.555,.062,0,.062,0,40,'y')
    const rod=group(g,null,0,0,z)
    cyl(rod,brass,.109,2.56,0,1.28,0,16,'y')
    cyl(rod,steel,.223,.37)
    const rotor=group(c,null,0,-1.295,z)
    for(const s of [-1,1])box(rotor,teal,.362,.853,.148,.267,0,s*.302)
    cyl(rotor,dark,.149,.93,.534,0,0)
    return {piston,rod,rotor}
  })
  bar(a,steel,.13,[0,2.47,1.007],[0,2.925,1.007])
  bar(b,steel,.13,[0,2.47,-1.007],[0,2.925,-1.007])
  cyl(a,dark,.154,2.01,0,2.925,0)
  for(let j=-3;j<=3;j++)cyl(b,brass,.246,.063,0,2.925,j*.123)
  const hub=group(c,null,0,-1.295,0)
  cyl(hub,steel,.218,1.43)
  for(let j=0;j<8;j++)bar(hub,dark,.105,[0,0,0],[1.39*cos(tau*j/8),1.39*sin(tau*j/8),0])
  trim(hub,teal,1.38,.166)
  w.motion.push(t=>{
    const phase=hub.rotation.z=1.84*t
    parts.forEach(({piston,rod,rotor},i)=>{
      const q=rotor.rotation.z=phase-i*PI/2
      const x=.534*cos(q),y=-1.295+.534*sin(q)
      rod.position.set(x,y,rod.position.z)
      rod.rotation.z=Math.asin(x/2.56)
      piston.position.y=y+sqrt(2.56**2-x**2)
    })
  })
  return w
}
