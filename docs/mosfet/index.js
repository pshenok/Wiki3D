import {exhibit} from '../lib/exhibit.js'
import {box,metal,bead,brass,nickel,light,dim} from '../lib/digital.js'
import {copper} from '../gears/parts.js'
import {blue,white,teal} from '../lib/electrical.js'
const {sin}=Math
export function create(){
  const w=exhibit([0,.19,0,8.09,5.83,.58,.413])
  const bulk=w.detail('body',[0,-1.16,1.48],[0,-.51,0,7.62,4.31,.44,.27])
  const gate=w.detail('gate',[0,1.13,0],[0,1,0,4.21,3.41,.57,.49])
  const channel=w.detail('channel',[0,.36,1.48],[0,.4,0,5.29,2.33,.21,.16])
  const silicon=metal(0x944370)
  box(bulk,silicon,6.42,1.47,3.02,0,-.98,0)
  box(bulk,silicon,3.16,.735,3.02,0,.108,0)
  for(const s of [-1,1]){
    box(bulk,blue,1.63,.735,3.02,2.395*s,.108,0)
    box(bulk,nickel,1.16,.298,2.69,s*2.395,.625,0)
    box(bulk,brass,.53,.948,.51,s*2.395,1.23,0)
  }
  box(gate,white,3.33,.16,3.03,0,.556,0)
  box(gate,copper,3.16,.412,2.99,0,.84,0)
  box(gate,brass,.58,1.03,.57,0,1.52,0)
  const led=bead(gate,light,.22,0,1.98,.14)
  const layer=box(channel,teal,3.16,.214,3.064,0,.364,0)
  const dots=Array.from({length:6},()=>bead(channel,light,.082))
  w.motion.push(t=>{
    const on=sin(t*1.43)>-.13
    layer.material=on?teal:silicon
    led.material=on?light:dim
    dots.forEach((dot,i)=>{
      dot.visible=on
      dot.position.set(4.84*((i/6+t*.47)%1-.5),.364,1.552)
    })
  })
  return w
}
