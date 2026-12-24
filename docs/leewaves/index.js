import {tau} from '../lib/forms.js'
import {steel,brass} from '../gears/parts.js'
import {red,cyan} from '../lib/kinetics.js'
import {ball,terrain,snow,track,mid} from '../lib/survey.js'
const {sin,cos,exp}=Math
export const profile=x=>1.12+.53*cos((x+1.52)*1.95)
export function create(){
  const w=mid(.27,.29)
  const hill=w.detail('ridge',[-1.52,.58,.52],[-1.45,-.33,0,5.63,5.62,.45,.43])
  const lens=w.detail('lens',[1.69,1.74,0],[1.63,1.25,0,5.86,3.31,.31,.28])
  const curl=w.detail('rotor',[1.74,-.48,.71],[1.68,-.41,0,4.67,4.65,.37,.17])
  terrain(hill,-4.1,4.11,x=>-1.44+2.32*exp(-1.26*(x+1.52)**2),-1.98,3.05)
  for(let j=0;j<3;j++)track(w,lens,j===1?brass:cyan,u=>{
    const x=8*u-4
    return [x,profile(x)+j*.31,j*.84-.84]
  },7,.23,.024)
  for(let j=0;j<3;j++)ball(lens,j?snow:steel,1.7,1.49+.213*j,0,1.001-.16*j,.139,.74-.09*j)
  for(const z of [-.74,0,.74])track(w,curl,red,u=>[1.72+.874*cos(-tau*u),-.46+.691*sin(-tau*u),z],4,.28)
  return w
}
