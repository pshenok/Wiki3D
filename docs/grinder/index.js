import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,cyl,tau,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,-0.14,0,8.81,5.9,0.54,0.37])
  const a=w.detail('wheel',[0,1.32,.65],[0,1.32,.65,3.32,3.32,0.51,0.38])
  const b=w.detail('table',[0,-.31,.82],[0,-.31,.82,6.2,6.2,0.51,0.38])
  const c=w.detail('drive',[0,1.15,-.95],[0,1.15,-.95,4,4,1.15,0.38])
  box(c,dark,4.93,.83,3,0,-1.69,0)
  box(c,teal,1.61,4.12,.88,0,.18,-1.17)
  box(c,teal,2.54,1.37,1.05,0,1.24,-.36)
  cyl(c,steel,.34,.62,0,1.24,.21)
  box(c,steel,5.87,.3,1.93,0,-1.13,.62)
  const wheel=group(a,null,0,1.24,.7)
  cyl(wheel,metal(0x766e82),1.09,.58,0,0,0,64)
  cyl(wheel,steel,.56,.65)
  cyl(wheel,dark,.24,.77,0,0,0,6)
  for(let j=0;j<7;j++)cyl(wheel,j?dark:copper,.058,.12,.41*sin(j*tau/7),.41*cos(j*tau/7),.33,8)
  const table=group(b,null,0,0,.7)
  box(table,teal,5.43,.46,1.64,0,-.74,0)
  box(table,brass,4.51,.29,1.41,0,-.36,0)
  for(let j=-8;j<=8;j++)box(table,dark,.042,.298,1.43,j*.245,-.36,0)
  box(table,light,3.68,.367,1,0,-.032,0)
  w.motion.push(t=>{
    wheel.rotation.z=-3.6*t
    table.position.x=1.68*sin(t*1.58)
    b.userData.anchor=[table.position.x,-.36,1.38]
  })
  return w
}
