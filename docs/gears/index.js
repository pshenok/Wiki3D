import * as T from '../lib/three.module.min.js'
import {group,box,cyl,gear,trim,annulus,circle,paint,steel,light,dark,charcoal,brass,copper,teal,tau} from './parts.js'

const blue=paint(0x4789c4), carrierPaint=paint(0x108b96,.46)
const sunTeeth=18,planetTeeth=18,ringTeeth=sunTeeth+2*planetTeeth
const module=.14, radius=(sunTeeth+planetTeeth)*module/2

export function create(){
  const root=new T.Group()
  const ring=group(root,[-2.6,3.28,.3])
  const carrier=group(root,[0,0,0])
  const sun=group(root,[0,0,.8])
  const planets=group(root,[0,0,0])
  const wheels=[]
  gear(ring,steel,ringTeeth,module,.62,4.37,true)
  annulus(ring,dark,4.35,4.53,.91)
  annulus(ring,blue,4.09,4.46,.115,.36)
  trim(ring,light,4.43,.026,0,0,.422,96)
  trim(ring,dark,4.04,.031,0,0,.31,96)
  circle(12,4.26,(x,y,a)=>{
    cyl(ring,charcoal,.126,.035,x,y,.432,16)
    cyl(ring,steel,.1,.046,x,y,.461,6)
    cyl(ring,dark,.05,.012,x,y,.49,6)
    const marker=box(ring,light,.14,.03,.015,x,y,.43)
    marker.position.set(4.27*Math.cos(a+.15),4.27*Math.sin(a+.15),.42)
    marker.rotation.z=a+.15
  })
  // On the rear, three rigid arms connect the pins to the output hub.
  cyl(carrier,carrierPaint,.87,.32,0,0,-.58)
  cyl(carrier,steel,.58,.36,0,0,-.91)
  cyl(carrier,carrierPaint,.43,.79,0,0,-1.36)
  cyl(carrier,dark,.29,.06,0,0,-1.77,6)
  gear(sun,brass,sunTeeth,module,.61,.43)
  cyl(sun,copper,.88,.09,0,0,.31)
  trim(sun,light,.95,.026,0,0,.31)
  trim(sun,brass,.71,.054,0,0,.38)
  cyl(sun,dark,.54,.22,0,0,.388)
  cyl(sun,steel,.416,1.22,0,0,.18)
  cyl(sun,charcoal,.248,.03,0,0,.798,6)
  box(sun,brass,.085,.153,.026,0,.32,.803)
  circle(6,.60,(x,y)=>cyl(sun,charcoal,.057,.032,x,y,.36,10))
  circle(3,radius,(x,y,a)=>{
    const wheel=group(planets,null,x,y)
    wheels.push(wheel)
    gear(wheel,light,planetTeeth,module,.59,.444)
    annulus(wheel,blue,.45,.93,.092,.29)
    trim(wheel,steel,.96,.025,0,0,.297)
    trim(wheel,dark,.5,.05,0,0,.346)
    circle(5,.711,(u,v,ang,i)=>{
      cyl(wheel,i===0?brass:dark,.14,.022,u,v,.342,24)
      cyl(wheel,i===0?light:charcoal,.09,.022,u,v,.358,16)
    })
    box(carrier,carrierPaint,radius,.67,.275,x/2,y/2,-.56).rotation.z=a
    cyl(carrier,carrierPaint,.59,.275,x,y,-.56)
    cyl(carrier,steel,.423,1.04,x,y,.005)
    cyl(carrier,teal,.38,.058,x,y,.554)
    cyl(carrier,charcoal,.194,.061,x,y,.606,6)
    cyl(carrier,steel,.13,.02,x,y,.641,6)
  })
  function update(t=0){
    // With the ring fixed, the carrier advances one turn per four sun turns.
    const input=t*.87
    const output=input*sunTeeth/(sunTeeth+ringTeeth)
    carrier.rotation.z=planets.rotation.z=output+Math.PI/9
    sun.rotation.z=input
    for(const w of wheels)w.rotation.z=Math.PI/planetTeeth-(input-output)*sunTeeth/planetTeeth+Math.PI/9
    // The two moving anchors stay beside the same pins, clear of the sun.
    planets.userData.anchor=[radius+.8,0,.35]
    carrier.userData.anchor=[-radius/2,-radius*Math.sqrt(3)/2,.65]
  }
  function view(id){
    if(id==='carrier')return {center:[0,0,-.55],span:8.64,yaw:Math.PI+.49,pitch:.27}
    if(id==='ring')return {center:[0,0,0],span:10.4,yaw:.18,pitch:.12}
    if(id==='sun')return {center:[0,0,.31],span:4.46,yaw:.25,pitch:.23}
    if(id==='planets'){
      const angle=planets.rotation.z
      return {center:[radius*Math.cos(angle),radius*Math.sin(angle),0],span:5.93,yaw:.14,pitch:.09}
    }
    return {center:[0,0,-.035],span:10.45,yaw:.395,pitch:.30}
  }
  update()
  return {root,targets:{sun,planets,carrier,ring},update,view}
}
