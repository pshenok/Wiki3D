import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,bar,trim,annulus,circle,tau,steel,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
import {path} from '../lib/forms.js'
import {flange} from '../ballvalve/index.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,2.081,0,4.959,7.518,.78,.239])
  const rate=.847
  w.interval=tau/(8*rate)
  // Sight straight down the pipe to compare the gate against the full opening.
  const body=w.detail('passage',[1.276,0,.79],[0,.12,0,3.1,2.87,PI/2,0])
  const slide=w.detail('gate',[.096,.08,.521],[0,.849,0,3.46,4.32,1.15,.136])
  const wheel=w.detail('wheel',[.45,3.44,.45],[0,3.35,0,3.62,3.89,.474,.524])
  const blue=paint(0x2773a1)
  for(const s of [-1,1]){
    flange(body,s*1.49,.789,blue)
    const pipe=group(body,null,s*.91,0,0)
    pipe.rotation.y=PI/2
    annulus(pipe,blue,.792,.907,.995)
    annulus(pipe,charcoal,.785,.915,.224,-.569*s)
    box(body,teal,.468,3.858,.18,0,.946,s*.972)
    bar(body,steel,.082,[0,2.755,s*.972],[0,3.188,s*.148])
  }
  box(body,blue,.69,.215,2.311,0,2.757,0)
  box(slide,brass,.341,1.868,1.829,0,.061,0)
  cyl(slide,steel,.108,2.762,0,2.251,0,22,'y')
  path(slide,copper,u=>[.105*cos(u*tau*13),1.027+2.619*u,.105*sin(u*tau*13)],.026,397)
  const rim=group(wheel,null,0,3.39,0)
  rim.rotation.x=PI/2
  trim(rim,copper,1.17,.115)
  circle(5,1.126,(a,b)=>bar(rim,copper,.067,[0,0,0],[a,b,0]))
  annulus(rim,dark,.14,.283,.38)
  w.motion.push(t=>{
    const d=(1-cos(t*rate))*.897
    slide.position.y=d
    rim.rotation.z=tau*d/(2.619/13)
  })
  return w
}
