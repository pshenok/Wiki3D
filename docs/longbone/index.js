import {scene,points} from '../lib/organics.js'
const {sin,cos,PI,abs,exp}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd,red=0xe74e43,gold=0xffb62c,wine=0x942f47
export function create(){
  const {root,targets,part,oval,tube,sheet,batch}=scene()
  const shaft=part('shaft',[-0.734,0.34,0.531])
  const marrow=part('marrow',[0.026,-0.786,0.319])
  const ends=part('ends',[0.456,2.796,0.64])
  const radius=y=>.697+.541*exp(-((abs(y)-3.031)**2)/.648)
  const at=(a,y,f=1)=>[f*radius(y)*sin(a),y,f*radius(y)*cos(a)]
  sheet(shaft,54,51,(u,v)=>at(1.07+4.14*u,6.49*(v-.5)),bone)
  for(const a of [1.07,5.21]){
    sheet(shaft,38,5,(u,v)=>at(a,6.49*(u-.5),.61+.39*v),tan)
    tube(shaft,points(40,u=>at(a,6.49*(u-.5))),.037,light,45)
  }
  tube(marrow,[[0,-2.24,0],[0,0,0],[0,2.24,0]],u=>.423+.121*cos(u*PI)**6,gold,41,25)
  tube(marrow,[[-.54,-1.642,.512],[-.127,-1.004,.461],[.11,-.16,.441],[-.095,.946,.437],[.227,2.171,.449]],.048,red,36)
  for(const s of [-1,1]){
    oval(ends,[0,3.243*s,0],[1.214,.384,1.187],cart,34)
    oval(ends,[0,2.672*s,-.117],[.901,.759,.749],wine,21)
    // Irregular beams stand in for the trabecular network in an open end.
    const pt=(i,j)=>[(i-2.5)*(.19+.027*j)+.077*cos(i*2+j),s*(1.963+.196*j+.057*sin(3*i+j)),.769+.086*sin(i+j*.43)-.092*abs(i-2.5)]
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const a=pt(i,j),b=pt(i,j+1)
      tube(ends,[a,b],.053,light,4,7)
      oval(ends,a,.074,bone,8)
      if(i<5)tube(ends,[a,pt(i+1,j+(i+j)%2)],.048,bone,4,7)
    }
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    shaft:[0,0.264,0,3.63,4.591,0.673,0.396],
    marrow:[0,-0.295,0.009,2.917,4.472,0.34,0.207],
    ends:[0,2.716,0.14,3.542,2.824,0.14,0.317]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.042,0,4.267,8.282,-0.093,0.183]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
