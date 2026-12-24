import {scene,TAU,points} from '../lib/organics.js'
const {sin,cos,PI}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd
export function create(){
  const {root,targets,part,oval,tube,sheet,batch}=scene()
  const blade=part('blade',[-1.11,-0.63,-0.251])
  const collar=part('collar',[-0.81,1.622,0.631])
  const ball=part('ball',[0.3,0.31,0.31])
  // The blade tapers toward its inferior angle.
  const edge=(u,v)=>[-2.312+.841*u+(3.164*(1-u)+.124)*v,1.03-3.885*u+.129*sin(PI*v),-.746+.213*sin(v*PI)+.514*v]
  sheet(blade,34,27,edge,bone)
  for(const i of [0,1]){
    tube(blade,points(26,t=>edge(t,i)),.119,light)
    tube(blade,points(22,t=>edge(i,t)),.113,light)
  }
  tube(blade,[[-2.19,.119,-.784],[-.684,.538,-.794],[.435,1.013,-.552],[1.09,1.504,-.024],[1.762,1.584,.067]],u=>.123+.143*u,light,33,16)
  oval(blade,[.792,.436,-.161],[.323,.745,.572],bone,27)
  oval(blade,[.991,.426,-.04],[.14,.606,.5],cart,27)
  tube(blade,[[.47,.565,.01],[.71,1.063,.48],[1.219,1.054,.712]],.155,bone)
  tube(collar,[[-2.91,1.43,.725],[-2.107,1.671,1.041],[-.871,1.631,.879],[.28,1.426,.385],[1.468,1.61,.424]],u=>.153+.054*cos(TAU*u),light,38,21)
  for(const p of [[-2.91,1.43,.725],[1.468,1.61,.424]])oval(collar,p,[.246,.228,.211],bone,24)
  ball.position.set(1.752,.456,.033)
  oval(ball,[0,0,0],.72,cart,32)
  oval(ball,[.25,-.103,.02],[.666,.759,.715],bone,29)
  oval(ball,[.799,-.106,.06],[.323,.557,.411],light,26)
  tube(ball,[[.527,-.269,.051],[.63,-1.24,.031],[.752,-3.262,.031]],u=>.361+.283*(1-u)**4,bone,32,24)
  oval(ball,[.752,-3.262,.031],[.37,.042,.369],tan,23)
  for(const g of Object.values(targets))batch(g)
  function update(t=0){
    ball.rotation.x=-.367-.358*sin(t*1.17)
    ball.rotation.z=.082+.091*sin(t*1.17)
    phase=t
  }
  let phase=0
  const frames={
    blade:[-0.868,-0.388,-0.391,4.92,5.52,-0.38,0.19],
    collar:[-0.491,1.64,0.427,5.69,2.92,0.23,0.77],
    ball:[1.67,0.44,0.26,3.91,4.1,0.56,0.16]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0.32,-0.51,0.24,8.11,6.15,-0.35,0.26]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
