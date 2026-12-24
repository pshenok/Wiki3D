import {scene} from '../lib/organics.js'
const {sin,cos}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd,gold=0xffb62c
export function create(){
  const {root,targets,part,oval,tube,rim,batch}=scene()
  const humerus=part('humerus',[0.43,0.45,0])
  const ulna=part('ulna',[0.411,-0.55,-0.45])
  const radius=part('radius',[-0.551,-1.49,0.04])
  tube(humerus,[[.096,3.14,.04],[.13,2.12,-.081],[.049,1.2,-.14],[0,.06,0]],u=>.361+.328*u**3,bone,36,24)
  oval(humerus,[.096,3.14,.04],[.361,.052,.361],tan,28)
  oval(humerus,[-.511,.008,0],.482,cart,28)
  for(const s of [-1,1]){
    oval(humerus,[s*.614,.32,-.045],[.392,.474,.445],bone,24)
    oval(humerus,[.335+.258*s,.01,0],[.302,.56,.561],cart,24)
  }
  tube(ulna,[[.31,.424,-.52],[.31,-.122,-.689],[.312,-.59,-.405],[.31,-.724,.112],[.33,-.61,.454]],.244,bone,25,18)
  oval(ulna,[.314,.413,-.518],[.285,.22,.226],light,22)
  tube(ulna,[[.329,-.76,-.242],[.357,-1.67,-.11],[.371,-3.33,-.217]],u=>.184+.209*(1-u)**2,bone,22,20)
  oval(ulna,[.371,-3.33,-.217],[.188,.033,.186],tan,18)
  tube(radius,[[-.524,-.621,.022],[-.531,-1.31,.046],[-.598,-2.38,.124],[-.51,-3.29,.106]],u=>.16+.147*(u-.27)**2,light,37,17)
  oval(radius,[-.524,-.661,.022],[.364,.169,.364],light,24)
  oval(radius,[-.524,-.524,.022],[.342,.081,.342],cart,24)
  oval(radius,[-.51,-3.29,.106],[.243,.046,.243],tan,18)
  rim(radius,a=>[-.524+.367*cos(a),-.683,.022+.367*sin(a)],.061,gold)
  for(const g of Object.values(targets))batch(g)
  function update(t=0){
    ulna.rotation.x=radius.rotation.x=-.764-.669*sin(t*1.08)
    phase=t
  }
  let phase=0
  const frames={
    humerus:[0,0.31,0,3.53,3.06,-0.51,0.29],
    ulna:[0.27,-0.41,0.12,3.44,3.24,-0.65,0.28],
    radius:[-0.515,-1.016,0.94,3.96,3.66,-1.11,0.27]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.15,0.74,5.92,7.38,-0.93,0.16]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
