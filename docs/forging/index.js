import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {box,cyl,steel,dark,charcoal,teal,brass} from '../gears/parts.js'
const {min,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,5.56,7.33,0.49,0.31])
  const a=w.detail('hammer',[0,.28,0],[0,.28,0,4,4,0.51,0.38])
  const b=w.detail('billet',[0,-.92,0],[0,-.92,0,3.47,3.47,0.51,0.38])
  const c=w.detail('anvil',[0,-1.96,.65],[0,-1.96,.65,4.57,4.57,0.51,0.38])
  box(c,dark,4.53,.51,2.93,0,-2.88,0)
  for(const x of [-1.66,1.66]){
    box(c,teal,.58,5.47,1.36,x,.04,0)
    box(c,steel,.29,4.66,.38,x*.786,.15,0)
    for(const y of [-2.3,2.36])cyl(c,brass,.123,.24,x,y,.719,6)
  }
  box(c,dark,4.4,.53,1.85,0,2.92,0)
  box(c,steel,2.48,.76,1.66,0,-2.23,0)
  box(c,charcoal,2.08,.379,1.81,0,-1.66,0)
  box(a,teal,2.34,.8,1.21,0,.71,0)
  box(a,steel,2.03,.32,1.53,0,.16,0)
  const rod=cyl(a,dark,.236,1,0,1.85,0,28,'y')
  for(let i=-2;i<3;i++)box(a,brass,.12,.62,.035,i*.36,.71,.615).rotation.z=-.34
  const work=cyl(b,metal(0xfd6134),.65,1,0,0,0,48,'y')
  w.motion.push(t=>{
    const q=t%3
    const h=q<1?1.37-1.68*q*q:q<1.23?-.31-.5*(q-1)/.23:q<1.7?-.81:-.81+2.18*(q-1.7)/1.3
    const thickness=min(1.16,h+1.47)
    const r=sqrt(1.16/thickness)
    work.scale.set(r,thickness,r)
    work.position.y=-1.47+thickness/2
    rod.scale.y=1.71-h
    rod.position.y=1+.5*rod.scale.y
    a.position.y=h
  })
  return w
}
