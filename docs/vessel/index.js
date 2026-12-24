import {scene,TAU,points} from '../lib/organics.js'
const {sin,cos}=Math
const light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd,blue=0x3e96e4,red=0xe74e43,pink=0xf28f84,wine=0x942f47
export function create(){
  const {root,targets,part,oval,tube,rim,sheet,batch}=scene()
  const intima=part('intima',[0,2.46,1.27])
  const media=part('media',[-1.51,0.257,0.851])
  const outer=part('outer',[1.59,-1.752,1])
  for(const [g,r,R,h,c,d] of [[intima,1.18,1.312,2.73,cart,blue],[media,1.312,1.919,1.39,pink,wine],[outer,1.92,2.173,-.392,light,tan]]){
    const p=(u,v,f)=>[sin(TAU*u)*f,v,cos(TAU*u)*f]
    for(const x of [r,R])sheet(g,53,4,(u,v)=>p(u,-2.817+(h+2.817)*v,x),c,true)
    for(const y of [-2.817,h])sheet(g,53,3,(u,v)=>p(u,y,r+(R-r)*v),d,true)
    if(g===media)for(let i=0;i<24;i++)rim(g,u=>p(u/TAU,-2.8+i*.177+.081*sin(2*u),R),.068,i%2?red:wine,37)
    else for(let i=0;i<23;i++){
      tube(g,points(28,u=>p((i+.18*sin(u*11))/23+(g===outer?u*.2*(i%2?1:-1):0),-2.817+(h+2.817)*u,R)),.034,d,29,6)
    }
  }
  for(let i=0;i<6;i++)oval(intima,[.684*sin(i*4),2.23+.116*i,.56*cos(4*i)],[.328,.105,.336],red,14).rotation.z=i*.5
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    intima:[0,1.8,0,4.4,4.5,0.04,0.69],
    media:[0,0.14,0,5,4.1,-0.24,0.25],
    outer:[0,-1.41,0,5.24,4.17,0.27,0.21]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0,0,5.53,7.64,-0.28,0.41]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
