import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube}=scene()
  const test=part('test',[1.57,0.192,1])
  const petals=part('petals',[0,0.45,0])
  const spines=part('spines',[-1.8,0,0])
  const surface=(r,a)=>[2.19*r*sin(a),.451*sqrt(1-r*r),2.137*r*cos(a)]
  oval(test,[0,0,0],[2.19,.451,2.137],0xe8b88d,60)
  for(let i=0;i<5;i++){
    for(let s of [-1,1]){
      const arc=u=>surface(.076+.631*u,TAU*i/5+s*.276*sin(PI*u)**.64)
      tube(petals,points(26,arc),.048,0xfcf2bf,36)
      for(let j=1;j<17;j++){
        let [x,y,z]=arc(j/17)
        oval(petals,[x,y+.035,z],.038,0x7a394f,10)
      }
    }
  }
  for(let i=0;i<426;i++){
    const a=2.4*i,r=.79+.206*(i/426),[x,y,z]=surface(r,a)
    tube(spines,[[x,y,z],[x*1.076,y+.127,z*1.076]],u=>.027*(1-u*.64),i%3?0x91506f:0x734674,4,5)
  }
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"test":[0,0,0,4.84,-0.34,0.174],"petals":[0,0.3,0,3.52,0.23,1.47],"spines":[-1.65,0.076,0,1.868,-0.64,0.76]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)

  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0,0,5.14,4.87,0.37,0.983]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
