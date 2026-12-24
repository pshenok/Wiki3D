import {group,path,tau} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {brass} from '../gears/parts.js'
import {blue,cyan,ivory} from '../lib/kinetics.js'
import {rim,track,planet} from '../lib/survey.js'
const {PI,sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,10.94,6.73,.27,.23])
  const wind=w.detail('wind',[-4.18,.96,0],[-3.39,0,0,4.21,5.74,.48,.31])
  const shock=w.detail('shock',[-2.9,0,0],[-1.58,0,0,6.5,6.35,.71,.46])
  const tail=w.detail('tail',[3.2,1.06,0],[1.55,0,0,8.37,5.8,.33,.29])
  planet(group(tail,null,-1.32,0,0),.69)
  for(let i=-2;i<=2;i++)track(w,wind,brass,u=>[-4.96+1.89*u,.81*i,.41*sin(i)],4,.48,.031)
  for(let j=0;j<12;j++){
    const a=j*tau/12
    path(shock,cyan,u=>[-2.91+2.63*u*u,2.57*u*cos(a),2.57*u*sin(a)],.029)
    path(tail,blue,u=>[-2.49+7.24*u,1.74*sqrt(u)*(1.52-.63*u)*cos(a),1.74*sqrt(u)*(1.52-.63*u)*sin(a)],.037)
  }
  for(let j=1;j<4;j++){
    const ring=rim(shock,ivory,0,0,0,2.57*j/3,2.57*j/3,.023)
    ring.rotation.z=PI/2
    ring.position.x=-2.91+2.63*(j/3)**2
  }
  return w
}
