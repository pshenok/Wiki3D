import {scene} from '../lib/organics.js'
const {sin}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd
export function create(){
  const {root,targets,part,oval,tube,batch}=scene()
  const femur=part('femur',[0.66,0.3,0.59])
  const shin=part('shin',[-0.53,-1.67,0.15])
  const patella=part('patella',[0,0,1.15])
  tube(femur,[[.17,3.46,-.1],[.11,2.37,.101],[0,1.06,0],[0,.214,0]],u=>.39+.46*u**3,bone,39,28)
  oval(femur,[.17,3.46,-.1],[.398,.06,.397],tan,28)
  for(const s of [-1,1]){
    oval(femur,[.507*s,.13,-.07],[.61,.84,.843],bone,28)
    oval(femur,[.503*s,-.126,-.05],[.57,.608,.789],cart,28)
    oval(shin,[.51*s,-.932,-.087],[.661,.219,.721],bone,25)
    oval(shin,[.51*s,-.761,-.087],[.58,.083,.66],cart,25)
  }
  tube(shin,[[0,-.987,0],[0,-1.62,.027],[0,-2.52,.1],[0,-3.46,.034]],u=>.337+.54*(1-u)**3,bone,34,26)
  oval(shin,[0,-3.46,.034],[.341,.068,.341],tan,24)
  tube(shin,[[-1.021,-1.145,-.196],[-1.02,-1.77,-.233],[-.876,-3.48,-.212]],u=>.141+.091*(1-u)**4,light)
  oval(shin,[-1.019,-1.269,-.196],[.264,.346,.27],light)
  oval(patella,[0,.01,.938],[.513,.626,.256],light,32)
  oval(patella,[0,-.393,.893],[.32,.371,.194],bone,25)
  oval(patella,[0,.01,.762],[.44,.51,.134],cart,26)
  for(const g of Object.values(targets))batch(g)
  function update(t=0){
    const angle=.44+.394*sin(t*1.22)
    shin.rotation.x=angle
    patella.rotation.x=angle*.56
    phase=t
  }
  let phase=0
  const frames={
    femur:[0,0.5,0,3.94,3.84,0.46,-0.32],
    shin:[0,-1.69,-0.44,3.8,4.1,0.82,0.33],
    patella:[0,-0.31,0.79,2.84,3.27,0.8,0.25]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.1,-0.32,4.67,7.92,0.72,0.26]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
