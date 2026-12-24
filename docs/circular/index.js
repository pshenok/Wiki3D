import {exhibit} from '../lib/exhibit.js'
import {bar,group,bead,tau} from '../lib/forms.js'
import {trim,cyl,brass,steel} from '../gears/parts.js'
import {arrow,red,blue,cyan,ivory} from '../lib/kinetics.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,6.24,6.24,.28,.33])
  const orbit=w.detail('radius',[0,-2.48,0],[0,0,0,6.2,6.1,.38,.58])
  const tangent=w.detail('velocity',[0,.96,0],[0,0,0,6.78,6.63,.14,.19])
  const inward=w.detail('inward',[0,1,0],[0,0,0,5.95,5.94,.22,.11])
  trim(orbit,steel,2.38,.043,0,0,0,96)
  for(let i=0;i<24;i++)bead(orbit,i%6?cyan:ivory,i%6?.08:.119,2.38*cos(tau*i/24),2.38*sin(tau*i/24),0)
  cyl(orbit,brass,.181,.56,0,0,0)
  const spoke=group(orbit)
  bar(spoke,steel,.048,[0,0,-.05],[2.38,0,-.05])
  bead(tangent,brass,.267,0,0,0,26)
  arrow(tangent,blue,1.79,.077)
  arrow(inward,red,1.71,.071)
  w.motion.push(t=>{
    const a=.859*t
    spoke.rotation.z=a
    for(const g of [tangent,inward])g.position.set(2.38*cos(a),2.38*sin(a),.06)
    tangent.rotation.z=a
    inward.rotation.z=a+PI/2
  })
  return w
}
