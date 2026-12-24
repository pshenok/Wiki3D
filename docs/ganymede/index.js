import {path} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {dark} from '../gears/parts.js'
import {cyan,ivory} from '../lib/kinetics.js'
import {rock,sand,track} from '../lib/survey.js'
const {PI,sin,cos}=Math
export function create(){
  const w=exhibit([0,0,0,6.86,5.86,.31,.19])
  const old=w.detail('dark',[-.78,.73,1.31],[0,0,0,4.65,4.65,-.69,.25])
  const cuts=w.detail('grooves',[.49,-.43,1.55],[.29,-.24,1.28,3.43,3.19,.49,.21])
  const loops=w.detail('magnet',[2.69,0,0],[0,0,0,7.12,5.69,.23,.4])
  rock(old,1.73,0x887874)
  for(let i=-5;i<=5;i++)path(cuts,i%3?sand:ivory,u=>{
    const a=2.16*u-.95,b=.06*i+.39*sin(a*1.7)-.1
    return [1.773*cos(b)*sin(a),1.773*sin(b),1.773*cos(a)*cos(b)]
  },.048)
  for(const s of [-1,1])for(let j=-1;j<=1;j++)track(w,loops,cyan,u=>{
    const a=PI*(.25+.5*u),r=3.03*sin(a)**2
    return [s*r*sin(a)*cos(j*.6),r*cos(a),r*sin(a)*sin(j*.6)]
  },4,.16,.022)
  return w
}
