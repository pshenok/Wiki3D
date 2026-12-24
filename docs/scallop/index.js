import {scene,points} from '../lib/organics.js'
const {sin,cos,PI,abs}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const valves=part('valves',[0.92,1.36,0.91])
  const eyes=part('eyes',[0.72,0.04,1.76])
  const muscle=part('muscle',[0,0.22,0.17])
  const upper=group(valves,[0,0,-1.714]),lower=group(valves,[0,0,-1.714])
  const curve=(u,v,s)=>{
    const a=2.603*(v-.5),r=(3.61-1.63*abs(2*v-1)**2)*u
    return [r*sin(a),s*(.046+.441*sin(PI*u)+u*(.058+.043*cos(36*PI*v))),r*cos(a)]
  }
  for(const s of [-1,1]){
    const p=s>0?upper:lower
    sheet(p,33,176,(u,v)=>curve(u,v,s),s>0?0xe88565:0xffcb8e)
    for(let j=0;j<=18;j++)tube(p,points(18,u=>curve(u,j/18,s)),u=>.018+.033*u,0xffce8e,21,6)
    for(let j=0;j<4;j++)tube(p,points(96,v=>curve(.49+.135*j,v,s)),.014,0xffdea4,98,4)
    for(let d of [-1,1])oval(p,[d*.54,0,.22],[.646,.116,.256],0xd67a4a,18)
    batch(p)
  }
  oval(root,[0,-.127,.065],[1.56,.227,1.717],0xed9e51,28)
  const adductor=group(muscle,[0,-.36,.171])
  oval(adductor,[0,.53,0],[.69,.729,.62],0xffedb4,30)
  for(let i=0;i<38;i++){
    const a=(i/37-.5)*3.245,p=[1.695*sin(a),-.068,1.72*cos(a)]
    oval(eyes,p,.104,0x383c64)
    oval(eyes,[p[0]*1.032,.006,p[2]*1.032],.073,0x28c4f1)
    oval(eyes,[p[0]*1.042,.046,p[2]*1.042],.028,0x0b2f56)
    tube(eyes,[p,[p[0]*1.12,-.031,p[2]*1.12],[p[0]*1.19,.055,p[2]*1.19]],t=>.031*(1-t),0xffac61,7)
  }
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"valves":[0,0.33,0.3,4.07,0.43,0.81],"eyes":[0.25,0.01,1.45,2.8,0.12,0.31],"muscle":[0,0.14,0.21,2.89,-0.53,0.045]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    const angle=.36+.198*sin(t*2.19)
    upper.rotation.x=-angle
    adductor.scale.y=.68+1.56*angle
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.33,0.08,5.17,4.91,0.29,0.54]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
