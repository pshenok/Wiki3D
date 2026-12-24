import * as T from '../lib/three.module.min.js'
import {group,mesh,box,cyl,trim,steel,dark,brass,copper,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),disc=group(root,[.08,-.65,.32],0,-1.42,0)
  const follower=group(root,[-.66,.13,0]),spring=group(root,[.301,.54,0])
  box(root,dark,4.9,.31,2.47,0,-3.28,-.52)
  for(const x of [-1.87,1.87]){
    cyl(root,steel,.105,5.4,x,-.456,-.91,32,'y')
    for(const y of [-3.027,1.935])cyl(root,brass,.21,.19,x,y,-.91,32,'y')
  }
  box(root,teal,4.18,.287,.55,0,2.14,-.91)
  box(root,dark,1.04,.25,1.23,0,2.14,-.41)
  cyl(root,steel,.441,.48,0,2.18,0,44,'y')
  cyl(root,brass,.357,.101,0,2.467,0,44,'y')
  box(root,dark,1.067,1.759,.578,0,-2.31,-1.16)
  cyl(root,dark,.389,1.05,0,-1.42,-.606)
  cyl(disc,teal,1.12,.68,.52,0,0,68)
  trim(disc,brass,1.025,.037,.52,0,.351,80)
  cyl(disc,brass,.112,.062,.52,0,.366)
  for(let i=-2;i<=2;i++){
    const x=.52+.72*Math.cos(.56*i),y=.72*Math.sin(.56*i)
    cyl(disc,dark,.132,.035,x,y,.347,18)
    cyl(disc,steel,.073,.05,x,y,.362,6)
  }
  cyl(disc,dark,.354,.178,0,0,.416)
  cyl(disc,steel,.275,.237,0,0,.468,6)
  box(follower,brass,1.81,.206,1.031,0,.103,0)
  cyl(follower,steel,.165,4.29,0,2.204,0,32,'y')
  cyl(follower,copper,.301,.156,0,4.359,0,32,'y')
  cyl(follower,brass,.461,.135,0,.27,0,42,'y')
  const points=Array.from({length:141},(_,i)=>new T.Vector3(.327*Math.cos(i*tau/20),i/140,.327*Math.sin(i*tau/20)))
  mesh(spring,copper,new T.TubeGeometry(new T.CatmullRomCurve3(points),172,.052,8))
  function update(t=0){
    const a=1.815*t+.44
    disc.rotation.z=a
    follower.position.y=.52*Math.sin(a)-.3
    spring.position.y=follower.position.y+.33
    spring.scale.y=1.937-spring.position.y
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.414,0,8.94,.521,.178],
      disc:[0,-1.42,0,4.18,.214,.142],
      follower:[0,follower.position.y+1.63,0,5.69,-.578,.203],
      spring:[0,1.056,0,3.59,.33,.27]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{disc,follower,spring},update,view}
}
