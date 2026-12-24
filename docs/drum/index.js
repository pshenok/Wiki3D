import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,trim,annulus,circle,steel,light,dark,brass,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),red=paint(0xcd3844,.32,.221),ivory=paint(0xfdf2dd,.137,.681)
  const head=group(root,[.27,.93,.771]),shell=group(root,[.71,-.096,1.918]),wires=group(root,[.162,-.986,-1.236])
  cyl(shell,red,2.095,1.729,0,0,0,76,'y')
  for(const s of [-1,1]){
    const rim=group(shell,null,0,s*.933,0)
    rim.rotation.x=Math.PI/2
    annulus(rim,steel,2.013,2.205,.189)
    for(const y of [.266,.624])trim(shell,brass,2.104,.02,0,s*y,0,88).rotation.x=Math.PI/2
  }
  circle(10,2.265,(x,z,a)=>{
    const g=group(shell,null,x,0,z)
    g.rotation.y=-a
    box(g,dark,.26,.743,.239,-.065,0,0)
    box(g,steel,.157,.688,.166,.054,0,0)
    cyl(g,light,.041,2.086,0,0,0,12,'y')
    for(const s of [-1,1]){
      cyl(g,steel,.119,.137,0,.938*s,0,16,'y')
      cyl(g,dark,.067,.081,0,1.048*s,0,6,'y')
    }
  })
  const skins=[-1,1].map(s=>{
    const geo=new T.RingGeometry(0,2.043,72,16)
    if(s<0)geo.rotateX(Math.PI)
    geo.rotateX(-Math.PI/2)
    const skin=mesh(head,ivory,geo,0,.973*s,0)
    return {s,geo}
  })
  for(let i=-4;i<=4;i++){
    const curve=Array.from({length:326},(_,j)=>new T.Vector3(i*.081+.022*Math.cos(tau*j/6),-.026+.021*Math.sin(tau*j/6),3.759*j/325-1.8795))
    mesh(wires,steel,new T.TubeGeometry(new T.CatmullRomCurve3(curve),325,.012,5))
  }
  wires.position.y=-.973
  wires.userData.anchor=[0,-.053,-1.134]
  for(const s of [-1,1])box(shell,brass,.811,.079,.232,0,-1.014,1.927*s)
  function update(t=0){
    for(const {s,geo} of skins){
      const p=geo.attributes.position
      const a=(s===1?.106:.029)*Math.sin(5.72*t)
      for(let i=0;i<p.count;i++){
        const r=Math.hypot(p.getX(i),p.getZ(i))
        p.setY(i,a*(1-(r/2.043)**2))
      }
      p.needsUpdate=true
      geo.computeVertexNormals()
    }
    wires.position.y=-.973-.016*Math.abs(Math.sin(8.7*t))
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0,0,5.899,.426,.489,1.156],
      head:[0,.85,0,5.321,.516,.888,1.145],
      shell:[0,.017,1.74,3.871,.058,.099],
      wires:[0,-.97,.02,5.126,.561,-1.138]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{head,shell,wires},update,view}
}
