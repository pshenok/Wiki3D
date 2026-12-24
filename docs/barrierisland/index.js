import {box,path,bar} from '../lib/forms.js'
import {teal} from '../gears/parts.js'
import {ivory} from '../lib/kinetics.js'
import {terrain,sand,bed,sea,grass,mid} from '../lib/survey.js'
const {sin,cos,exp}=Math
export function create(){
  const w=mid(.62,.46)
  const beach=w.detail('beach',[-2.06,0,1.79],[-2,-.18,0,5.89,5.77,.47,.62])
  const ridge=w.detail('ridge',[-1.04,.63,.16],[-.96,.19,0,5.43,5.3,.75,.43])
  const marsh=w.detail('marsh',[1.96,0,.87],[1.93,-.24,0,5.92,5.5,.71,.66])
  box(beach,bed,8.21,.58,4.23,0,-1.25,0)
  box(beach,sea,2.19,.95,4.21,-3.01,-.51,0)
  terrain(beach,-1.93,-1.32,x=>(x+1.93)*.53,-.96,4.21,sand,sand,11)
  terrain(ridge,-1.32,.13,x=>.083+.73*exp(-5*(x+.86)**2),-.96,4.21,sand,sand,32)
  box(marsh,teal,2.07,.94,4.21,1.16,-.51,0)
  terrain(marsh,2.19,4.11,x=>.037+.11*(x-2.2),-.96,4.21,grass,bed,19)
  for(let j=0;j<98;j++){
    const x=2.16+.79*sin(j)**2,z=2*cos(3.6*j)
    bar(marsh,grass,.031,[x,.036,z],[x+.09,.29+.18*sin(j*.43)**2,z+.12])
  }
  for(let j=0;j<4;j++){
    const line=path(beach,ivory,u=>[.051*sin(u*11),0,4*u-2],.033)
    w.motion.push(t=>line.position.set(-4+1.96*((t*.34+j/4)%1),.034,0))
  }
  return w
}
