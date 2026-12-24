import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bead,plate,steel,light,dark,brass,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),red=paint(0xc52c28,.371),lip=paint(0xff5733,.311)
  const frame=group(root,[-1.243,.422,.394]),screw=group(root,[.124,-2.111,0],1.267,0,0),pad=group(root,[.251,.021,.263],1.267,0,0)
  const outline=new T.Shape()
  outline.moveTo(1.624,2.439).quadraticCurveTo(-.672,3.011,-1.173,2.797).quadraticCurveTo(-1.842,2.618,-1.842,1.884)
  outline.lineTo(-1.842,-.496).quadraticCurveTo(-1.834,-1.296,-1.103,-1.416).lineTo(1.592,-1.731)
  outline.lineTo(1.592,-1.042).lineTo(-.472,-.783).quadraticCurveTo(-.951,-.707,-.951,-.174)
  outline.lineTo(-.951,1.407).quadraticCurveTo(-.951,1.854,-.506,1.854).lineTo(1.624,1.937).closePath()
  plate(frame,red,outline,.651,0,0,0,.071)
  for(const z of [-.314,.314]){
    const line=outline.getPoints(18).map(p=>new T.Vector3(p.x,p.y,z))
    mesh(frame,lip,new T.TubeGeometry(new T.CatmullRomCurve3(line),127,.046,8))
  }
  box(frame,steel,.912,.211,.894,1.267,1.882,0)
  cyl(frame,red,.461,1.114,1.267,-1.367,0,32,'y')
  for(const y of [-1.948,-.79])cyl(frame,dark,.291,.059,1.267,y,0,28,'y')
  cyl(screw,steel,.168,3.918,0,-1.982,0,24,'y')
  const points=[]
  for(let i=0;i<=390;i++){
    const a=tau*i/24
    points.push(new T.Vector3(.185*Math.cos(a),-.147-i*.009,.185*Math.sin(a)))
  }
  mesh(screw,light,new T.TubeGeometry(new T.CatmullRomCurve3(points),390,.039,7))
  cyl(screw,dark,.257,.533,0,-3.897,0,24,'y')
  cyl(screw,steel,.087,2.423,0,-3.977,0,20,'x')
  for(const s of [-1,1])bead(screw,brass,.149,1.189*s,-3.977,0)
  cyl(pad,dark,.188,.256,0,.027,0,32,'y',.414)
  cyl(pad,brass,.469,.116,0,.19,0,32,'y')
  function update(t=0){
    const h=.979+.548*Math.sin(.837*t)
    screw.rotation.y=-h*tau/.216
    screw.position.y=pad.position.y=h
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[.132,-.342,0,7.938,.443,.217],
      frame:[-.247,.417,0,5.916,.369,.326],
      screw:[1.267,-1.162,0,5.367,.535,.162],
      pad:[1.267,1.273,0,2.44,.437,.303]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{frame,screw,pad},update,view}
}
