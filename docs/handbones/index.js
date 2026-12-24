import {scene,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
const bone=0xf2d3a0,light=0xffe8ba
export function create(){
  const {root,targets,part,add,oval,tube,batch}=scene()
  const carpals=part('carpals',[-0.896,-2.576,0.164])
  const palm=part('palm',[0.202,-0.918,0.17])
  const digits=part('digits',[0.347,2.691,0.11])
  // Thumb on the right. The pea-shaped pisiform sits in front of the triquetrum.
  const wrist=[[-.91,-2.824,.009],[.026,-2.974,-.122],[.83,-2.83,.063],[-1.131,-2.814,.472],[-1.091,-2.156,.149],[-.342,-2.097,-.101],[.423,-2.113,-.028],[1.081,-2.16,.232]]
  wrist.forEach(([x,y,z],i)=>{
    const b=oval(carpals,[x,y,z],i===3?[.273,.281,.244]:[.401+(i===0?.061:0),.372,.323],i%2?light:bone,17)
    b.rotation.z=.318*sin(i)
  })
  const segment=(g,a,b,r)=>{
    const p=V(a).lerp(V(b),.119),q=V(b).lerp(V(a),.119)
    tube(g,[p.toArray(),q.toArray()],u=>r*(.643+.309*cos(PI*u)**4),bone,12,13)
    for(const v of [p,q])oval(g,v.toArray(),[r,r*.871,r*.93],light,16)
  }
  for(let j=0;j<5;j++){
    const thumb=j===4,x=j-1.524
    const start=[x*.674,-1.907,.124*x*x],base=thumb?[2.111,-.811,.64]:[x*.889,.687-.211*x*x,.11*x*x]
    segment(palm,start,base,.263)
    let a=V(base)
    const lens=thumb?[1.063,.936]:[1.313,.861,.676]
    for(const [k,len] of lens.entries()){
      const d=V(thumb?[.418,1,.194]:[x*.081,1,.153+k*.078]).normalize().multiplyScalar(len*(j===0?.802:j===2?1.114:1))
      const b=a.clone().add(d)
      segment(digits,a.toArray(),b.toArray(),.215-k*.023)
      a=b
    }
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    carpals:[-0.122,-2.51,0,4.173,2.691,-0.272,0.483],
    palm:[0.257,-0.767,0,5.302,3.521,-0.303,0.29],
    digits:[0.119,1.723,0.342,6.643,5.419,0.387,0.354]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0.133,0.353,0,6.71,8.62,-0.256,0.147]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
