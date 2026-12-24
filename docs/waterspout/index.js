import {group,path,bead,tau} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,dark,cyl} from '../gears/parts.js'
import {cyan,ivory} from '../lib/kinetics.js'
import {cloud} from '../lib/weather.js'
import {ball,sea} from '../lib/survey.js'
const {PI,sin,cos}=Math
export function create(){
  const w=exhibit([0,.2,0,7.58,7.5,.45,.34])
  const spot=w.detail('spot',[0,-2,1.12],[0,-1.91,0,6.1,5.8,.31,1.13])
  const spray=w.detail('spray',[.78,-1.43,0],[0,-1.33,0,4.72,3.5,.36,.28])
  const funnel=w.detail('funnel',[.16,1.51,0],[0,.84,0,6.67,4.89,.26,.13])
  cyl(spot,sea,3,.32,0,-2.19,0,64,'y')
  cyl(spot,dark,.71,.041,0,-2,0,44,'y')
  for(let j=0;j<6;j++)path(spot,cyan,u=>{
    const a=3.72*u+j*tau/6,r=.62+u*2.25
    return [r*cos(a),-1.98,r*sin(a)]
  },.027)
  const plume=group(spray)
  for(let i=0;i<138;i++){
    const a=2.398*i,r=.69+.27*sin(24*a),y=.34+.33*cos(7*a)
    bead(plume,i%2?cyan:ivory,.076,r*cos(a),y-1.94,r*sin(a),8)
  }
  cloud(funnel,0,1.68,0,2.64,1.04,1.57,1,42)
  for(let i=0;i<38;i++){
    const u=i/37
    ball(funnel,i%4?steel:ivory,.37*sin(PI*u),3.64*u-1.51,0,.22+.64*u**6,.108,.22+.64*u**6)
  }
  w.motion.push(t=>{plume.rotation.y=t*2.14;spot.rotation.y=.249*t})
  return w
}
