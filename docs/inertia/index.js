import {exhibit} from '../lib/exhibit.js'
import {box,group,bead,tau} from '../lib/forms.js'
import {cyl,brass,steel,dark,teal} from '../gears/parts.js'
import {base,blue,ivory} from '../lib/kinetics.js'
const {sin,cos,min,floor}=Math
// Integrate angular velocity over one radial cycle. The base has unit
// moment of inertia. Each slider is treated as a point of unit mass.
export const radius=t=>1.68+.91*cos(t)
export const speed=t=>4.3/(1+2*radius(t)**2)
const n=1024,step=tau/n,angles=[0]
for(let i=0;i<n;i++)angles.push(angles[i]+step*speed((i+.5)*step))
export function phase(t){
  const u=(t%tau)/step,j=min(n-1,floor(u))
  return floor(t/tau)*angles[n]+angles[j]+(angles[j+1]-angles[j])*(u-j)
}
export function create(){
  const w=exhibit([0,.43,0,7.43,6.29,.49,.72])
  const axis=w.detail('axis',[0,-.36,.36],[0,0,0,3.68,3.48,.44,.24])
  const rail=w.detail('spin',[1.8,.2,0],[0,.2,0,7.05,6.49,.28,1.16])
  const masses=w.detail('sliders',[-1,.74,0],[0,.18,0,6.55,5.48,.42,.64])
  cyl(axis,dark,1.43,.26,0,-.96,0,48,'y')
  cyl(axis,steel,.33,1.73,0,-.14,0,32,'y')
  cyl(rail,teal,.87,.31,0,.052,0,48,'y')
  box(rail,steel,6.25,.207,.341,0,.36,0)
  cyl(rail,brass,.347,.27,0,.56,0,28,'y')
  const sliders=[-1,1].map(s=>{
    const g=group(masses)
    cylinder(g,s===1?brass:blue)
    return g
  })
  function cylinder(g,m){
    cyl(g,m,.443,.91,0,.451,0,40,'y')
    cyl(g,ivory,.339,.038,0,.92,0,32,'y')
  }
  for(let j=0;j<24;j++)bead(axis,j%6?teal:brass,.063,3.24*cos(tau*j/24),-.074,3.24*sin(tau*j/24))
  w.motion.push(t=>{
    rail.rotation.y=masses.rotation.y=phase(t)
    sliders[0].position.x=-radius(t)
    sliders[1].position.x=radius(t)
    masses.userData.anchor=[-radius(t),.93,0]
  })
  return w
}
