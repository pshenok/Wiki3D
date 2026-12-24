import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,group,mesh,cyl,bead,circle,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,0,0,7.71,7.31,.54,.39])
  const cloud=w.detail('cloud',[0,1.994,1],[0,1.78,0,5.58,3.59,.16,.16])
  const flow=w.detail('shaft',[0,0,.66],[0,-.05,0,3.82,3.26,.51,.16])
  const wind=w.detail('outflow',[0,-1.818,2],[0,-1.77,0,7.49,7.56,.23,1.26])
  const rain=paint(0x73c8ff,.09),grass=paint(0x479886,.18)
  cyl(w.root,grass,3.46,.244,0,-2.201,0,60,'y')
  cyl(w.root,dark,3.54,.264,0,-2.453,0,60,'y',3.46)
  circle(12,1.4,(x,z,a,i)=>{
    bead(cloud,i%3?steel:light,.87,x,1.85+.249*Math.sin(a*4),z,18).scale.set(1.16,.84,1)
    const line=group(wind)
    line.rotation.y=a
    const path=new T.QuadraticBezierCurve3(new T.Vector3(0,-.962,.468),new T.Vector3(0,-1.807,.46),new T.Vector3(0,-1.807,2.84))
    mesh(line,brass,new T.TubeGeometry(path,16,.034,6,false))
    cyl(line,copper,.166,.486,0,-1.807,3.026,12,'z',0)
    const pulse=bead(line,light,.081)
    w.motion.push(t=>pulse.position.copy(path.getPoint((t*.87)%1)))
  })
  bead(cloud,light,1.41,0,1.69,0).scale.y=.75
  circle(5,.479,(x,z)=>{
    cyl(flow,teal,.066,1.957,x,.144,z,14,'y')
    cyl(flow,rain,0,.535,x,-.886,z,16,'y',.194)
  })
  for(let i=0;i<73;i++){
    const r=.788+.675*(i%9)/9,a=i*2.401
    const drop=bead(flow,rain,.036,r*Math.cos(a),0,r*Math.sin(a),8)
    drop.scale.y=3.8
    w.motion.push(t=>{drop.position.y=1.41-(t*3.8+i*.757)%3.344})
  }
  return w
}
