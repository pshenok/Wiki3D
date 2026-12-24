import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bead,steel,light,dark,brass,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),D=4.34,r=.96,L=3.97,H=2.55
  const red=paint(0xff6734),blue=paint(0x2481cd),green=paint(0x34cc99)
  const crank=group(root,[.5,0,.32],-D/2,0,0),coupler=group(root,[1.9,.125,.321])
  const rocker=group(root,[1.398,0,.16],D/2,0,0)
  box(root,dark,D,.697,.469,0,0,-.49)
  for(const x of [-D/2,D/2]){
    cyl(root,dark,.616,.469,x,0,-.49)
    cyl(root,steel,.426,.346,x,0,-.29)
    box(root,steel,.347,.088,.557,x,-.646,-.479)
  }
  for(const [g,m,d,z] of [[crank,red,r,.04],[rocker,green,H,.04],[coupler,blue,L,.351]]){
    box(g,m,d,.391,.245,d*.5,0,z)
    for(const x of [0,d]){
      cyl(g,m,.344,.245,x,0,z)
      cyl(g,steel,.229,.337,x,0,z)
      cyl(g,dark,.137,.392,x,0,z,6)
      cyl(g,brass,.06,.411,x,0,z,18)
    }
    if(d>1)box(g,steel,d-.905,.071,.031,d*.5,0,z+.132)
  }
  const P=1.76,Q=.911
  box(coupler,blue,.286,Q,.245,P,Q*.5,.351)
  cyl(coupler,blue,.146,.239,P,Q,.351)
  bead(coupler,light,.138,P,Q,.54,22)
  // The second joint is the upper intersection of the two circles
  // around the crank pin and the right ground pivot.
  function pose(a){
    const x=r*Math.cos(a)-D/2,y=r*Math.sin(a),dx=D/2-x
    const h=Math.hypot(dx,y)
    const b=Math.atan2(-y,dx)+Math.acos((L*L+h*h-H*H)/(2*L*h))
    return {x,y,b,c:Math.atan2(y+L*Math.sin(b),x+L*Math.cos(b)-D/2)}
  }
  for(let j=0;j<84;j++){
    const {x,y,b}=pose(j*tau/84)
    bead(root,light,.026,x+P*Math.cos(b)-Q*Math.sin(b),y+P*Math.sin(b)+Q*Math.cos(b),.551,7)
  }
  function update(t=0){
    const a=t*1.44+.932,{x,y,b,c}=pose(a)
    crank.rotation.z=a
    coupler.position.set(x,y,0)
    coupler.rotation.z=b
    rocker.rotation.z=c
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-.326,1.094,0,8.197,-.203,.126,1.41],
      crank:[-2.17,0,0,3.437,-.374,.314],
      coupler:[coupler.position.x+1.682,coupler.position.y+1.092,.351,5.837,.263,.159,1.19],
      rocker:[1.94,1.118,0,4.359,.436,.16]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{crank,coupler,rocker},update,view}
}
