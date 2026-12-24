import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,bead,plate,cyl,tau,dark,charcoal,copper,steel,brass} from '../gears/parts.js'
const {sin,cos}=Math
const red=metal(0xd6492b),maroon=metal(0x8c3020),wood=metal(0x925535)
function profile(p,m,d,xy,z=0){
  const shape=new T.Shape(xy.map(k=>new T.Vector2(...k)))
  return plate(p,m,shape,d,0,0,z,.012)
}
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
  const w=exhibit([0,0.981,0,10.02,6.06,0.426,0.566])
  const a=w.detail('box',[0,1.9,0.967],[0,1.9,0.967,6.39,5.3037,0.46,0.32])
  const b=w.detail('slope',[0.92,0.68,0.97],[0.92,0.68,0.97,3.82,3.1706,0.57,0.017])
  const c=w.detail('gates',[0,0.015,0.564],[0,0.015,0.564,4.01,3.3283,0.47,-0.33])

  rail(w,a,[-2.95,-2.11,2.11,2.95])
  for(const s of [-1,1]){
    box(a,maroon,6.91,1.495,.093,0,1.973,s*1.103)
    box(a,maroon,.136,1.495,2.25,s*3.414,1.973,0)
    for(let i=-6;i<=6;i++)box(a,copper,.067,1.54,.091,i*.54,1.973,s*1.168)
    profile(b,red,2.14,[[0,1.24],[s*3.37,1.24],[s*1.709,.16],[s*.367,.16]])
    const gate=group(c,null,s*1.68,.174,0)
    box(gate,steel,1.34,.148,2.19,-s*.671,0,0)
    w.motion.push(t=>gate.rotation.z=s*.45*(1+sin(t*1.844)))
  }
  return w
}
