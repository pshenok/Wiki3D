import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bead,cyl,tau,dark,charcoal,steel,brass} from '../gears/parts.js'
const {sin,cos}=Math
const red=metal(0xd6492b),ochre=metal(0xec9c27),wood=metal(0x925535),black=metal(0x192332)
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
      w.motion.push(t=>wheel.rotation.z=-t*.782/.489)
    }
  }
}
export function create(){
  const w=exhibit([0,0.371,0,10.43,6.81,0.521,0.572])
  const a=w.detail('rack',[2.72,-0.236,0],[2.72,-0.236,0,4.28,3.5524,0.48,0.92])
  const b=w.detail('cog',[0,0.44,0],[0,0.44,0,3.42,2.8386,-0.41,0.29])
  const c=w.detail('wheels',[-1.78,-0.34,0.89],[-1.78,-0.34,0.89,4.21,3.4943,0.46,0.32])

  rail(w,c,[-1.96,1.96])
  for(const s of [-1,1]){
    box(a,ochre,8.47,.22,.127,0,-.429,.36*s)
    box(c,dark,4.719,.203,.168,0,.237,s*1.037)
  }
  const pitch=.81*tau/16
  for(let i=-13;i<=13;i++){
    const tooth=cyl(a,steel,.057,.682,0,-.34,0)
    w.motion.push(t=>tooth.position.x=i*pitch-t*.782%pitch)
  }
  const p=group(b,null,0,.47,0)
  cyl(p,red,.715,.403)
  cyl(p,black,.154,2.67)
  for(let i=0;i<16;i++){
    const q=group(p)
    q.rotation.z=(i+.5)*tau/16
    box(q,red,.147,.256,.381,0,-.783,0)
    cyl(q,brass,.044,.45,0,-.607,0)
  }
  w.motion.push(t=>p.rotation.z=-t*.782/.81)
  w.root.rotation.z=.262
  return w
}
