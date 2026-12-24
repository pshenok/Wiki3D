import {box,bead,tau} from '../lib/forms.js'
import {brass} from '../gears/parts.js'
import {cyan} from '../lib/kinetics.js'
import {cloud,random} from '../lib/weather.js'
import {terrain,bed,sea,grass,snow,track,mid} from '../lib/survey.js'
const {sin,exp}=Math
export function create(){
  const w=mid()
  const lake=w.detail('water',[-.72,-1.13,1.41],[0,-.88,0,8.6,4.4,.64,.54])
  const plume=w.detail('plume',[.63,.83,.15],[.25,1,0,7.88,4.79,.61,.25])
  const coast=w.detail('snowfall',[2.84,-.73,.76],[2.63,-.11,0,5.3,5.46,.57,.42])
  box(lake,bed,8.02,.44,3.68,0,-1.96,0)
  box(lake,sea,5.29,.65,3.68,-.57,-1.42,0)
  box(lake,grass,.84,.83,3.68,-3.59,-1.32,0)
  terrain(coast,2.07,4,x=>-.93+(x-2.07)*.26,-1.74,3.67,snow,bed,21)
  for(const z of [-.89,.78])track(w,plume,brass,u=>[7.74*u-3.92,-.38+1.77/(1+exp(-9*(u-.44))),z],6,.19)
  for(let j=0;j<4;j++)track(w,lake,cyan,u=>[-2.79+j+.59*u,-1.04+u*(.72+j*.21),.14*sin(tau*u)],3,.46,.022)
  cloud(plume,1.99,.78,0,1.8,.98,.76)
  const rand=random(51)
  for(let i=0;i<96;i++){
    const a=rand(),x=1.83+1.7*rand(),z=1.45*rand()-.725
    const dot=bead(coast,snow,.045,0,0,0,8)
    w.motion.push(t=>{const u=(t*.41+a)%1;dot.position.set(x+.37*u,.98-u*(1.94-.26*(x+.37-2.07)),z)})
  }
  return w
}
