import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,trim,plate,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),red=paint(0xff593d),cyan=paint(0x168ab6),G=2.8
  const driver=group(root,[-.685,.73,-.34],-1.779,0,0),disk=group(driver)
  const slots=group(root,[.42,.21,.23],-1.779+G,0,0),wheel=group(slots)
  const pin=group(root,[0,0,.561])
  box(root,dark,6.488,1.128,.231,-.285,0,-.908)
  for(const x of [-1.779,-1.779+G])cyl(root,steel,.583,.281,x,0,-.711)
  cyl(disk,cyan,1.667,.329,0,0,-.422,72)
  trim(disk,teal,1.536,.044,0,0,-.257)
  circle(6,1,(x,y)=>{
    cyl(disk,dark,.247,.052,x,y,-.258)
    trim(disk,steel,.263,.031,x,y,-.258)
  })
  cyl(disk,steel,.471,.451,0,0,-.167)
  cyl(disk,charcoal,.302,.127,0,0,.1,6)
  box(disk,teal,.866,.297,.193,.976,0,-.136)
  cyl(pin,red,.139,.796,0,0,.113)
  cyl(pin,light,.112,.062,0,0,.537)
  const edge=new T.Shape()
  const half=tau/12,L=2.357,b=.16
  edge.moveTo(1.167,b)
  edge.lineTo(L,b)
  edge.lineTo(L-.078,b+.139)
  edge.quadraticCurveTo(1.411*Math.cos(half),1.411*Math.sin(half),
    (L-.078)*.5+(b+.139)*Math.sin(2*half),(L-.078)*Math.sin(2*half)-(b+.139)*.5)
  edge.lineTo(L*.5+b*Math.sin(2*half),L*Math.sin(2*half)-b*.5)
  edge.lineTo(1.167*.5+b*Math.sin(2*half),1.167*Math.sin(2*half)-b*.5)
  edge.lineTo(.79*Math.cos(half),.79*Math.sin(half))
  edge.closePath()
  cyl(wheel,brass,1.213,.42,0,0,0,72)
  for(let i=0;i<6;i++){
    const lobe=group(wheel)
    lobe.rotation.z=i*tau/6
    plate(lobe,brass,edge,.389,0,0,0,.006)
    cyl(lobe,i===0?red:copper,.161,.069,1.423*Math.cos(half),1.423*Math.sin(half),.203,24)
  }
  trim(wheel,copper,.915,.041,0,0,.21)
  cyl(wheel,steel,.635,.548)
  cyl(wheel,dark,.412,.64)
  cyl(wheel,steel,.308,.715,0,0,0,6)
  function update(t=0){
    const a=t*1.756-.625
    const turns=Math.floor((a+Math.PI)/tau)
    const phi=Math.max(-tau/6,Math.min(tau/6,a-turns*tau))
    disk.rotation.z=a
    pin.position.set(driver.position.x+G*.5*Math.cos(a),G*.5*Math.sin(a),0)
    wheel.rotation.z=-turns*tau/6-Math.atan2(Math.sin(phi),2-Math.cos(phi))
    slots.userData.anchor=[1.423*Math.cos(wheel.rotation.z+half),1.423*Math.sin(wheel.rotation.z+half),.25]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0,0,8.176,.347,.325,1.38],
      driver:[-1.779,0,0,4.122,-.449,.214],
      pin:[pin.position.x,pin.position.y,0,2.745,.374,.425],
      slots:[1.021,0,0,5.651,.264,.228]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{driver,pin,slots},update,view}
}
