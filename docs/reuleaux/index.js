import {exhibit} from '../lib/exhibit.js'
import {T,mesh,metal,ink,bar,bead,box,path,tau,gold,coral} from '../lib/forms.js'
const {sin,cos,sqrt,min,max}=Math
export function create(){
  const view=[0,0,0,6.97,5.33,.31,.24]
  const w=exhibit(view)
  const guide=w.detail('triangle',[0,0,.29],view)
  const rotor=w.detail('arcs',[0,0,0],view)
  const frame=w.detail('width',[2.97,0,0],view)
  const radius=2.36,width=radius*sqrt(3),vertices=[]
  const outline=new T.Shape()
  const start=tau/4
  for(let i=0;i<3;i++){
    const a=start+tau*i/3,x=radius*cos(a),y=radius*sin(a)
    vertices.push([x,y,.273])
    outline.absarc(x,y,width,a+5*tau/12,a+7*tau/12,false)
  }
  outline.closePath()
  mesh(rotor,metal(0x177799),new T.ExtrudeGeometry(outline,{depth:.49,bevelEnabled:false,curveSegments:32}),0,0,-.245)
  for(let i=0;i<3;i++){
    const A=vertices[i],B=vertices[(i+1)%3]
    bead(guide,metal(coral),.104,...A,18)
    bar(guide,ink(gold),.029,A,B,10)
    const a=start+tau*i/3
    path(rotor,ink(0x85f4fc),u=>[A[0]+width*cos(a+(5+2*u)*tau/12),A[1]+width*sin(a+(5+2*u)*tau/12),.256],.033,42)
  }
  bead(guide,metal(gold),.173,0,0,.297,26)
  for(const s of [-1,1]){
    box(frame,metal(0xb6ccde),6.83,.143,.93,0,s*(width/2+.0715),0)
    box(frame,metal(0x264363),6.84,.123,.91,0,s*(width/2+.2045),0)
  }
  bar(frame,ink(gold),.029,[2.97,-width/2,0],[2.97,width/2,0])
  for(let j=0;j<=12;j++)box(frame,ink(gold),j%3?.149:.32,.028,.047,2.97,(j/12-.5)*width,0)
  rotor.userData.anchor=[0,-width+radius,.25]
  w.motion.push(t=>{
    const a=t*.39
    const heights=vertices.map(([x,y])=>x*sin(a)+y*cos(a))
    // An upper arc is tangent where its center is within 30° of downward.
    const h=min(...heights)
    const upper=h<=-radius*cos(tau/12)?width+h:max(...heights)
    guide.position.y=rotor.position.y=width/2-upper
    guide.rotation.z=rotor.rotation.z=a
  })
  w.update()
  return w
}
