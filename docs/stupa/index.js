import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,trim,circle,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),dome=group(root,[1.043,0.336,1.344]),path=group(root,[0,-0.637,2.474]),spire=group(root,[0,1.856,0])
  const stone=paint(0xdfb178,.112,.65),sand=paint(0xffda9f,.14,.641),brick=paint(0xb15d37,.117,.643),wood=paint(0x743620,.147,.53)

  cyl(path,stone,2.91,.219,0,-1.391,0,64,'y')
  cyl(dome,brick,2.147,.644,0,-.997,0,64,'y')
  mesh(dome,sand,new T.SphereGeometry(2.037,56,18,0,tau,0,Math.PI/2),0,-.712,0)
  for(const y of [-.724,-.94,-1.189])trim(dome,stone,2.153,.051,0,y,0,64).rotation.x=Math.PI/2
  circle(48,2.721,(x,z,a,i)=>{
    if(i%12)box(path,brick,.126,.531,.116,x,-1.043,z)
    if(i%12&&i%12!==11){
      const b=a+tau/48
      for(const y of [-1.136,-.966,-.82])bar(path,stone,.041,[x,y,z],[2.721*Math.cos(b),y,2.721*Math.sin(b)],7)
    }
  })
  circle(4,1,(x,z,a)=>{
    const gate=group(path)
    gate.rotation.y=a
    for(const s of [-1,1])box(gate,stone,.174,1.548,.167,s*.378,-.507,2.729)
    for(let i=0;i<3;i++)box(gate,sand,1.463,.127,.193,0,-.178+i*.213,2.729)
    const side=group(spire)
    side.rotation.y=a
    for(const u of [-1,1])box(side,stone,.973,.064,.119,0,1.364+.078*u,.462)
    for(const u of [-1,0,1])box(side,brick,.089,.309,.104,.433*u,1.336,.461)
  })
  cyl(spire,wood,.064,1.074,0,1.728,0,16,'y')
  for(let i=0;i<3;i++)cyl(spire,stone,.444-i*.083,.099,0,1.702+i*.201,0,24,'y')
  const marker=bead(path,teal,.134,0,-1.154,0)
  function update(t=0){marker.position.set(-2.439*Math.sin(t),-1.142,2.439*Math.cos(t))}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-0.038,0,6.884,0.421,0.367,1.184],
      dome:[0,0,0,5.529,0.383,0.354],
      path:[0,-0.739,0,7.049,0.254,1.041],
      spire:[0,1.634,0,2.487,0.523,0.413]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{dome,path,spire},update,view}
}
