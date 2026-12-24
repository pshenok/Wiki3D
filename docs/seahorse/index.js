import {scene,points} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const snout=part('snout',[-1.04,1.36,0])
  const dorsal=part('dorsal',[0.87,0.16,0])
  const tail=part('tail',[0.32,-1.66,0])
  const amber=0xe88a22,cream=0xffd36a
  tube(root,[[-.41,1.78,0],[.03,1.62,0],[.26,1.21,0],[.17,.69,0],[.09,.23,0],[.18,-.28,0],[.43,-.83,0]],t=>.248+.254*sin(PI*t)**2,amber,48,16)
  oval(root,[-.121,.236,.004],[.52,.79,.394],cream,26)
  oval(root,[-.4,1.73,0],[.545,.412,.336],amber,26)
  tube(snout,[[-.69,1.64,0],[-1.04,1.43,0],[-1.428,1.25,0]],t=>.13+.116*(1-t)**3+.028*t**7,cream)
  oval(snout,[-1.431,1.242,0],[.039,.116,.116],0x532e22).rotation.z=.48
  for(let s of [-1,1]){
    oval(root,[-.6,1.794,s*.286],.152,cream)
    oval(root,[-.625,1.794,s*.362],.106,0x203337)
    oval(root,[-.666,1.823,s*.449],.031,0xffffff)
    for(let i=0;i<5;i++)oval(root,[-.242+i*.103,2.071-.061*i,s*.078],[.082,.177,.078],amber).rotation.z=-.46
    for(let i=0;i<12;i++){
      let u=i/11
      oval(root,[.151+.112*cos(5*u),1.37-1.926*u,s*(.309-.094*cos(6*u))],.045,cream)
      oval(root,[.285+.34*sin(PI*u),1.54-2.29*u,s*.069],[.121,.105,.107],cream)
    }
  }
  const scroll=t=>[.41+(1.09-.97*t)*cos(1.57-8.61*t),-1.542+(.81-.734*t)*sin(1.57-8.61*t),0]
  tube(tail,points(66,scroll),t=>.269-.236*t,amber,94,14)
  for(let i=0;i<29;i++)oval(tail,scroll(i/29),.279-.232*i/29,cream,14)
  const fan=group(dorsal,[.46,.14,0])
  for(let i=0;i<12;i++){
    const q=i/11
    tube(fan,[[0,.411-.723*q,0],[.253,.478-.734*q,0],[.469+.16*sin(PI*q),.455-.762*q,0]],.021,0xffc16b,8)
  }
  sheet(fan,18,18,(u,v)=>[u*(.469+.16*sin(PI*v)),.411-.723*v+u*(.044-.039*v),0],0xffaf4b)
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"snout":[-0.82,1.59,0,2,-0.39,0.23],"dorsal":[0.62,0.13,0.03,1.58,0.27,0.24],"tail":[0.35,-1.43,0,2.69,0.35,0.17]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    fan.rotation.y=.48*sin(17*t)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[-0.1,0.18,0,3.82,5.67,-0.35,0.15]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
