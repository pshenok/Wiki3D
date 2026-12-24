import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,trim,circle,steel,light,dark,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),wheel=group(root,[1.926,-1.213,.67]),wall=group(root,[1.179,.544,.901]),rim=group(root,[.57,2.131,.441])
  const fired=paint(0xd7643a,.051,.542),salt=paint(0xffaa65,.071,.434)
  fired.side=T.DoubleSide
  const disk=group(wheel)
  cyl(root,dark,2.47,.29,0,-1.718,0,64,'y',2.384)
  cyl(root,teal,1.731,.938,0,-2.261,0,48,'y',1.003)
  cyl(root,brass,.284,.638,0,-1.522,0,32,'y')
  cyl(disk,steel,2.143,.254,0,-1.318,0,72,'y')
  for(const r of [1.52,1.767,2.039])trim(disk,dark,r,.012,0,-1.19,0,72).rotation.x=Math.PI/2
  circle(12,1.889,(x,z,a,i)=>{box(disk,i%3?light:teal,.183,.014,.071,x,-1.186,z).rotation.y=-a})
  const rows=45,n=64,form=new T.PlaneGeometry(1,1,n,rows*2+1)
  mesh(wall,fired,form)
  const lip=trim(rim,salt,1,.091,0,0,0,64)
  lip.rotation.x=Math.PI/2
  cyl(wall,fired,.873,.177,0,-1.1,0,64,'y')
  const bands=[.196,.224,.673,.694,.717,.883].map(u=>{
    const ring=trim(wall,salt,1,.015,0,0,0,64)
    ring.rotation.x=Math.PI/2
    return {u,ring}
  })
  function update(t=0){
    disk.rotation.y=-t*1.393
    const q=.5+.5*Math.cos(.994*t),height=1.938+1.407*q
    const rad=u=>.828+.528*Math.sin(Math.PI*u)+q*(.339*Math.sin(u*tau)-.278*u+.128*Math.pow(u,12))
    const p=form.attributes.position
    for(let j=0;j<=2*rows+1;j++){
      const inside=j>rows,u=(inside?2*rows+1-j:j)/rows
      const r=rad(u)-(inside?.234-.104*q:0)+.012*Math.sin(26*Math.PI*u)
      for(let i=0;i<=n;i++){
        const a=tau*i/n
        p.setXYZ(j*(n+1)+i,r*Math.sin(a),-1.117+height*u,r*Math.cos(a))
      }
    }
    p.needsUpdate=true
    form.computeVertexNormals()
    form.computeBoundingSphere()
    for(const {u,ring} of bands){
      const r=rad(u)+.006
      ring.position.y=-1.117+height*u
      ring.scale.set(r,r,1)
    }
    const opening=rad(1)-.062
    lip.position.y=-1.117+height
    lip.scale.set(opening,opening,1)
    rim.userData.anchor=[opening*.707,lip.position.y,opening*.707]
    wall.userData.anchor=[rad(.4)*.8,-1.117+height*.4,rad(.4)*.6]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.135,0,6.967,.416,.329],
      wheel:[0,-1.38,0,5.944,.488,.468,1.16],
      wall:[0,.311,0,4.662,.341,.233],
      rim:[0,lip.position.y-.179,0,3.518,.584,.91]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{wheel,wall,rim},update,view}
}
