import {cyan} from '../lib/kinetics.js'
import {cloud} from '../lib/weather.js'
import {terrain,grass,shale,track,mid} from '../lib/survey.js'
const {cos,exp}=Math
export function create(){
  const w=mid(.38,.41)
  const slopes=w.detail('slopes',[-2.91,.73,.53],[-2.41,0,0,5.72,5.26,.54,.44])
  const flow=w.detail('pool',[1.76,.24,1.54],[0,.13,0,8.17,4.77,.28,.22])
  const mist=w.detail('fog',[0,.06,0],[0,-.21,0,6.73,4.64,.66,.47])
  const floorY=x=>-1.29+2.7*(1-exp(-.183*x*x))
  terrain(slopes,-4,4,floorY,-1.91,3.83,grass,shale)
  for(const s of [-1,1])for(const z of [1.51,-1.5])track(w,flow,cyan,u=>{
    const x=s*(3.71-3.48*u)
    return [x,floorY(x)+.34,z]
  },4,.23,.037)
  for(let j=0;j<6;j++){
    const g=cloud(mist,0,-.52+j*.087,.41*(j-2.5),1.33,.38,.56,0,24)
    w.motion.push(t=>{
      const a=.5+.5*cos(.81*t)
      g.position.y=-.96+a*.61+j*.043
      g.scale.x=.52+a*.9
    })
  }
  return w
}
