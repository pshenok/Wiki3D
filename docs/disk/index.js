import {exhibit} from '../lib/exhibit.js'
import {box,bar,cyl,brass,nickel,graphite,casework,metal,group,mesh,ink,T,tau} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,0,0,8.92,6.71,.35,.38])
  const disk=w.detail('platter',[-2.69,1.32,.27],[-1.18,0,.12,5.68,5.68,.25,.37])
  const hub=w.detail('spindle',[-1.06,.21,.49],[-1.07,0,.26,2.68,2.55,.36,.49])
  const read=w.detail('head',[.46,.52,.44],[.79,.12,.43,4.3,3.3,.06,.41])
  const coils=w.detail('actuator',[2.68,-.93,.41],[2.46,-.73,.23,3.42,3.25,.22,.43])
  box(w.root,casework,8.02,5.89,.51,0,0,-.368)
  box(w.root,graphite,7.76,5.64,.097,0,0,-.107)
  for(const x of [-3.73,3.73])for(const y of [-2.67,2.67])cyl(w.root,nickel,.082,.21,x,y,-.073,8)
  const plate=group(disk,null,-1.1,0,0),shaft=group(hub,null,-1.1,0,0)
  for(let i=0;i<2;i++)cyl(plate,metal(0x90aac8),2.55,.103,0,0,.052+.213*i,90)
  for(let i=0;i<16;i++)mesh(plate,i===9?brass:metal(0x99c2e6),new T.TorusGeometry(.768+.105*i,i===9?.036:.009,5,80),0,0,.325)
  for(let i=0;i<9;i++)bar(plate,metal(0x528abb),.015,[0,0,.327],[2.48*Math.cos(i*tau/9),2.48*Math.sin(i*tau/9),.327],6)
  cyl(shaft,graphite,.625,.51,0,0,.26)
  cyl(shaft,nickel,.508,.45,0,0,.34)
  cyl(shaft,brass,.215,.5,0,0,.35)
  for(let i=0;i<6;i++)cyl(shaft,graphite,.052,.1,.36*Math.sin(i*tau/6),.36*Math.cos(i*tau/6),.54,12)
  const arm=group(read,null,2.56,-1.012,.641)
  for(const d of [-1,1])bar(arm,nickel,.089,[0,d*.25,0],[-2.37,d*.052,0],8)
  box(arm,brass,.44,.174,.133,-2.53,0,-.086)
  box(arm,casework,.243,.162,.173,-2.67,0,-.209)
  cyl(coils,graphite,.51,.672,2.56,-1.012,.27)
  cyl(coils,nickel,.32,.34,2.56,-1.012,.612)
  cyl(coils,brass,.148,.39,2.56,-1.012,.67)
  for(let i=0;i<7;i++)mesh(arm,metal(0xf08a33),new T.TorusGeometry(.316+i*.043,.016,6,32),.61,0,0)
  w.motion.push(t=>{
    plate.rotation.z=shaft.rotation.z=-1.32*t
    arm.rotation.z=-.436-.176*Math.sin(1.86*t)
    read.userData.anchor=[2.56-2.67*Math.cos(arm.rotation.z),-1.012-2.67*Math.sin(arm.rotation.z),.46]
  })
  return w
}
