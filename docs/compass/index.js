import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,steel,light,dark,charcoal,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),R=2.194,H=3.894,Y=-1.877
  const head=group(root,null,0,Y,0),point=group(head,[.155,.432,0]),hinge=group(head,[R/2,H,.213]),pencil=group(head,[R-.21,.398,.111])
  const gold=paint(0xffb522,.17),green=paint(0x107c82,.24),blue=paint(0x153f96,.148)
  box(root,paint(0xfcf3d9,.019,.73),5.354,.093,5.381,0,Y-.052,0)
  for(let i=-5;i<=5;i++){
    box(root,steel,.013,.012,5.31,i*.464,Y,0)
    box(root,steel,5.31,.012,.013,0,Y,i*.464)
  }
  for(const a of [0,Math.PI/2])box(root,charcoal,.321,.018,.043,0,Y+.012,0).rotation.y=a
  for(const [s,part] of [[-1,point],[1,pencil]]){
    const leg=group(part,null,R/2,H,0)
    leg.rotation.z=s*Math.atan(R/(2*H))
    const L=Math.hypot(H,R/2)
    box(leg,steel,.243,L-1.1,.311,0,-(L-1.1)/2,0)
    box(leg,green,.152,L-1.461,.342,0,-(L-.887)/2,0)
    cyl(leg,dark,.184,.371,0,-L+1.251,0,24,'y')
    cyl(leg,brass,.116,.627,0,-L+1.236,0,16)
    cyl(leg,s>0?gold:steel,.13,.951,0,-L+.757,0,s>0?6:16,'y')
    cyl(leg,s>0?blue:dark,.018,.334,0,-L+.167,0,16,'y',.123)
  }
  cyl(hinge,green,.416,.475,R/2,H,0,32)
  cyl(hinge,brass,.255,.548,R/2,H,0,32)
  cyl(hinge,light,.177,.611,R/2,H,0,8)
  cyl(hinge,dark,.16,.765,R/2,H+.662,0,24,'y')
  for(let i=0;i<6;i++)cyl(hinge,teal,.177,.046,R/2,H+.488+i*.087,0,24,'y')
  const path=new T.PlaneGeometry(1,1,152,1)
  blue.side=T.DoubleSide
  mesh(root,blue,path)
  function update(t=0){
    const a=t*.986%tau
    head.rotation.y=-a
    const p=path.attributes.position
    for(let i=0;i<=152;i++){
      const u=i*a/152
      for(let j=0;j<2;j++){
        const r=R+(j-.5)*.047
        p.setXYZ(i+153*j,r*Math.cos(u),Y+.023,r*Math.sin(u))
      }
    }
    p.needsUpdate=true
    path.computeVertexNormals()
    path.computeBoundingSphere()
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.201,0,8.285,-.366,.444,1.092],
      point:[0,Y+.691,0,2.657,.498,.33],
      hinge:[R/2*Math.cos(head.rotation.y),Y+H,-R/2*Math.sin(head.rotation.y),2.976,.582,.293],
      pencil:[R*Math.cos(head.rotation.y),Y+.528,-R*Math.sin(head.rotation.y),2.856,.549,.423]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{point,hinge,pencil},update,view}
}
