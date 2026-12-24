import {T,metal,box,group,path,surface,sin,cos,PI,stone,ivory,trim,slate,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.2,0,8.93,5.83,1.052,0.275])
  const podium=w.detail('podium',[0.471,0.214,2.453],[0.471,0.214,2.453,5.69,2.59,0.31,0.31])
  const shells=w.detail('shells',[0.886,1.854,-0.452],[0.886,1.854,-0.452,4.445,3.485,0.31,0.31])
  const ribs=w.detail('ribs',[-1.32,1.519,0.599],[-1.32,1.519,0.599,3.483,3.082,-0.75,0.28])
  box(podium,trim,5.686,.457,5.734,0,.067,-.339)
  box(podium,stone,5.764,.112,5.798,0,.343,-.339)
  for(let i=0;i<8;i++)box(podium,stone,4.047,.059+i*.058,.119,0,-.108+i*.029,3.363-.113*i)
  const pearl=metal(0xfff9e6)
  pearl.side=T.DoubleSide
  function vault(x,z,r,s,dir){
    const g=group(shells,null,x,.393,z),b=group(ribs,null,x,.393,z)
    g.rotation.y=b.rotation.y=dir
    const point=(u,v)=>{
      const angle=(u-.5)*PI*.966
      return [r*sin(angle)*v,s*cos(angle)*v*(1.38-.38*v),v*(1.72-.785*cos(angle))]
    }
    surface(g,pearl,(u,v)=>point(1-u,v),28,16)
    surface(g,slate,(u,v)=>{
      const [x,y,z]=point(u,1)
      return [x,y*v,z]
    },28,2)
    for(let i=0;i<=12;i++)path(b,ivory,v=>point(i/12,v),.028,17)
  }
  for(const s of [-1,1]){
    const x=s*1.244,k=s<0?1:.824
    for(let j=0;j<3;j++)vault(x,2.214-j*1.247,1.066,(2.916-.624*j)*k,PI)
    vault(x,-2.94,1.056,1.201*k,0)
  }
  return w
}
