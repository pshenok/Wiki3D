import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,bead,cyl,tau,dark,charcoal,steel,brass} from '../gears/parts.js'
const {sin,cos}=Math
const red=metal(0xd6492b),glass=metal(0x153854),cream=metal(0xffdfa1),ochre=metal(0xec9c27),maroon=metal(0x8c3020),wood=metal(0x925535),green=metal(0x237943),black=metal(0x192332)
function rail(w,p,axles,y=0){
  for(const s of [-1,1])box(p,steel,8.44,.134,.132,0,y-.55,s*.881)
  for(let i=-6;i<=6;i++)box(p,wood,.221,.114,2.82,i*.648,y-.67,0)
  for(const x of axles){
    cyl(p,dark,.105,2.11,x,y,0)
    for(const s of [-1,1]){
      const wheel=group(p,null,x,y,s*.88)
      cyl(wheel,steel,.489,.211)
      cyl(wheel,dark,.531,.045,0,0,-s*.124)
      cyl(wheel,charcoal,.37,.234)
      cyl(wheel,brass,.127,.259)
      for(let i=0;i<6;i++)bead(wheel,steel,.041,.284*cos(i*tau/6),.284*sin(i*tau/6),s*.111,8)
      w.motion.push(t=>wheel.rotation.z=-t*1.6)
    }
  }
}
export function create(){
  const w=exhibit([0,0.91,0,9.81,6,0.41,0.263])
  const a=w.detail('car',[-0.84,1.5,1.06],[-0.84,1.5,1.06,4.91,4.0753,0.46,0.32])
  const b=w.detail('grip',[0.841,0.132,0.07],[0.841,0.132,0.07,3.8,3.154,0.43,0.05])
  const c=w.detail('cable',[2.75,-0.62,0],[2.75,-0.62,0,4.95,4.1085,0.28,0.69])

  rail(w,a,[-1.92,1.92])
  box(a,maroon,6,.221,2.284,0,.621,0)
  box(a,cream,2.89,1.736,2.19,-1.15,1.59,0)
  for(const s of [-1,1]){
    box(a,maroon,2.94,.646,.092,-1.15,1.075,s*1.104)
    for(let i=0;i<4;i++)box(a,glass,.552,.891,.056,-2.21+i*.714,1.876,s*1.1)
    for(let i=0;i<4;i++)bar(a,brass,.049,[.49+i*.727,.74,s*1.072],[.49+i*.727,2.51,s*1.072])
    box(a,wood,2.19,.096,.488,1.56,1.14,s*.71)
  }
  box(a,green,6.366,.15,2.596,0,2.53,0)
  box(a,green,5.76,.153,1.25,0,2.698,0)
  bar(b,brass,.093,[.88,.71,0],[1.42,1.99,0])
  bead(b,black,.147,1.42,1.99,0)
  box(b,dark,.36,1.19,.157,.88,.12,0)
  for(const s of [-1,1]){
    const jaw=box(b,ochre,.846,.373,.137,.88,-.557,0)
    w.motion.push(t=>jaw.position.z=s*(.173+.314*(.5+.5*sin(t*1.9))))
  }
  cyl(c,steel,.096,8.74,0,-.554,0,16,'x')
  for(let i=0;i<18;i++){
    const band=cyl(c,red,.109,.144,0,-.554,0,16,'x')
    w.motion.push(t=>band.position.x=-4.34+(i*.49+t*1.38)%8.77)
  }
  return w
}
