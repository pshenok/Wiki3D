// Single Cardan joint. Two orthogonal trunnion axes couple the yokes.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,plate,trim,bar,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'
const angle=.592
const blue=paint(0x2570ae,.44,.27),orange=paint(0xef6c20,.44,.31)
const alloy=paint(0xc6d8ed,.64,.25),ink=paint(0x1c2b3a,.51,.32)
function shaft(g,color,sign){
  const m=group(g)
  if(sign<0)m.rotation.y=Math.PI
  const disk=(mat,r,x,d,n=36)=>cyl(m,mat,r,d,x,0,0,n,'x')
  disk(steel,.541,3.059,2.284)
  disk(ink,.563,4.217,.146)
  disk(steel,.481,4.329,.111)
  disk(charcoal,.253,4.401,.088,6)
  for(let i=0;i<3;i++)disk(color,.568,3.771+i*.131,.063)
  circle(10,.541,(u,v,a,i)=>{
    box(m,i?dark:brass,1.139,.075,.064,3.008,u,v).rotation.x=a
  })
  disk(color,.633,2.212,.246)
  disk(ink,.737,2.038,.185)
  disk(color,.754,1.856,.279)
  cyl(m,color,.741,.423,1.602,0,0,36,'x',.746)
  for(const s of [-1,1]){
    const face=group(m,null,0,1.063*s,0)
    cyl(face,color,.519,.466,0,0,0,32,'y')
    cyl(face,ink,.393,.516,0,0,0,32,'y')
    cyl(face,alloy,.322,.583,0,0,0,32,'y')
    cyl(face,dark,.171,.601,0,0,0,6,'y')
    cyl(face,light,.085,.616,0,0,0,6,'y')
    const h=group(m)
    if(s<0)h.rotation.x=Math.PI
    const s1=new T.Shape()
    s1.moveTo(.016,1.267)
    s1.lineTo(.882,1.267)
    s1.quadraticCurveTo(1.97,1.267,1.934,.257)
    s1.lineTo(1.476,.288)
    s1.quadraticCurveTo(1.39,.839,.850,.839)
    s1.lineTo(.016,.839)
    s1.closePath()
    plate(h,color,s1,.784,0,0,0,.078,-.074)
    box(h,ink,.534,.046,.034,.809,1.082,.402)
  }
}

export function create(){
  const root=new T.Group()
  const input=group(root,[-3.149,.23,.497])
  const output=group(root,[3.14,.24,.484])
  output.rotation.z=angle
  const one=group(input),two=group(output)
  shaft(one,orange,-1)
  shaft(two,blue,1)
  const cross=group(root,[0,0,.431])
  box(cross,alloy,.819,.818,.818,0,0,0)
  for(const s of [-1,1]){
    cyl(cross,alloy,.309,.576,0,.635*s,0,32,'y')
    cyl(cross,alloy,.309,.576,0,0,.635*s)
    cyl(cross,brass,.379,.128,0,.715*s,0,32,'y')
    cyl(cross,brass,.379,.128,0,0,.715*s)
    cyl(cross,ink,.241,.101,.398*s,0,0,24,'x')
    cyl(cross,brass,.139,.105,.459*s,0,0,6,'x')
  }
  const axis=new T.Vector3(Math.cos(angle),Math.sin(angle),0)
  const u=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3(),basis=new T.Matrix4()
  function update(t=0){
    const a=1.184*t+.638
    one.rotation.x=a
    // v must be perpendicular to u and also to the inclined output shaft.
    u.set(0,Math.cos(a),Math.sin(a))
    v.crossVectors(axis,u).normalize()
    n.crossVectors(u,v)
    cross.quaternion.setFromRotationMatrix(basis.makeBasis(n,u,v))
    two.rotation.x=Math.PI/2+Math.atan2(Math.sin(a),Math.cos(angle)*Math.cos(a))
  }
  function view(id,aspect=1){
    if(id==='input')return {center:[-1.941,.053,0],span:5.42,yaw:-.588,pitch:.391}
    if(id==='output')return {center:[1.935,1.014,0],span:5.227,yaw:.497,pitch:.212}
    if(id==='cross')return {center:[0,0,0],span:3.917,yaw:-.093,pitch:.522}
    return {center:[-.327,.895,0],span:Math.max(6.184,10.036/Math.max(1,aspect)),yaw:-.427,pitch:.447}
  }
  update()
  return {root,targets:{input,cross,output},update,view}
}
