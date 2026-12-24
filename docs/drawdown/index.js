import {bar,bead,box,metal} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass,cyl} from '../gears/parts.js'
import {cyan} from '../lib/kinetics.js'
import {rim,bed,sea} from '../lib/survey.js'
const {min,max,exp,hypot}=Math
export const level=(r,u)=>.63-1.96*u*exp(-.49*r*r)
export function create(){
  const w=exhibit([0,0,0,8.8,6.57,.31,.51])
  const well=w.detail('pump',[0,1.88,0],[0,0,0,5.53,5.46,.75,.25])
  const basin=w.detail('cone',[-1.27,-.31,.77],[0,-.45,0,7.95,5.67,.27,.73])
  const nearby=w.detail('neighbor',[1.41,.95,.69],[1.43,.36,.73,4.49,4.78,.32,.34])
  cyl(basin,bed,3.41,.42,0,-1.92,0,80,'y')
  const columns=[],saturated=metal(0x155778)
  // A vertical section through the well shows the saturated material.
  for(let j=-40;j<=40;j++){
    const x=j*3.33/40
    columns.push(box(basin,saturated,.084,1,.1,x,0,-.19))
  }
  const rings=[]
  for(let i=1;i<=41;i++)rings.push(rim(basin,i%6?sea:cyan,0,0,0,3.39*i/41,3.39*i/41,.078))
  for(const [g,x,z,bottom] of [[well,0,0,-1.61],[nearby,1.41,.69,-.57]]){
    for(const s of [-1,1])bar(g,steel,.062,[x+.16*s,bottom,z],[x+.16*s,1.89,z])
    cyl(g,brass,.254,.17,x,1.91,z,24,'y')
    const tube=cyl(g,cyan,.126,1,x,0,z,20,'y')
    w.motion.push(t=>{
      const y=level(hypot(x,z),min(1,(t%7)*.24))
      tube.scale.y=max(.01,y-bottom)
      tube.position.y=bottom+tube.scale.y/2
    })
  }
  bar(well,brass,.115,[0,1.91,0],[-1.14,1.91,0])
  for(let i=0;i<10;i++){
    const dot=bead(well,cyan,.077)
    w.motion.push(t=>{const u=(t*1.55+i*.1)%1;dot.position.set(-1.15-u,1.92-1.74*u*u,0)})
  }
  w.motion.push(t=>columns.forEach(p=>{
    const y=level(p.position.x,min(1,(t%7)*.24))
    p.scale.y=1.71+y
    p.position.y=(y-1.71)/2
  }))
  w.motion.push(t=>rings.forEach((q,i)=>{
    const y=level((i+.5)*3.39/41,min(1,(t%7)*.24))
    q.position.y=y
  }))
  return w
}
