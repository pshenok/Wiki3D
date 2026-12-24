import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,trim,plate,gear,circle,steel,light,dark,brass,copper,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),R=1.28,pitch=.16*Math.PI
  const pinion=group(root,[0,1.13,0]),rack=group(root,[-2.23,-.21,.26],0,-R,0),shaft=group(root,[.19,0,.65])
  const red=paint(0xff5c32),blue=paint(0x238db7)
  box(root,dark,9.45,.35,1.75,0,-2.08,0)
  for(const z of [-.49,.49])box(root,steel,9.42,.28,.16,0,-1.89,z)
  for(let i=-9;i<=9;i++)box(root,light,.026,i%2?.123:.21,.015,i*pitch,-2.07,.88)
  box(root,dark,1.34,2.21,.31,0,-.78,-.69)
  box(rack,blue,14*pitch,.377,.75,0,-.367,0)
  box(rack,red,.08,.252,.042,0,-.368,.391)
  const s=new T.Shape()
  s.moveTo(-.193,-.185);s.lineTo(-.068,.15);s.lineTo(.068,.15);s.lineTo(.193,-.185);s.closePath()
  for(let i=-7;i<7;i++)plate(rack,teal,s,.7,(i+.5)*pitch,0,0,.006)
  const ring=group(pinion)
  gear(ring,brass,16,.16,.648,.846)
  trim(ring,copper,.92,.046,0,0,.323)
  circle(6,.603,(x,y,a)=>box(ring,brass,.598,.161,.423,x,y,0).rotation.z=a)
  cyl(shaft,steel,.423,.9)
  cyl(shaft,dark,.31,1.073)
  cyl(shaft,copper,.206,1.243,0,0,0,6)
  box(shaft,red,.13,.77,.07,0,.326,.676)
  cyl(shaft,light,.086,.083,0,0,.729)
  function update(t=0){
    rack.position.x=.96*Math.sin(1.33*t)
    ring.rotation.z=shaft.rotation.z=rack.position.x/R
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.37,0,10.18,.36,.35,1.69],
      pinion:[0,0,0,3.99,-.36,.31],
      shaft:[0,0,.46,2.86,.6,.14],
      rack:[rack.position.x,-1.49,0,7.74,.42,.45,1.86]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{pinion,rack,shaft},update,view}
}
