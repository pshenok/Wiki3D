import {exhibit} from '../lib/exhibit.js'
import {T,bar,group,metal,mesh,path,bead,tau,aqua,gold,cyl,graphite,brass,nickel} from '../lib/digital.js'
// Cross sections lie in vertical planes through the Y axis.
const R=2.37,r=.864,n=80
export function create(){
  const w=exhibit([0,0,0,6.76,6.42,.37,.71])
  const disk=w.detail('disk',[R,0,0],[R,0,0,2.85,2.71,.29,.37])
  const orbit=w.detail('centroid',[0,0,R],[0,0,0,6.71,6.32,.2,1.14])
  const sweep=w.detail('volume',[0,0,-R],[0,0,0,6.95,6.27,.86,.71])
  const teal=metal(aqua),golden=metal(gold)
  cyl(disk,golden,r,.038,R,0,0,56)
  bead(disk,graphite,.13,R,0,0)
  cyl(orbit,nickel,.046,3.3,0,0,0,20,'y')
  bar(orbit,brass,.05,[0,0,0],[R,0,0])
  const polar=a=>[R*Math.cos(a),0,-R*Math.sin(a)]
  path(orbit,brass,u=>polar(u*tau),.039,96,true)
  const slices=[]
  const geometry=new T.TorusGeometry(R,r,26,3,tau/n)
  for(let i=0;i<n;i++){
    const g=group(sweep)
    g.rotation.y=i*tau/n
    mesh(g,i%8?teal:metal(0x219bab),geometry).rotation.x=-Math.PI/2
    slices.push(g)
  }
  const cap=group(sweep)
  cyl(cap,golden,r,.049,R,0,0,56)
  bead(cap,graphite,.14,R,0,0)
  w.motion.push((t,id)=>{
    const m=id==='centroid'?0:id==='disk'?8:Math.min(n,Math.floor(12+10*t%89))
    slices.forEach((g,i)=>g.visible=i<m)
    cap.rotation.y=m*tau/n
    cap.visible=m>0&&m<n
    sweep.userData.anchor=polar(m*tau/n)
  })
  return w
}
