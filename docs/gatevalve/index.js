import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,bar,trim,plate,annulus,circle,tau,steel,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
import {T,path,ink} from '../lib/forms.js'
import {flange} from '../ballvalve/index.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,2.081,0,4.959,7.518,.78,.239])
  // Keep the gold spoke easy to follow as the handwheel turns.
  const rate=.4
  w.interval=tau/(8*rate)
  // Sight straight down the pipe to compare the gate against the full opening.
  const body=w.detail('passage',[1.276,0,.79],[0,.12,0,3.1,2.87,PI/2,0])
  const slide=w.detail('gate',[.096,.08,.521],[0,.849,0,3.46,4.32,1.15,.136])
  const yaw=.474
  const wheel=w.detail('wheel',[.45,3.44,.45],[0,3.35,0,3.62,3.89,yaw,.524])
  const blue=paint(0x2773a1)
  // Cut away the near pipe in the sliding gate view. Keep the seat
  // in place as a reference for the opening and the lower edge.
  const near=group(body)
  near.name='nearPipe'
  for(const s of [-1,1]){
    const half=s>0?near:body
    flange(half,s*1.49,.789,blue)
    const pipe=group(half,null,s*.86,0,0)
    pipe.rotation.y=PI/2
    annulus(pipe,blue,.792,.907,.94)
    const seat=group(body,null,s*.28,0,0)
    seat.rotation.y=PI/2
    annulus(seat,charcoal,.785,.915,.22).name='seat'
    box(body,teal,.468,3.593,.18,0,.853,s*1.007)
    bar(body,steel,.071,[0,2.755,s*1.007],[0,3.132,s*.235])
  }
  // Leave a bore for the rising stem through the stationary crossbar.
  const crossbar=new T.Shape()
  crossbar.moveTo(-.345,-1.155)
  crossbar.lineTo(.345,-1.155)
  crossbar.lineTo(.345,1.155)
  crossbar.lineTo(-.345,1.155)
  crossbar.closePath()
  const hole=new T.Path()
  hole.absarc(0,0,.164,0,tau,true)
  crossbar.holes.push(hole)
  plate(body,blue,crossbar,.215,0,2.757,0).rotation.x=PI/2
  const bearing=group(body,null,0,3.136,0)
  bearing.rotation.x=PI/2
  annulus(bearing,steel,.16,.291,.128)
  // Symmetric travel about the centre of the port.
  box(slide,brass,.34,1.72,1.829,0,-.037,0).name='plate'
  const stem=cyl(slide,steel,.108,2.863,0,2.2275,0,22,'y')
  stem.name='stem'
  const stroke=1.794,revolutions=9,pitch=stroke/revolutions
  // Equal time steps skip several turns near mid-stroke. In the wheel
  // close-up, invert the lift curve so two presses always span one turn
  // when starting at a stop. Use the same clock as continuous playback.
  const period=tau/rate
  const halfTurns=2*revolutions
  const stops=Array.from({length:2*halfTurns},(_,i)=>{
    const n=i+1
    const lift=Math.min(n,2*halfTurns-n)/halfTurns
    const rising=Math.acos(1-2*lift)/rate
    return n<=halfTurns?rising:period-rising
  })
  w.nextStep=(t,id)=>{
    if(id!=='wheel')return
    const phase=t%period
    return t-phase+(stops.find(stop=>stop>phase+1e-6)??period)
  }
  const turns=13,length=turns*pitch
  path(slide,copper,u=>[.105*cos(u*tau*turns),1.027+length*u,.105*sin(u*tau*turns)],.026,turns*32).name='thread'
  const rim=group(wheel,null,0,3.39,0)
  rim.name='rim'
  rim.rotation.x=PI/2
  trim(rim,copper,1.17,.115)
  circle(5,1.126,(a,b,angle,i)=>bar(rim,i===0?brass:copper,.067,
    [.25*cos(angle),.25*sin(angle),0],[a,b,0]))
  annulus(rim,dark,.15,.283,.38)
  // Align the scale with the tip of the stem in the handwheel view.
  const scale=group(wheel,null,0,stem.position.y+stem.geometry.parameters.height/2,0)
  scale.visible=false
  scale.name='turnScale'
  scale.rotation.y=yaw
  const white=ink(0xe5f0ff),gold=ink(0xffbc38)
  // The stem can briefly hide the marked spoke. Carry its color onto
  // the rim so the two opposite half-turn positions remain easy to see.
  const band=new T.Mesh(new T.TorusGeometry(1.17,.122,12,8,.23),gold)
  band.name='turnBand'
  band.rotation.z=-.115
  rim.add(band)
  box(scale,dark,.124,stroke+.14,.035,.46,stroke/2,-.04)
  for(let i=0;i<=revolutions;i++)
    box(scale,white,i%3?.093:.177,.026,.02,.46,i*pitch,-.012).name='tick'
  const ticks=scale.getObjectsByProperty('name','tick')
  const pointer=box(scale,gold,.211,.042,.024,.265,0,0)
  pointer.name='tipLevel'
  w.motion.push((t,id)=>{
    near.visible=id!=='gate'
    const d=(1-cos(t*rate))*stroke/2
    band.visible=scale.visible=id==='wheel'
    if(scale.visible)ticks.forEach((tick,i)=>{
      tick.material=i*pitch<=d+1e-7?gold:white
    })
    pointer.position.y=d
    slide.position.y=d
    // At the fixed hub height the helix phase decreases as the stem rises.
    rim.rotation.z=-tau*d/pitch
  })
  return w
}
