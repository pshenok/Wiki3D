import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bead,trim,steel,light,dark,charcoal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),body=group(root),frame=group(body,[2.475,-.393,.221]),vial=group(body,[-.352,.182,.281]),bubble=group(body,[0,0,.156])
  const amber=paint(0xffad16,.317),fluid=paint(0x9fe923,.122,.291)
  const glass=new T.MeshStandardMaterial({color:0xe4fcc3,transparent:true,opacity:.192,depthWrite:false,roughness:.068,side:T.DoubleSide})
  for(const s of [-1,1]){
    box(frame,amber,2.066,1.432,.529,s*2.563,0,0)
    box(frame,charcoal,.282,1.727,.632,s*3.649,0,0)
    for(const y of [-.442,.442])cyl(frame,steel,.073,.569,s*3.312,y,0,8)
    box(frame,amber,7.146,.188,.601,0,s*.718,0)
    box(frame,steel,7.246,.084,.664,0,s*.844,0)
    box(frame,dark,1.194,.477,.567,s*2.517,0,0)
    for(let i=0;i<6;i++)box(frame,amber,.058,.357,.03,s*(2.187+.132*i),0,.296).rotation.z=-.307
    cyl(frame,dark,.487,.233,s*1.496,-.128,0,24,'x')
  }
  const R=6.828,points=[]
  for(let i=-18;i<=18;i++){
    const a=i*.0123
    points.push(new T.Vector3(R*Math.sin(a),R*(Math.cos(a)-1),0))
  }
  const curve=new T.CatmullRomCurve3(points)
  mesh(vial,fluid,new T.TubeGeometry(curve,36,.307,20))
  mesh(vial,glass,new T.TubeGeometry(curve,36,.388,20))
  for(const x of [-.417,.417]){
    const line=trim(vial,charcoal,.387,.032,x,-.012,0)
    line.rotation.set(0,Math.PI/2,-x/R,'ZYX')
  }
  const air=bead(bubble,light,.186,0,0,.224,28)
  air.scale.x=1.703
  for(let i=-12;i<=12;i++)box(root,steel,.154,.021,.025,i*.289,-1.913,0)
  function update(t=0){
    const a=.158*Math.sin(1.363*t)
    body.rotation.z=a
    bubble.position.set(R*Math.sin(a),R*(Math.cos(a)-1)+.076,0)
    bubble.rotation.z=-a
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.294,0,8.954,.328,.279,1.94],
      bubble:[bubble.position.x,.029,.131,2.262,.153,.113],
      vial:[0,0,0,4.143,.127,.212,1.488],
      frame:[1.769,-.512,0,5.116,.445,.232,1.283]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{bubble,vial,frame},update,view}
}
