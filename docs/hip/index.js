import {scene,TAU,points} from '../lib/organics.js'
const {sin,cos,PI,exp}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd
export function create(){
  const {root,targets,part,oval,tube,rim,sheet,batch}=scene()
  const pelvis=part('pelvis',[-1.01,1.907,-0.69])
  const socket=part('socket',[0.054,0.22,0.793])
  const head=part('head',[0.032,0.248,0.58])
  // One hip bone and the top of a femur, viewed from the outer side.
  const wing=(u,v)=>{
    const w=.59+.826*v
    return [-.596-.168*v+.273*sin(PI*u)-.544*v*v,.423+v*(2.209+.519*sin(PI*u)),(u-.544)*w*2-.179]
  }
  sheet(pelvis,28,16,wing,bone)
  tube(pelvis,points(31,u=>wing(u,1)),.211,light,40,16)
  for(const s of [0,1])tube(pelvis,points(24,t=>wing(s,t)),u=>.124+.128*(1-u),bone,30,14)
  tube(pelvis,[[-.633,.992,-.352],[-.741,.114,-.416],[-.794,-1.237,-.465],[-.938,-1.649,.137],[-1.267,-1.366,1.046],[-1.31,-.968,1.318],[-.854,-.352,1.027],[-.58,.088,.497]],u=>.279+.178*cos(2*PI*u)**4,bone,44,22)
  oval(pelvis,[-.594,.138,-.068],[.648,1.07,.936],bone,26)
  const cup=(a,v)=>[-.812*cos(v),.866*sin(v)*sin(a),.866*sin(v)*cos(a)]
  sheet(socket,56,18,(u,v)=>cup(TAU*u,1.561*v),cart,true)
  rim(socket,a=>cup(a,1.561),.093,light,69)
  oval(head,[0,0,0],.744,light,34)
  tube(head,[[.391,-.133,0],[1.107,-.636,.067],[1.617,-1.196,.029],[1.518,-2.54,.039],[1.386,-4.012,.134]],u=>.363+.192*exp(-((u-.371)**2)/.018),bone,46,26)
  oval(head,[1.873,-.773,-.082],[.396,.671,.519],light,24)
  oval(head,[1.122,-1.594,-.27],[.323,.316,.321],bone,23)
  oval(head,[1.386,-4.012,.134],[.37,.059,.37],tan,21)
  for(const g of Object.values(targets))batch(g)
  function update(t=0){
    head.rotation.x=-.253-.319*sin(t*1.18)
    head.rotation.z=.033+.057*sin(t*1.18)
    phase=t
  }
  let phase=0
  const frames={
    pelvis:[-1.047,0.55,-0.16,5.24,6.34,0.762,0.331],
    socket:[0.13,0,0,3.74,3.44,1.194,0.12],
    head:[0.814,-0.311,0,4.242,3.791,0.53,0.22]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,-0.32,0,7.43,8.63,0.73,0.274]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
