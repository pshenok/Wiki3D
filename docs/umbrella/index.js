import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,cyl,bead,circle,steel,dark,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),runner=group(root,[.15,0,.11]),ribs=group(root,[0,0,0]),canopy=group(root,[0,0,0])
  const wood=paint(0x9c4c28,.13),red=paint(0xe7394c,.082,.6),orange=paint(0xff8a36,.089,.6)
  red.side=orange.side=T.DoubleSide
  const top=2.324,L=1.49,R=2.029
  cyl(root,steel,.071,5.199,0,.074,0,24,'y')
  cyl(root,wood,.134,1.093,0,-1.98,0,28,'y')
  cyl(root,brass,.153,.123,0,-1.439,0,28,'y')
  mesh(root,wood,new T.TorusGeometry(.441,.134,12,28,Math.PI),-.441,-2.525,0).rotation.z=Math.PI
  cyl(root,wood,.134,.262,-.882,-2.397,0,24,'y')
  bead(root,brass,.134,-.882,-2.277,0)
  cyl(root,brass,.172,.272,0,top,0,24,'y')
  cyl(root,brass,.09,.392,0,top+.225,0,24,'y',.042)
  cyl(runner,teal,.154,.416,0,-.117,0,28,'y')
  for(const y of [-.288,.018])cyl(runner,brass,.171,.053,0,y,0,28,'y')
  const arms=[]
  circle(10,1,(x,z,a,i)=>{
    const pivot=group(ribs,null,0,top,0),joint=group(pivot),outer=group(joint,null,L,0,0)
    pivot.rotation.y=-a
    cyl(joint,dark,.04,L,L/2,0,0,12,'x')
    bead(joint,brass,.082,L,0,0)
    cyl(outer,dark,.039,R,R/2,0,0,12,'x')
    bead(outer,brass,.08,R,0,0)
    const socket=group(runner),strut=group(socket)
    socket.rotation.y=-a
    cyl(strut,steel,.036,L,L/2,0,0,12,'x')
    const cloth=new T.PlaneGeometry(1,1,8,2)
    mesh(canopy,i%2?orange:red,cloth)
    arms.push({joint,outer,strut,cloth,a})
  })
  function update(t=0,focus=''){
    canopy.visible=focus!=='runner'&&focus!=='ribs'
    const angle=.881+.509*Math.cos(t*1.151),bend=.31*angle
    const w=L*Math.sin(angle),h=L*Math.cos(angle),r=w+R*Math.sin(angle-bend),y=top-h-R*Math.cos(angle-bend)
    runner.position.y=top-2*h
    for(const {joint,outer,strut,cloth,a} of arms){
      joint.rotation.z=angle-Math.PI/2
      outer.rotation.z=-bend
      strut.rotation.z=-joint.rotation.z
      const p=cloth.attributes.position
      for(let j=0;j<=8;j++){
        const u=j/8,bulge=Math.sin(u*Math.PI),phi=a+tau*u/10
        const X=Math.cos(phi),Z=Math.sin(phi),rim=r*(1-.104*bulge)
        p.setXYZ(j,.086*X,top+.052,.086*Z)
        p.setXYZ(9+j,w*X,top-h+.049+.071*bulge,w*Z)
        p.setXYZ(18+j,rim*X,y+.043+.126*bulge,rim*Z)
      }
      p.needsUpdate=true
      cloth.computeVertexNormals()
      cloth.computeBoundingSphere()
    }
    ribs.userData.anchor=[w,top-h,0]
    canopy.userData.anchor=[-.311*w,top-h+.112,.951*w]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.114,0,7.943,.323,.229,1.136],
      runner:[0,runner.position.y,0,3.149,.317,.23],
      ribs:[.754,1.17,0,5.113,.411,-.311],
      canopy:[0,1.471,0,7.863,.419,.688,1.182]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{runner,ribs,canopy},update,view}
}
