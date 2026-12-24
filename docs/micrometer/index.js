import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,bar,plate,circle,paint,steel,dark,light,teal,brass,tau} from '../gears/parts.js'

export function create(){
  const w=exhibit([0,-.74,0,8.5,3.58,.21,.29])
  const f=w.detail('frame',[-3.3,.02,.31],[-1.81,-.87,0,4.93,3.86,-.53,.287])
  const s=w.detail('spindle',[-1.58,0,.13],[-1.92,0,0,3.41,1.97,.27,.44])
  const t=w.detail('thimble',[1.55,.11,.46],[1.73,0,0,4.9,2.07,.19,.23])
  const arc=new T.Shape()
  arc.absarc(-1.9,-.4,1.93,Math.PI,Math.PI*2,false)
  arc.lineTo(.03,.24).lineTo(-.51,.24)
  arc.absarc(-1.9,-.4,1.39,0,-Math.PI,true)
  arc.lineTo(-3.29,.24).lineTo(-3.83,.24).closePath()
  plate(f,paint(0x1675b8),arc,.615)
  for(let j of [-1,1]){
    box(f,dark,1.63,.488,.089,-1.9,-2.046,.32*j)
    for(const x of [-2.51,-1.29])cyl(f,brass,.07,.096,x,-2.046,.337*j)
  }
  const rod=(p,m,r,l,x,n=40,end=r)=>cyl(p,m,r,l,x,0,0,n,'x',end)
  rod(f,steel,.253,.53,-3.06)
  rod(f,light,.224,.08,-2.791)
  rod(f,steel,.312,2.4,.76)
  box(f,dark,2.1,.023,.025,1,0,.31)
  for(let i=0;i<9;i++)box(f,dark,.015,.145,.032,.1+i*.216,.074,.306)
  rod(s,steel,.167,2.9,-1.059)
  rod(s,light,.16,.076,-2.537)
  const spin=group(t)
  rod(spin,brass,.41,.481,1.12,40,.598)
  rod(spin,dark,.598,1.05,1.88)
  rod(spin,brass,.52,.16,2.43)
  rod(spin,steel,.254,.58,2.776,12)
  circle(32,.424,(y,z,a,i)=>{
    bar(spin,dark,.012,[.913,y,z],[1.177,.526*Math.cos(a),.526*Math.sin(a)],6)
    bar(spin,teal,.027,[1.5,1.41*y,1.41*z],[2.27,1.41*y,1.41*z],6)
  })
  w.motion.push(u=>{
    const x=.405+.405*Math.sin(.9*u)
    s.position.x=spin.position.x=x
    spin.rotation.x=x*tau/.216
  })
  w.update(0)
  return w
}
