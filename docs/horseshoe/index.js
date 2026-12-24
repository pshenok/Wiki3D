import {scene} from '../lib/organics.js'
const {sin,cos}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const shield=part('shield',[-1.71,0.46,0.65])
  const eyes=part('eyes',[-1.18,0.74,1.02])
  const telson=part('telson',[2.94,0.17,0])
  const brown=0x94613b
  oval(shield,[-1.28,.1,0],[1.86,.801,1.85],brown,44)
  oval(root,[.69,.12,0],[1.21,.51,1.35],0x775541,32)
  for(let s of [-1,1]){
    tube(shield,[[-1,.25,s*1.33],[-.22,.12,s*1.52],[.93,-.23,s*1.77]],u=>.448*(1-u),brown,24)
    tube(shield,[[-2.41,.65,s*.36],[-1.23,.78,s*.779],[-.26,.54,s*.935]],.101,0xaa7842)
    oval(eyes,[-1.27,.789,s*.965],[.244,.114,.117],0x191f23,24)
    oval(eyes,[-1.31,.859,s*.998],.049,0xc4e1db)
    for(let i=0;i<6;i++){
      const a=.47+i*.18
      tube(root,[[.69+.96*cos(a),.12,s*1.09*sin(a)],[1.02+1.15*cos(a),.12,s*1.58*sin(a)]],u=>.126*(1-u),0xd1a273,6)
    }
    for(let i=0;i<5;i++)tube(root,[[-1.85+i*.39,-.28,0],[-1.91+i*.4,-.59,s*.84],[-1.57+i*.39,-.67,s*1.24]],.115,0xd1a273,8)
  }
  const spike=group(telson,[1.62,.12,0])
  tube(spike,[[0,0,0],[1,.045,0],[2.44,.2,0]],u=>.213*(1-u),0x845337)
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"shield":[-1.36,0.3,0,4.51,-0.59,0.92],"eyes":[-1.4,0.73,0.95,1.73,-0.31,0.66],"telson":[2.69,0.21,0,3.89,0.54,0.62]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    spike.rotation.z=.129*sin(t*1.9)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0.24,0.08,0,7.98,5.71,-0.63,0.78]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
