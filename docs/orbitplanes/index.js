import {group,box,bar,bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
import {rim,planet} from '../lib/survey.js'
const {PI,sin,cos}=Math
export const rate=r=>(3.2/r)**1.5*.38
export function create(){
  const w=exhibit([0,0,0,7.86,6.48,.47,.54])
  const geo=w.detail('fixed',[3.2,0,0],[0,0,0,7.63,6.26,.36,.47])
  const rotating=group(geo)
  planet(rotating,1.17)
  bar(rotating,steel,.023,[1.17,0,0],[3.2,0,0])
  bead(rotating,brass,.102,1.17,0,0)
  w.motion.push(t=>rotating.rotation.y=rate(3.2)*t)
  for(const [key,r,angle] of [['low',1.6,.72],['polar',2.14,PI/2],['fixed',3.2,0]]){
    const g=key==='fixed'?geo:w.detail(key,[r,0,0],[0,0,0,5.92,5.65,.81,.41])
    const orbit=group(g)
    orbit.rotation.z=angle
    rim(orbit,key==='fixed'?brass:key==='polar'?cyan:red,0,0,0,r,r,.035)
    const sat=group(orbit)
    box(sat,ivory,.27,.23,.21,0,0,0)
    for(const s of [-1,1])box(sat,blue,.214,.049,.201,.243*s,0,0)
    w.motion.push(t=>{
      const a=rate(r)*t+angle*1.77
      sat.position.set(r*cos(a),0,-r*sin(a))
      sat.rotation.y=a
      g.userData.anchor=[r*cos(a)*cos(angle),r*cos(a)*sin(angle),-r*sin(a)]
    })
  }
  return w
}
