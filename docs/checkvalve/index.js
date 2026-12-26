import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,annulus,steel,dark,teal,brass,copper} from '../gears/parts.js'
import {flange} from '../ballvalve/index.js'
import {arrow} from '../lib/kinetics.js'
import {ink} from '../lib/forms.js'
const {sin,PI,max}=Math

export function create(){
  const w=exhibit([0,.359,0,5.26,3.89,.48,.165])
  const rate=1.1
  w.interval=PI/(6*rate)
  // Playback holds the seat closed for half a cycle. Step skips that
  // pause so each press shows a different position.
  w.nextStep=t=>{
    const step=Math.floor(t/w.interval+1e-6)
    const phase=step%12
    return (step+(phase<6?1:13-phase))*w.interval
  }
  const inlet=w.detail('seat',[-1.19,-.37,.648],[0,.365,0,3.52,3.23,-PI/2,0])
  const hinge=w.detail('hinge',[-.54,1.153,.633],[-.12,.89,0,3.1,2.64,.46,.045])
  const disk=w.detail('flap',[.246,-1.049,.32],[0,.45,0,5.2,3.48,0,0])
  const blue=paint(0x306ba1)
  for(const s of [-1,1]){
    flange(inlet,s*2.096,.742,blue)
    // Keep the outlet beyond the sweep of the raised disk.
    const start=s>0?1.43:1.195,stop=2.096-.32/2
    const end=group(inlet,null,s*(start+stop)/2,0,0)
    end.rotation.y=PI/2
    annulus(end,blue,.74,.844,stop-start).name=s>0?'outlet':'inlet'
  }
  const seat=group(inlet,null,-.969,0,0)
  seat.rotation.y=PI/2
  annulus(seat,steel,.741,.927,.441)
  annulus(seat,dark,.741,.889,.096,.26).name='seal'
  box(hinge,blue,3.199,.194,1.92,0,1.681,0)
  for(const s of [-1,1]){
    box(hinge,teal,.301,.66,.162,-.552,1.345,s*.622)
    cyl(hinge,steel,.104,.197,s*1.261,1.795,.666,6,'y')
  }
  cyl(hinge,steel,.135,1.592,-.552,1.115,0)
  disk.position.set(-.552,1.115,0)
  cyl(disk,brass,.867,.182,-.018,-1.115,0,48,'x').name='plate'
  box(disk,copper,.157,1.266,.26,.133,-.477,0)
  cyl(disk,brass,.214,.498,0,0,0)
  cyl(disk,steel,.127,.334,.16,-1.115,0,6,'x')
  // Show the direction of forward flow only once the lower passage clears.
  const flow=arrow(w.root,ink(0x58efff),1.8,.062)
  flow.name='flow'
  flow.rotation.z=-PI/2
  flow.position.set(-.54,-.3,0)
  w.motion.push((t,id)=>{
    disk.rotation.z=1.283*max(0,sin(rate*t))
    flow.visible=id==='flap'&&disk.rotation.z>1
  })
  return w
}
