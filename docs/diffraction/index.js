import {T,model,mesh,bar,box,ink,metal,path} from '../lib/forms.js'
const {sin,cos,PI,min,max,sqrt}=Math
// Fraunhofer pattern, with slit width measured in wavelengths.
// The drawing compresses the distance between the slit and the screen.
function intensity(x,width){
  const s=x/sqrt(2.86**2+x*x)
  const beta=PI*width*s
  return Math.abs(beta)<1e-7?1:(sin(beta)/beta)**2
}
export function create(){
  const {root,part,targets}=model()
  const fronts=part('incoming',[1.24,.407,-2.041]),gap=part('slit',[0,.831,-.53])
  const spread=part('diffraction',[1.27,.36,.885]),screen=part('pattern',[0,-.113,2.33])
  const moving=[],slabs=[]
  const body=metal(0x324966),trim=metal(0x809dbb),blue=ink(0x6cdcf2)
  box(root,body,6.65,.152,5.731,0,-1.283,-.38)
  box(root,metal(0x14243b),6.54,.049,5.59,0,-1.191,-.38)
  for(const side of [-1,1]){
    const wall=box(gap,body,1,2.47,.118,0,.05,-.53)
    const border=bar(gap,trim,.072,[0,-1.185,-.53],[0,1.285,-.53])
    slabs.push(w=>{
      wall.scale.x=3.23-w/2
      wall.position.x=side*(1.615+w/4)
      border.position.x=side*w/2
    })
  }
  for(let i=0;i<11;i++){
    const row=bar(fronts,blue,.019,[-2.84,.344,0],[2.84,.344,0])
    moving.push(t=>row.position.z=-3.121+2.53*((i/11+t*.371)%1))
  }
  for(let i=0;i<12;i++){
    const arc=path(spread,ink(0x58e4ec,.761),u=>[sin(1.61*(u-.5)),0,cos(1.61*(u-.5))],.009,33)
    arc.position.set(0,.344,-.53)
    moving.push(t=>{
      const d=.064+2.706*((i/12+t*.344)%1)
      arc.scale.setScalar(d)
    })
  }
  box(screen,metal(0x14233f),6.54,1.382,.107,0,-.488,2.31)
  const stripes=[]
  for(let j=0;j<175;j++){
    const x=(j-87)*.036
    const color=ink(0x5cffff)
    const stripe=box(screen,color,.0368,1,.016,x,-.506,2.38)
    const line=box(screen,ink(0xffc457),.0366,.046,.04,x,0,2.368)
    stripes.push(w=>{
      const value=intensity(x,w)
      color.color.setRGB(.12*sqrt(value),.018+.93*sqrt(value),.034+.966*sqrt(value))
      line.position.y=.226+value
    })
  }
  function update(t=0){
    const w=4.9+1.38*sin(t*.73)
    for(const fn of slabs)fn(w*.167)
    for(const fn of moving)fn(t)
    for(const fn of stripes)fn(w)
  }
  function view(id,aspect=1){
    const [x,y,z,d,p,a]=({incoming:[0,.19,-1.85,6.55/min(1.7,max(1,aspect)),1.27,-.01],slit:[0,.19,-.58,3.72,.467,.192],diffraction:[0,.181,.86,5.64,1.334,.012],pattern:[0,-.121,2.379,7.37/min(1.98,max(1,aspect)),.092,0]})[id]||[0,-.12,-.278,10.11/min(1.24,max(1,aspect)),.785,-.346]
    return {center:[x,y,z],span:d,yaw:a,pitch:p}
  }
  update()
  return {root,targets,update,view}
}
