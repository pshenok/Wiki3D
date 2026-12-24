import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,cyl,steel,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const w=exhibit([0,0.07,0,8.74,6.93,0.42,0.29])
  const a=w.detail('steam',[-3,-.8,0],[-3,-.8,0,4.33,4.33,0.51,0.38])
  const b=w.detail('beam',[0,1.57,0],[0,1.57,0,6.6,6.6,0.51,0.38])
  const c=w.detail('pump',[3,-.72,0],[3,-.72,0,4.27,4.27,0.51,0.38])
  box(b,dark,7.92,.446,2.66,0,-2.54,0)
  for(let z of [-.52,.52]){
    cyl(b,teal,.36,3.94,0,-.4,z,24,'y',.22)
    box(b,steel,.874,.24,.854,0,1.385,z)
  }
  const rocker=group(b,null,0,1.68,0)
  box(rocker,teal,6.44,.377,.529)
  for(let s of [-1,1]){
    bar(rocker,teal,.116,[0,.47,0],[3*s,.104,0])
    cyl(rocker,brass,.209,.724,3*s,0,0)
  }
  cyl(rocker,steel,.365,1.56)
  cyl(rocker,dark,.166,1.64)
  const ends=[a,c].map((g,i)=>{
    const x=i?3:-3,mat=i?teal:copper,r=i?.57:.767
    cyl(g,steel,r+.084,.231,x,-2.19,0,32,'y')
    cyl(g,mat,r+.066,.151,x,.196,0,32,'y')
    for(let j=0;j<16;j++){
      const q=PI*(.68+j/15)
      box(g,mat,.17,2.32,.177,x+r*cos(q),-1.01,r*sin(q)).rotation.y=-q
    }
    const piston=group(g,null,x,0,0)
    cyl(piston,steel,r-.1,.31,0,0,0,36,'y')
    cyl(piston,brass,.098,1.69,0,.845,0,18,'y')
    cyl(piston,dark,.156,.46,0,1.69,0)
    const eye=group(g)
    cyl(eye,steel,.089,.903,0,-.451,0,14,'y')
    return {eye,piston,x}
  })
  cyl(c,metal(0x58a9f1),.22,1.52,2.25,-1.82,0,32,'x')
  w.motion.push(t=>{
    const angle=rocker.rotation.z=.243*sin(1.61*t)
    for(const {eye,piston,x} of ends){
      const dx=x*(1-cos(angle)),y=1.68+x*sin(angle)
      eye.position.set(x-dx,y,0)
      eye.rotation.z=Math.asin(dx/.903)
      piston.position.y=y-sqrt(.903**2-dx*dx)-1.69
    }
  })
  return w
}
