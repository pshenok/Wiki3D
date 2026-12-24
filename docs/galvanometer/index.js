import {exhibit} from '../lib/exhibit.js'
import {box,group,path,tau,cyl,graphite,brass,nickel} from '../lib/digital.js'
import {copper} from '../gears/parts.js'
import {red,blue,wire,scale,pointer} from '../lib/electrical.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,1.1,0,7.68,7.04,.38,.25])
  const poles=w.detail('poles',[-2.12,-.94,0],[0,-.89,0,7.38,3.33,.64,.42])
  const rotor=w.detail('rotor',[1,-.7,.12],[0,-.76,0,3.86,3.43,.54,.42])
  const dial=w.detail('needle',[0,3.61,0],[0,2.4,0,6.25,4.23,.23,.15])
  for(const s of [-1,1]){
    box(poles,s<0?red:blue,1.44,1.96,1.71,s*2.44,-.87,0)
    cyl(poles,nickel,.76,.31,1.62*s,-.87,0,32,'x')
  }
  cyl(poles,graphite,.743,1.84,0,-.87,0,48)
  rotor.position.y=-.87
  for(let j=-5;j<=5;j++)wire(rotor,[[-.91,-.176,j*.116],[-.91,.176,j*.116],[-.91,.861,j*.116],[.91,.861,j*.116],[.91,-.861,j*.116],[-.91,-.861,j*.116],[-.91,-.176,j*.116]],copper,.049)
  cyl(rotor,nickel,.095,2.92,0,0,0)
  const face=group(dial,null,0,-.87,1.61)
  scale(face,4.78,.693,30)
  const needle=pointer(face,4.61)
  path(face,brass,u=>[(.21+.34*u)*cos(tau*4*u),(.21+.34*u)*sin(tau*4*u),-.1],.022,136)
  w.motion.push(t=>{needle.rotation.z=rotor.rotation.z=.49*sin(2*t)})
  return w
}
