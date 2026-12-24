import {scene} from '../lib/organics.js'
const {sin,cos}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const antennae=part('antennae',[-3.17,0.16,0.534])
  const claws=part('claws',[-2,0.11,1.82])
  const fan=part('fan',[3.1,0.01,0.31])
  const patina=0x3c6463,rust=0x995544
  oval(root,[-.408,.17,0],[1.138,.737,.752],patina,34)
  for(let i=0;i<6;i++)oval(root,[.5+.346*i,.03,0],[.326,.582-.041*i,.682-.054*i],i%2?patina:0x4e7874,24)
  const flap=group(fan,[2.37,0,0])
  for(let j=-2;j<=2;j++){
    let a=j*.41
    oval(flap,[.532*cos(a),0,.56*sin(a)],[.73,.098,.244],j%2?rust:0xb96446,22).rotation.y=-a
  }
  for(let s of [-1,1]){
    oval(root,[-1.37,.483,s*.313],.144,0x162636,18)
    tube(antennae,[[-1.27,.26,.27*s],[-2.13,.67,.34*s],[-3.87,.14,.751*s]],u=>.067-.054*u,0xd5a071)
    for(let i=0;i<4;i++){
      const x=-.76+i*.396
      tube(root,[[x,.02,s*.41],[x+.2,.216,s*1.046],[x+.43,-.174,s*1.731],[x+.59,-.364,s*1.806]],u=>.109*(1-u**3),rust,18)
    }
    const scale=s>0?1:.714
    tube(claws,[[-1,.09,.46*s],[-1.087,.123,1.216*s],[-1.733,.046,1.65*s]],.202,patina)
    oval(claws,[-2.174,.079,1.73*s],[.751,.322,.479*scale],patina,22)
    for(let j of [-1,1]){
      const x=j*scale
      tube(claws,[[-2.41,.09,(1.698+.247*x)*s],[-2.988,.13,(1.751+.286*x)*s],[-3.464,.112,(1.606+.094*x)*s]],u=>.219*(1-.914*u)*scale,j<0?rust:patina)
    }
  }
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"antennae":[-2.58,0,0,3.42,-0.61,0.65],"claws":[-2.22,0,1.62,3.03,-0.5,1],"fan":[2.64,0.04,0,2.964,0.28,1.2]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    flap.rotation.z=.244*sin(2*t)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[-0.25,0,0,8.43,6.1,-0.42,0.854]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
