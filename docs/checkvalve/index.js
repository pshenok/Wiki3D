import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,annulus,steel,dark,teal,brass,copper} from '../gears/parts.js'
import {flange} from '../ballvalve/index.js'
const {sin,PI,max}=Math

export function create(){
  const w=exhibit([0,.359,0,5.26,3.89,.48,.165])
  const inlet=w.detail('seat',[-1.19,-.37,.648],[-.937,0,0,3.5,3.24,.72,.211])
  const hinge=w.detail('hinge',[-.54,1.153,.633],[-.52,1.28,0,3.21,2.43,.474,.26])
  const disk=w.detail('flap',[.246,-1.049,.32],[.163,.4,0,3.66,3.47,.688,.31])
  const blue=paint(0x306ba1)
  for(const s of [-1,1]){
    flange(inlet,s*2.096,.742,blue)
    const end=group(inlet,null,s*1.613,0,0)
    end.rotation.y=PI/2
    annulus(end,blue,.74,.844,.836)
  }
  const seat=group(inlet,null,-.969,0,0)
  seat.rotation.y=PI/2
  annulus(seat,steel,.741,.927,.441)
  annulus(seat,dark,.741,.889,.096,.255)
  box(hinge,blue,3.199,.194,1.92,0,1.681,0)
  for(const s of [-1,1]){
    box(hinge,teal,.301,.66,.162,-.552,1.345,s*.622)
    cyl(hinge,steel,.104,.197,s*1.261,1.795,.666,6,'y')
  }
  cyl(hinge,steel,.135,1.592,-.552,1.115,0)
  disk.position.set(-.552,1.115,0)
  cyl(disk,brass,.867,.182,-.018,-1.115,0,48,'x')
  box(disk,copper,.157,1.266,.26,.133,-.477,0)
  cyl(disk,brass,.214,.498,0,0,0)
  cyl(disk,steel,.127,.334,.16,-1.115,0,6,'x')
  w.motion.push(t=>{disk.rotation.z=1.283*max(0,sin(1.1*t))})
  return w
}
