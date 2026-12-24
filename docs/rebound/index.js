import {group,box} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {red} from '../lib/kinetics.js'
import {sand,bed,grass,shale} from '../lib/survey.js'
const {min,max,abs}=Math
export function offset(x,t){
  const u=t%6,slip=min(1,max(0,(u-4)*6))
  return Math.sign(x)*min(1,u/4)*(.88*min(1,abs(x)/2.3)*(1-slip)+.88*slip)
}
export function create(){
  const w=exhibit([0,-.14,0,10.83,8.13,.38,.72])
  const ground=w.detail('strain',[-2.46,0,0],[0,0,0,10.81,8.42,.21,1.23])
  const plane=w.detail('fault',[0,-.58,1.39],[0,-.51,0,8.33,5.89,.49,.46])
  const fence=w.detail('offset',[.27,.51,.65],[0,0,0,9.16,5.74,.34,.52])
  box(plane,red,.095,1.43,5.47,0,-.69,0)
  for(let i=-16;i<16;i++){
    const x=.231*(i+.5)
    const b=group(ground,null,x,0,0)
    box(b,bed,.231,1.32,4.37,0,-.77,0)
    box(b,grass,.231,.11,4.37,0,-.052,0)
    const f=group(fence,null,x,0,0)
    if(i%2===0||i===-1||i===15)box(f,shale,.076,.67,.081,0,.276,0)
    for(let j=0;j<2;j++)box(f,sand,.237,.076,.114,0,.2+.242*j,0)
    w.motion.push(t=>b.position.z=f.position.z=offset(x,t))
  }
  return w
}
