import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube}=scene()
  const mantle=part('mantle',[1.51,0.58,0.38])
  const arms=part('arms',[-1.61,0.26,0.39])
  const clubs=part('clubs',[-3.99,0.32,0.65])
  const rust=0xb64753
  tube(mantle,[[0,0,0],[1.87,0,0],[3.99,0,0]],u=>.711*(1-u**2)+.15*sin(PI*u),rust,58,26)
  oval(root,[-.43,0,0],[.799,.611,.646],0xeb7962,30)
  for(let s of [-1,1]){
    oval(root,[-.64,.016,s*.548],.337,0xdbb568,26)
    oval(root,[-.704,.016,s*.657],.269,0x0d1934,22)
    oval(root,[-.804,.136,s*.861],.058,0xffffff)
    oval(mantle,[2.78,.04,s*.59],[1.13,.086,.803],0xec7155,26).rotation.y=-.09*s
    tube(clubs,[[-.91,0,s*.316],[-2.38,-.106,s*.55],[-3.841,.179,s*.79]],.075,0xed9078)
    oval(clubs,[-3.91,.195,s*.798],[.451,.144,.184],0xec7155,22)
    for(let i=0;i<24;i++)oval(mantle,[.13+.093*i,.366,s*(.619-.011*i+.099*sin(.16*i))],.042,0xffbd8b,8)
  }
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    tube(arms,points(12,u=>[-.866-1.62*u,(.316+.416*u)*sin(a)+.153*sin(6*u),(.316+.355*u)*cos(a)]),u=>.124-.113*u,rust,19)
  }
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"mantle":[1.68,0,0,4.72,0.37,0.48],"arms":[-1.72,0,0,2.73,-0.68,0.39],"clubs":[-3.65,0.03,0,2.74,0.22,0.46]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    clubs.scale.x=1+.075*sin(t*2.5)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[-0.31,0.02,0,9.54,4.81,-0.44,0.51]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
