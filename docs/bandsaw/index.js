import {exhibit} from '../lib/exhibit.js'
import {group,box,bar,cyl,trim,tau,steel,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,5,7.66,0.49,0.2])
  const a=w.detail('wheels',[0,2.18,0],[0,2.18,0,3.3,3.3,0.51,0.38])
  const b=w.detail('blade',[1.2,0,0],[1.2,0,0,3.3,3.3,0.51,0.38])
  const c=w.detail('table',[.5,-.55,.6],[.5,-.55,.6,4.4,4.4,0.51,0.38])
  box(a,dark,.56,6.27,.67,-1.77,-.34,-.67)
  box(a,teal,4,.28,2.3,-.01,-3.55,-.19)
  const hubs=[-2.16,2.16].map(y=>{
    box(a,teal,2,.58,.56,-.93,y,-.64)
    const wheel=group(a,null,0,y,0)
    trim(wheel,brass,1.075,.108)
    cyl(wheel,steel,.31,.73,0,0,-.145)
    for(let i=0;i<8;i++)bar(wheel,i?teal:copper,.091,[0,0,0],[1.07*cos(i*tau/8),1.07*sin(i*tau/8),0])
    return wheel
  })
  for(const s of [-1,1]){
    box(b,steel,.06,4.32,.32,s*1.2,0,0)
    for(let i=0;i<36;i++){
      const d=i*PI/36
      box(b,steel,.06,.108,.32,1.2*cos(d),s*(2.16+1.2*sin(d)),0).rotation.z=s*d
    }
  }
  for(let z of [-1,1])box(c,steel,3.18,.24,1.03,.59,-.47,.72*z)
  box(c,dark,2.12,.24,.43,.056,-.47,0)
  box(c,teal,2.87,.214,.4,-.391,-.679,-.713)
  const teeth=Array.from({length:31},()=>box(b,charcoal,.075,.069,.078,1.2,0,.177))
  w.motion.push(t=>{
    for(const wheel of hubs)wheel.rotation.z=-t
    teeth.forEach((v,i)=>v.position.y=2.16-((4.32*i/31+t*1.2)%4.32))
  })
  return w
}
