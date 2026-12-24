import {bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass,cyl,trim} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
import {ball,snow} from '../lib/survey.js'
const {sin}=Math
export function create(){
  const w=exhibit([0,.53,0,8.43,6.6,.29,.13])
  const halo=w.detail('halo',[0,2.46,0],[0,.26,0,6.37,6.16,.21,.28])
  const spots=w.detail('dogs',[2.53,.11,0],[.32,.33,0,7.74,3.87,.48,.23])
  const column=w.detail('pillar',[0,1,.17],[0,.83,0,4.69,5.68,.44,.26])
  bead(halo,brass,.49,0,.12,0,32)
  for(const [i,m] of [red,brass,ivory,cyan].entries())trim(halo,m,2.32+.048*i,.035,0,.12,0,96)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)ball(spots,[red,brass,ivory,cyan,blue][i],s*(2.39+i*.14),.12,0,.15,.46-i*.048,.12)
    for(let j=0;j<4;j++)cyl(spots,steel,.237,.067,s*3.46,.49*j-.66,.14,6,'y')
  }
  for(let j=0;j<21;j++){
    const crystal=cyl(column,j%3?brass:snow,.17,.044,.048*sin(j*4),.71+.099*j,0,6,'y')
    w.motion.push(t=>crystal.rotation.z=.28*sin(t*2+4*j))
  }
  return w
}
