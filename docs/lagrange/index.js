import {group,bar,bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass,trim} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
import {rim,planet} from '../lib/survey.js'
const {PI,sin,cos,sqrt}=Math
export const triangle=s=>[1.5,0,s*1.5*sqrt(3)]
export function create(){
  const w=exhibit([0,0,0,8.44,7.69,.29,1.03])
  const line=w.detail('line',[2.37,0,0],[1.48,0,0,5.72,3.35,.19,.67])
  const outer=w.detail('far',[-3,0,0],[0,0,0,8.67,4.51,.05,.51])
  const pair=w.detail('triangle',triangle(1),[1.51,0,0,7.41,7.41,.04,1.38])
  rim(outer,steel,0,0,0,3,3,.022)
  bead(outer,brass,.62,0,0,0,36)
  bar(outer,steel,.042,[-3,0,0],[3.78,0,0])
  bead(outer,red,.161,-3,0,0)
  const earth=group(line,null,3,0,0)
  planet(earth,.297)
  for(const x of [2.33,3.77])bead(line,red,.156,x,0,0)
  for(const s of [-1,1]){
    const v=triangle(s)
    bead(pair,cyan,.23,...v)
    bar(pair,blue,.036,[0,0,0],v)
    bar(pair,blue,.036,[3,0,0],v)
  }
  const probe=bead(line,ivory,.083)
  trim(line,brass,.32,.023,3.77,0,0).rotation.y=PI/2
  w.motion.push(t=>probe.position.set(3.77,.32*cos(t),.32*sin(t)))
  return w
}
