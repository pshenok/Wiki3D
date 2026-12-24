import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,paint,cyl,box,trim,light,steel,dark,charcoal,brass,teal,copper} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,.389,0,10.01,8.22,-.215,.647])
  const cars=w.detail('cars',[0,.69,0],[0,.657,0,8.24,4.75,-.149,.326])
  const track=w.detail('track',[-1.873,-.983,.414],[-1.504,-.57,0,5.27,4.16,.14,1.098])
  const cable=w.detail('cable',[4.27,.18,0],[3.817,2.024,0,3.8,3.746,.027,1.27])
  const angle=.459,x=4.278
  const red=paint(0xe03129,.21),glass=paint(0x243759,.52)
  for(const g of [cars,track,cable])g.rotation.z=angle
  const wheel=group(cable,null,x,.18,0)
  trim(wheel,brass,1,.09).rotation.x=Math.PI/2
  for(let i=0;i<4;i++)box(wheel,brass,1.934,.087,.081).rotation.y=i*Math.PI/4
  cyl(wheel,copper,.221,.411,0,0,0,20,'y')
  box(track,dark,10.582,.218,3.573,0,-.25,0)
  for(let i=-13;i<=13;i++)box(track,copper,.12,.09,3.384,i*.38,-.098,0)
  path(cable,light,u=>[x+Math.sin(u*Math.PI),.18,Math.cos(u*Math.PI)],.037,36)
  for(const d of [-1,1]){
    const car=group(cars,null,0,.319,d)
    const body=group(car,null,0,.649,0)
    body.rotation.z=-angle
    const m=d<0?teal:red
    for(const s of [-1,1]){
      box(track,steel,10.26,.101,.091,0,0,d+s*.388)
      for(const k of [-1,1])cyl(car,charcoal,.207,.14,k*.644,-.059,.388*s,18)
      box(car,dark,.16,.783-.462*s,.816,s*.598,.354-.181*s,0)
    }
    box(body,m,1.956,.477,1.155,0,0,0)
    box(body,glass,1.879,.546,1.103,0,.481,0)
    for(let i=-2;i<=2;i++)box(body,light,.053,.586,1.131,i*.454,.483,0)
    box(body,m,2.022,.139,1.229,0,.823,0)
    const line=box(cable,light,1,.058,.058,0,.18,d)
    w.motion.push(t=>{
      car.position.x=-.54+d*3.047*Math.sin(t*.605)
      line.position.x=(x+car.position.x)/2
      line.scale.x=x-car.position.x
    })
  }
  w.motion.push(t=>{wheel.rotation.y=3.047*Math.sin(t*.605)})
  w.update()
  return w
}
