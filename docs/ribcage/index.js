import {scene,points,curve} from '../lib/organics.js'
const {sin,cos,PI}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,cart=0x6cdbcd
export function create(){
  const {root,targets,part,oval,tube,batch}=scene()
  const ribs=part('ribs',[-2.92,0.41,0.88])
  const sternum=part('sternum',[0,0.44,1.89])
  const spine=part('spine',[0,1.12,-1.76])
  const junction=[null,null]
  for(let i=0;i<12;i++){
    const h=2.926-i*.474,w=[1.5,2,2.45,2.79,3,3.18,3.24,3.22,3.05,2.784,2.32,1.963][i]
    const back=-1.56+.21*cos(i*.62)
    oval(spine,[0,h,back],[.42,.23,.381],tan)
    oval(spine,[0,h-.238,back],[.362,.05,.316],cart)
    tube(spine,[[0,h,back],[0,h-.25,back-.64]],u=>.19-.09*u,bone,6)
    for(const s of [-1,1]){
      const end=i<10?2.48:i===10?1.77:1.42
      const p=u=>[s*(.223+w*.938*sin(end*u)),h-.86*u-.21*sin(PI*u),back+1.71*(1-cos(end*u))]
      tube(ribs,points(24,p),u=>.093+.035*sin(u*PI),light,30,10)
      oval(ribs,p(1),.094,bone)
      if(i<10){
        const e=p(1),dest=i<7?[.211*s,2.053-i*.408,1.927]:junction[(s+1)/2]
        const bend=i<7?[.87*e[0],e[1]-.096,1.81]:[e[0]*.94,e[1]+.13,1.82]
        const branch=curve([e,bend,dest])
        tube(sternum,branch,.102,cart,17)
        junction[(s+1)/2]=branch.getPointAt(.45).toArray()
      }
    }
  }
  oval(sternum,[0,2.06,1.92],[.51,.448,.21],light)
  oval(sternum,[0,.72,1.91],[.339,1.463,.181],bone,21)
  oval(sternum,[0,-.791,1.91],[.137,.365,.113],tan)
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    ribs:[0,0.25,0,7.56,6.75,-0.81,0.23],
    sternum:[0,0.35,1.67,3.63,4.96,0.19,0.03],
    spine:[0,0,-1.2,5.62,6.85,2.83,0.22]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,-0.08,0,7.87,7.21,0.38,0.13]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
