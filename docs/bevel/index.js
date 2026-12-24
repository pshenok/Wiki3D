import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {box,cyl,bead,plate,paint,steel,dark,light,brass,copper} from '../gears/parts.js'

export function create(){
  const w=exhibit([1.72,1.1,0,6.88,5.95,.25,.24])
  const s=w.detail('stock',[3.45,0,.16],[2,0,0,5.5,2,.26,.32])
  const b=w.detail('blade',[1.83,0,.26],[.7,1.7,0,5.55,5,.15,.14])
  const k=w.detail('lock',[0,0,.58],[0,0,0,2.4,2,.72,.45])
  box(s,paint(0x9f481e,.1),4.85,.82,.39,2,0,0)
  for(const x of [0,4.12]){
    box(s,brass,.77,.848,.416,x,0,0)
    cyl(s,dark,.12,.458,x,0,0)
    cyl(s,light,.064,.47,x,0,0)
  }
  for(const y of [-.279,.279])box(s,copper,3.36,.049,.03,2.059,y,.191)
  const shape=new T.Shape()
  shape.moveTo(-1.2,-.34).lineTo(3.24,-.34).lineTo(3.92,.34).lineTo(-1.2,.34).closePath()
  const slot=new T.Path()
  slot.absarc(-.87,0,.12,-Math.PI/2,Math.PI/2,true)
  slot.absarc(2.93,0,.12,Math.PI/2,-Math.PI/2,true)
  shape.holes.push(slot)
  const blade=plate(b,steel,shape,.14,0,0,.307)
  cyl(k,dark,.089,.922)
  cyl(k,brass,.321,.08,0,0,.44)
  cyl(k,copper,.174,.212,0,0,.579,8)
  for(let j of [-1,1])bead(k,brass,.135,j*.21,0,.676).scale.x=1.78
  w.motion.push(t=>{
    b.rotation.z=1.17+.53*Math.sin(t*.89)
    blade.position.x=-.316-.437*Math.cos(1.41*t)
  })
  w.update(0)
  return w
}
