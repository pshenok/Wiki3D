import * as T from '../lib/three.module.min.js'
import {group,box,cyl,bead,annulus,plate,paint,brass,copper,teal,steel,dark,tau} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([-.51,.35,0,6.65,5.92,.39,.33])
  const eye=w.detail('eye',[0,.41,1.3],[0,0,.64,3.98,3.8,.56,.33])
  const blades=w.detail('vanes',[1.08,-.67,.26],[0,0,0,4.37,4.51,-.28,.15])
  const casework=w.detail('volute',[1.98,.41,.12],[.41,0,0,5.11,5.77,.44,.12])
  const pipe=w.detail('outlet',[-2.84,2.38,.14],[-1.61,2.13,0,4.51,3.27,-.69,.39])
  const blue=paint(0x1675c1),drop=paint(0x4bf2ff,.07,.22)
  const point=(a,r,z)=>[cos(a)*r,sin(a)*r,z]
  const arc=(u,offset=0)=>point(PI/2+u*tau,1.92+u*.89+offset,0)
  // Unwrap the outlet end of a spiral scroll into the straight tangential passage.
  function curveShape(f,g,n=56){
    const s=new T.Shape()
    for(let i=0;i<=n;i++)i?s.lineTo(...f(i/n)):s.moveTo(...f(0))
    for(let i=n;i>=0;i--)s.lineTo(...g(i/n))
    s.closePath()
    return s
  }
  plate(casework,dark,curveShape(u=>arc(u),u=>[0,0],72),.21,0,0,-.472)
  plate(casework,blue,curveShape(u=>arc(u),u=>arc(u,-.158),72),.774,0,0,-.024)
  for(let i=0;i<17;i++)cyl(casework,steel,.049,.048,...arc(i/17,-.079).slice(0,2),.389,6)
  box(pipe,blue,3.36,.14,.78,-1.68,2.74,-.02)
  box(pipe,blue,3.36,.14,.78,-1.68,1.865,-.02)
  box(pipe,dark,3.36,.91,.202,-1.68,2.299,-.474)
  const flange=group(pipe,null,-3.35,2.302,-.042)
  flange.rotation.y=PI/2
  annulus(flange,steel,.356,.722,.173)
  for(let i=0;i<8;i++)cyl(flange,brass,.068,.228,...point(i*PI/4,.566,0),6)
  cyl(blades,teal,1.666,.152,0,0,-.269,64)
  cyl(blades,copper,.203,.245,0,0,-.068,6)
  for(let i=0;i<7;i++){
    const a=tau*i/7
    const edge=(u,d)=>point(a-.619*u,.436+1.22*u,0).map((x,j)=>x+(j?cos(a):-sin(a))*d)
    plate(blades,brass,curveShape(u=>edge(u,.059),u=>edge(u,-.059),15),.431,0,0,.022)
    const dot=bead(blades,drop,.068,0,0,0,10)
    w.motion.push(t=>{
      const u=(t*.66+i*.707)%1
      dot.position.set(...point(a+PI/7-.619*u,.421+1.289*u,.089))
    })
  }
  annulus(eye,teal,.408,.55,.126,.529)
  annulus(eye,steel,.408,.617,.13,1.41)
  for(let i=0;i<3;i++){
    const a=i*tau/3
    cyl(eye,steel,.022,.77,...point(a,.482,.972),8)
    for(let j=0;j<3;j++){
      const b=bead(eye,drop,.072,0,0,0,10)
      w.motion.push(t=>b.position.set(...point(a,.236,1.608-1.42*((t*.61+j/3)%1))))
    }
  }
  for(let i=0;i<18;i++){
    const dropper=bead(i<13?casework:pipe,drop,.073,0,0,0,10)
    w.motion.push(t=>{
      const u=(t*.32+(i<13?i/13:(i-13)/5))%1
      if(i<13)dropper.position.set(...arc(u,-.16-.327*u))
      else dropper.position.set(-u*3.28,2.289,.031)
    })
  }
  w.motion.push(t=>blades.rotation.z=t*1.82)
  return w
}
