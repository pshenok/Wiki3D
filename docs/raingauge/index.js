import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,mesh,box,cyl,bead,trim,annulus,steel,light,teal,brass,tau} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,.36,0,3.04,5.92,.32,.36])
  const funnel=w.detail('funnel',[0,1.94,.89],[0,1.7,0,3.35,3,.46,.84])
  const tube=w.detail('tube',[0,0,.36],[0,-.27,0,2.16,3.63,.16,.04])
  const shell=w.detail('overflow',[-1.01,-1.54,0],[0,-1.42,0,3.35,2.26,-.47,.46])
  const water=paint(0x25b7ff,.17),enamel=paint(0x2f7187)
  function wall(p,m,top,base,h,y,gap){
    const mat=m.clone()
    mat.side=T.DoubleSide
    mesh(p,mat,new T.CylinderGeometry(top,base,h,56,1,true,gap,tau-2*gap),0,y,0)
  }
  wall(funnel,steel,1.2,.188,.55,1.635,.0)
  wall(funnel,teal,1.2,1.2,.26,2.04,0)
  wall(funnel,steel,.188,.188,.28,1.22,0)
  wall(shell,enamel,1.24,1.24,3.96,-.115,1.36)
  wall(tube,light,.39,.39,3.22,-.425,1.6)
  for(const [p,y,r] of [[tube,1.185,.39],[shell,-2.04,1.24],[funnel,2.17,1.2]]){
    trim(p,brass,r,.042,0,y,0).rotation.x=Math.PI/2
  }
  cyl(shell,steel,1.287,.142,0,-2.093,0,48,'y')
  for(let i=0;i<=40;i++){
    box(tube,i%4?light:brass,i%4?.113:.282,.023,.04,.313,-2.01+i*.0796,.329)
  }
  const level=cyl(tube,water,1.2/Math.sqrt(10),1,0,0,0,40,'y')
  const pond=annulus(shell,water,.411,1.217,.072,0,.003)
  pond.rotation.x=-Math.PI/2
  for(let i=0;i<15;i++){
    const r=Math.sqrt(i/16),a=i*2.4
    const drop=bead(funnel,water,.05,r*Math.cos(a),0,r*Math.sin(a),10)
    drop.scale.y=2
    w.motion.push(t=>{drop.position.y=3.12-(t*2+i*.733)%1.17})
  }
  w.motion.push(t=>{
    const volume=5.63*(t%9)/9
    const h=Math.min(3.18,volume+.02)
    level.position.y=-2.018+h/2
    level.scale.y=h
    pond.visible=volume>3.18
    pond.position.y=-1.994+Math.max(0,volume-3.18)/9
  })
  return w
}
