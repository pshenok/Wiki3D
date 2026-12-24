import {scene} from '../lib/organics.js'
const {sin,cos,PI}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd
export function create(){
  const {root,targets,part,oval,tube,batch}=scene()
  const fork=part('fork',[-0.62,1.32,0])
  const talus=part('talus',[0,0.077,0.812])
  const heel=part('heel',[0,-1.334,-0.67])
  tube(fork,[[-.177,3.291,.198],[-.208,1.562,.084],[-.073,.773,.009]],u=>.328+.344*u**3,bone,31,26)
  oval(fork,[-.177,3.291,.198],[.336,.052,.341],tan,22)
  oval(fork,[-.136,.704,0],[.866,.369,.749],light,29)
  oval(fork,[-.781,.394,.026],[.257,.493,.483],bone,23)
  tube(fork,[[.777,3.343,-.131],[.797,1.241,-.162],[.944,.03,-.143]],u=>.143+.14*u**4,bone,33,19)
  oval(fork,[.87,.119,-.127],[.322,.592,.396],light,28)
  oval(fork,[.777,3.343,-.131],[.16,.042,.158],tan)
  oval(talus,[0,-.073,0],[.73,.536,.893],cart,29)
  oval(talus,[0,-.326,.272],[.681,.462,1.057],bone,24)
  oval(talus,[-.178,-.583,1.177],[.556,.466,.602],light,25)
  oval(heel,[0,-1.047,-.313],[.761,.736,1.578],bone,34)
  oval(heel,[0,-1.306,-1.218],[.664,.664,.879],light,26)
  oval(heel,[.179,-.886,.661],[.608,.449,.627],bone,25)
  for(let i=-1;i<=1;i++){
    const x=i*.438
    oval(heel,[x,-1.077,1.66],[.342,.368,.56],light,19)
    tube(heel,[[x,-1.17,1.982],[x*1.32,-1.346,2.64],[x*1.49,-1.565,3.08]],u=>.151+.075*cos(PI*u)**2,bone,21,15)
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){
    heel.rotation.x=talus.rotation.x=.074+.24*sin(t*1.641)
    phase=t
  }
  let phase=0
  const frames={
    fork:[0,0.68,0,3.94,3.95,0.609,0.173],
    talus:[0,-0.255,0.372,3.741,3.096,0.688,0.16],
    heel:[0,-1.011,0.148,5.116,3.603,1.022,0.243]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.47,0.74,6.69,6.81,1.11,0.194]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
