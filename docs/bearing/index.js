// Deep-groove bearing. The outer race is fixed. All angular speeds are
// relative to that fixed frame, except for the individual balls in their cage.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,cyl,trim,annulus,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'

const radius=2.76,ball=.697,innerRadius=radius-ball,count=10
const alloy=paint(0xaac7df,.73,.21),silver=paint(0xd7ebff,.84,.12)
const gold=paint(0xe99a35,.59,.24),blue=paint(0x266397,.67,.28)
const groove=(side,z)=>radius+side*(ball-.83+Math.sqrt(.83**2-z*z))

// Trace a chamfered ring cross-section and a contact groove slightly less
// curved than the ball, leaving clearance on both sides of the contact.
function race(parent,side){
  const contour=[],rim=radius+side*1.55
  for(let i=-8;i<=8;i++){
    const z=i*.057
    contour.push([groove(side,z),z])
  }
  const shoulder=groove(side,.456)
  contour.push([shoulder,.79],[shoulder+side*.075,.865],[rim-side*.12,.865],
    [rim,.745],[rim,-.745],[rim-side*.12,-.865],[shoulder+side*.075,-.865],[shoulder,-.79])
  if(side>0)contour.reverse()
  contour.push(contour[0])
  const section=contour.map(([r,z])=>new T.Vector2(r,z))
  const geom=new T.LatheGeometry(section,88).rotateX(Math.PI/2)
  mesh(parent,alloy,geom)
  for(const sign of [-1,1]){
    const edge=side>0?3.76:1.55
    const ring=group(parent,null,0,0,.864*sign)
    annulus(ring,side>0?blue:dark,edge-.163,edge+.163,.035,0,.006)
    trim(ring,light,edge-.184,.016,0,0,0,80)
    trim(ring,charcoal,edge+.194,.016,0,0,0,80)
    if(side>0){
      circle(60,edge,(x,y,a,i)=>{
        boxMark(ring,i%5===0?steel:dark,x,y,a,i%5===0?.194:.097,.039)
      })
    }else{
      circle(4,edge,(x,y,a,i)=>{
        boxMark(ring,i===0?brass:teal,x,y,a,.269,.132)
      })
    }
  }
}
function boxMark(g,m,x,y,a,w,h){
  const k=mesh(g,m,new T.BoxGeometry(w,h,.056),x,y,0)
  k.rotation.z=a
}

export function create(){
  const root=new T.Group()
  const inner=group(root),outer=group(root,[-2.66,2.63,.87])
  const balls=group(root,[radius,0,ball]),cage=group(root)
  race(inner,-1)
  race(outer,1)
  const spheres=[]
  const ballGeom=new T.SphereGeometry(ball,26,18)
  circle(count,radius,(x,y,a,i)=>{
    const rolling=group(balls,null,x,y)
    mesh(rolling,silver,ballGeom)
    spheres.push(rolling)
    // Paint one diametric stripe to distinguish local spin from the orbit.
    if(i===0){
      const band=new T.SphereGeometry(ball+.004,36,2,0,tau,Math.PI/2-.075,.15)
      mesh(rolling,teal,band)
      cyl(rolling,dark,.073,.022,0,0,ball,16)
    }
    const offset=a+Math.PI/count
    const u=radius*Math.cos(offset),v=radius*Math.sin(offset)
    const carrier=group(cage,null,u,v)
    carrier.rotation.z=offset
    cyl(carrier,copper,.116,.671,0,0,0,12)
    for(const sign of [-1,1]){
      // Two scalloped retainer halves with a pocket around each ball.
      const depth=.339*sign
      trim(cage,gold,.654,.056,x,y,depth,26)
      mesh(carrier,gold,new T.BoxGeometry(.41,.49,.114),0,0,depth)
      cyl(carrier,brass,.204,.103,0,0,depth,20)
      cyl(carrier,steel,.126,.092,0,0,sign*.429,16)
      cyl(carrier,charcoal,.049,.052,0,0,sign*.458,12)
    }
  })
  function update(t=0){
    const spin=.915*t+.78
    const orbit=spin*innerRadius/(2*radius)
    inner.rotation.z=spin
    balls.rotation.z=cage.rotation.z=orbit
    for(const b of spheres)b.rotation.z=-spin*innerRadius/(2*ball)-orbit
    // The annotation for the inner race stays fixed as its markers pass by.
    inner.userData.anchor=[1.53*Math.cos(4.20-spin),1.53*Math.sin(4.20-spin),.9]
    cage.userData.anchor=[radius*Math.cos(-Math.PI/count),radius*Math.sin(-Math.PI/count),.49]
  }
  function view(id){
    const a=balls.rotation.z
    if(id==='inner')return {center:[0,0,.14],span:5.38,yaw:.32,pitch:.20}
    if(id==='outer')return {center:[0,0,0],span:9.78,yaw:.53,pitch:.27}
    if(id==='balls')return {center:[radius*Math.cos(a),radius*Math.sin(a),.23],span:3.16,yaw:.06,pitch:.14}
    if(id==='cage'){
      const theta=a-Math.PI/count
      return {center:[radius*Math.cos(theta),radius*Math.sin(theta),.25],span:4.14,yaw:-.26,pitch:.26}
    }
    return {center:[0,0,0],span:9.79,yaw:.53,pitch:.37}
  }
  update()
  return {root,targets:{inner,outer,balls,cage},update,view}
}
