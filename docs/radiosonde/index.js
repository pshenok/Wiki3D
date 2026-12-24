import {exhibit} from '../lib/exhibit.js'
import {paint,box,cyl,bar,bead,circle,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,0,0,3.64,7.46,.3,.1])
  const gas=w.detail('envelope',[0,2,1.47],[0,2,0,3.7,3.8,.4,.17])
  const silk=w.detail('parachute',[0,-.79,.2],[0,-.85,0,2.3,2.35,.67,.2])
  const probe=w.detail('sonde',[0,-2.74,.28],[0,-2.86,0,1.58,2,.5,.25])
  const ivory=paint(0xffefd2,.065,.75), orange=paint(0xff5625,.06)
  bead(gas,ivory,1.56,0,2,0,48).scale.y=1.08
  cyl(gas,ivory,.083,.4,0,.355,0,24,'y',.325)
  cyl(gas,brass,.106,.082,0,.176,0,24,'y')
  bar(silk,light,.019,[0,.16,0],[0,-.38,0])
  circle(10,.17,(x,z,a,i)=>{
    const rib=bead(silk,i%2?orange:copper,.15,x,-.785,z)
    rib.scale.y=3.2
    rib.rotation.z=x*1.42
    rib.rotation.x=-z*1.42
    bar(silk,light,.009,[x*1.49,-1.17,z*1.49],[0,-1.91,0])
  })
  bar(silk,light,.018,[0,-1.91,0],[0,-2.42,0])
  box(probe,light,.74,.77,.41,0,-2.79,0)
  box(probe,teal,.76,.087,.422,0,-2.66,0)
  box(probe,dark,.47,.188,.02,0,-2.92,.207)
  for(let i=0;i<5;i++)box(probe,steel,.042,.136,.018,-.15+i*.072,-2.92,.223)
  bar(probe,brass,.042,[.292,-2.45,0],[.67,-1.99,0])
  bead(probe,teal,.087,.67,-1.99,0)
  cyl(probe,steel,.021,.546,0,-3.444,0,10,'y')
  w.motion.push(t=>{w.root.rotation.z=.066*Math.sin(.91*t)})
  return w
}
