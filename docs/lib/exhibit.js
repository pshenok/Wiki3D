import {model} from './forms.js'
const {sin}=Math
// A framed exhibit has one overview and individual camera poses for each detail.
// Pose = x,y,z, projected width and height, horizontal and vertical camera angles.
export function exhibit(overview,{sway=.105}={}){
  const {root,targets,part}=model(),cameras={}
  const motion=[]
  const detail=(id,anchor,pose)=>{
    cameras[id]=pose
    return part(id,anchor)
  }
  let phase=0
  function update(t=0,id=''){phase=t;for(const f of motion)f(t,id)}
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw=.38,pitch=.32]=cameras[id]||overview
    const span=1.13*Math.max(w/aspect,h)*Math.min(aspect,1)
    return {center:[x,y,z],span,yaw:yaw+(id?0:sway*sin(phase*.345)),pitch}
  }
  return {root,targets,update,view,detail,motion}
}
