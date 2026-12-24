import {scene,TAU} from '../lib/organics.js'
const {sin,cos}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const tentacles=part('tentacles',[1.52,1.72,0.62])
  const mouth=part('mouth',[0,1,0])
  const foot=part('foot',[0,-0.86,1])
  oval(foot,[0,-.87,0],[1.44,.27,1.41],0xdd5d52,36)
  sheet(root,64,26,(u,v)=>{
    const a=u*TAU,r=.91+.44*(v*2-1)**2+.04*sin(a*22)
    return [r*sin(a),-.84+1.68*v,r*cos(a)]
  },0xd93b62,true)
  oval(mouth,[0,.87,0],[1.36,.134,1.36],0xff9c68,42)
  for(let i=0;i<3;i++)oval(mouth,[0,1+i*.037,0],[.5-.086*i,.082,.27-.087*i],[0xffcf55,0xde6262,0x731641][i],28)
  const waving=[]
  for(let i=0;i<72;i++){
    const a=i*2.4,r=.66+.011*i,h=.8+.52*sin(i*13)**2
    const p=group(tentacles,[r*sin(a),.827,r*cos(a)])
    p.rotation.y=a
    tube(p,[[0,0,0],[.055,h*.43,.2],[-.05,h*.84,.58],[-.21,h,.66]],u=>.115-.072*u,i%3?0x38b4ac:0x93dd88,14)
    oval(p,[-.21,h,.66],.084,0xf597a6,10)
    waving.push(p)
  }
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"tentacles":[1.35,1.45,0.62,2.41,0.51,0.56],"mouth":[0,1,0,2,0.02,1.48],"foot":[0,-0.73,0,3.3,0.33,-0.26]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    waving.forEach((p,i)=>p.rotation.z=.158*sin(2*t+i*2.4))
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.68,0,5.4,5.18,0.31,0.66]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
