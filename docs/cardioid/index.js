import {path,bar,bead,tau} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass,cyl,trim} from '../gears/parts.js'
import {red,blue,cyan} from '../lib/kinetics.js'
const {PI,sin,cos}=Math
const d=2.4,r=1.2
export function trace(a){
  const b=2*a
  return [d*cos(a)+(-1)*r*cos(b),d*sin(a)+(-1)*r*sin(b),.19]
}
export function create(){
  const w=exhibit([-0.4,0,0,8.61,8.61,.18,.21])
  const rail=w.detail('rail',[0,-1.2,0],[0,0,0,8.61,8.61,.52,.12])
  const wheel=w.detail('roller',[0,0,0],[0,0,0,8.61,8.61,.07,.17])
  const trail=w.detail('curve',trace(PI),[0,0,0,8.61,8.61,0,.05])
  trim(rail,steel,1.2,.079,0,0,-.11,90)
  for(let i=0;i<36;i++){
    const a=i*tau/36
    bead(rail,blue,.082,1.2*cos(a),1.2*sin(a),-.07,10)
  }
  trim(wheel,brass,r,.074)
  for(let i=0;i<6;i++)bar(wheel,brass,.033,[0,0,0],[r*cos(i*tau/6),r*sin(i*tau/6),0])
  cyl(wheel,steel,.12,.28,0,0,0)
  bead(wheel,red,.154,-1*r,0,.19)
  for(let j=0;j<1;j++)path(trail,cyan,u=>trace((j+u)*tau/1),.057,96)
  w.motion.push(t=>{
    const a=t*.71
    wheel.position.set(d*cos(a),d*sin(a),0)
    wheel.rotation.z=2*a
  })
  return w
}
