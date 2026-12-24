import {scene,TAU,points} from '../lib/organics.js'
const {sin,cos}=Math
const bone=0xf2d3a0,light=0xffe8ba,blue=0x3e96e4,red=0xe74e43,gold=0xffb62c,wine=0x942f47
export function create(){
  const {root,targets,part,oval,tube,sheet,batch}=scene()
  const layers=part('layers',[-1.9,0.4,1])
  const canal=part('canal',[0,1.78,0.18])
  const cells=part('cells',[1.31,0.02,1])
  for(let i=0;i<6;i++){
    const r=.54+i*.28,y=2.39-i*.27,c=[light,bone,0xdcae72][i%3]
    const at=(t,h,R=r+.28)=>[R*sin(t),h,R*cos(t)]
    const a=u=>.69+u*(TAU-1.38)
    sheet(layers,56,2,(u,v)=>at(a(u),y,r+.28*v),c)
    for(const R of [r,r+.28])sheet(layers,56,2,(u,v)=>at(a(u),-2.36+v*(2.36+y),R),c)
    for(const s of [-1,1]){
      const p=(z,h)=>at(.69*s,h,r+z)
      sheet(layers,2,3,(u,v)=>p(.28*u,-2.36+v*(2.36+y)),c)
      for(let j=0;j<3;j++){
        const h=-1.87+(j+.5)*(y+1.67)/3+.18*sin(i+j)
        oval(cells,p(.22,h),[.09,.174,.098],wine,12)
        for(let k=0;k<6;k++)tube(cells,[p(.22,h),p(.232+.091*sin(k*3),h+.145*cos(k)),p(.222+.175*sin(k),h+.32*cos(k))],.016,wine,5,5)
      }
    }
  }
  for(const [x,z,r,c] of [[-.216,.04,.169,blue],[.15,.085,.163,red],[-.035,.282,.058,gold]]){
    tube(canal,points(19,u=>[x+.044*sin(u*9),5.46*u-2.6,z]),r,c,27,12)
    oval(canal,[x+.044*sin(9),2.86,z],[r,.025,r],c)
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    layers:[0,1,0,5.2,5.1,-0.22,0.86],
    canal:[0,1.4,0,3.7,4,0.06,0.43],
    cells:[1,0.04,0.72,3.23,4,-0.16,0.28]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0,0,5.48,7.2,-0.24,0.52]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
