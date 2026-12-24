import {T,group,surface,tau,collection,metal} from '../lib/forms.js'
import {brass,trim} from '../gears/parts.js'
import {red,ivory} from '../lib/kinetics.js'
const {PI,sin,cos,sqrt}=Math
export const bore=R=>sqrt(R*R-.81)
export function create(){
  return collection([['thin',1.02],['middle',1.29],['wide',1.59]],(g,R)=>{
    const r=bore(R)
    const outer=metal(0x209adb),inner=metal(0x139b8f)
    outer.side=inner.side=T.DoubleSide
    const p=(u,y,d)=>[d*cos(tau*u),y,d*sin(tau*u)]
    surface(g,outer,(u,v)=>{const y=1.8*v-.9;return p(1-u,y,sqrt(R*R-y*y))},72,24)
    surface(g,inner,(u,v)=>p(u,1.8*v-.9,r),72,1)
    for(const y of [-.9,.9])trim(g,brass,r,.033,0,y,0).rotation.x=PI/2
    const mark=group(g)
    trim(mark,ivory,r,.024).rotation.x=PI/2
    const circle=trim(mark,red,1,.025)
    circle.rotation.x=PI/2
    return t=>{
      const y=.82*sin(t)
      g.rotation.set(.57+.34*sin(t*.49),.35,0)
      mark.position.y=y
      circle.scale.setScalar(sqrt(R*R-y*y))
    }
  },3.66)
}
