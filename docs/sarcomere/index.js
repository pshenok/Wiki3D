import {scene} from '../lib/organics.js'
const {sin,cos,PI}=Math
const light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd,blue=0x3e96e4,red=0xe74e43,gold=0xffb62c,pink=0xf28f84,wine=0x942f47
export function create(){
  const {root,targets,part,group,oval,tube,rim,batch}=scene()
  const zdiscs=part('zdiscs',[-2.93,0.72,0])
  const actin=part('actin',[2,-0.54,0.36])
  const myosin=part('myosin',[0,0.05,0.12])
  const discs=[],bundles=[]
  for(const side of [-1,1]){
    const a=group(zdiscs),b=group(actin)
    discs.push(a)
    bundles.push(b)
    oval(a,[0,0,0],[.147,1.38,1.38],cart,22)
    rim(a,u=>[0,1.364*cos(u),1.364*sin(u)],.076,blue)
    for(let i=0;i<6;i++){
      const y=.814*cos(i*PI/3),z=.814*sin(i*PI/3)
      tube(b,[[0,y,z],[-side*2.05,y,z]],.05,tan,5)
      for(let j=0;j<18;j++)for(const k of [-1,1]){
        oval(b,[-side*(j*.111+.055),y+.066*k*cos(j*.53),z+.066*k*sin(j*.53)],.083,k<0?gold:light,8)
      }
    }
    batch(a)
    batch(b)
  }
  tube(myosin,[[-1.82,0,0],[0,0,0],[1.82,0,0]],u=>.205+.12*sin(PI*u),wine,22,15)
  for(const s of [-1,1])for(let i=0;i<36;i++){
    const x=s*(.384+.038*i),y=cos(i*PI/3),z=sin(i*PI/3)
    tube(myosin,[[x,.17*y,.17*z],[x,.392*y,.392*z],[x-.127*s,.558*y,.558*z]],.051,pink,6)
    oval(myosin,[x-.13*s,.583*y,.583*z],[.116,.096,.092],red,10)
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){
    const distance=2.971+.471*cos(t*1.45)
    for(let i=0;i<2;i++)discs[i].position.x=bundles[i].position.x=(2*i-1)*distance
    zdiscs.userData.anchor[0]=-distance
    actin.userData.anchor[0]=distance-.9
    phase=t
  }
  let phase=0
  const frames={
    zdiscs:[-2.45,0,0,3.8,3.6,-0.51,0.27],
    actin:[1.97,-0.24,0,3.83,3.23,0.13,0.42],
    myosin:[0,0,0,4.8,3.34,-0.14,0.14]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0,0,8.18,4.35,-0.22,0.21]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
