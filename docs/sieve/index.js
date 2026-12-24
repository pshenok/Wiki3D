import {T,tau,collection} from '../lib/forms.js'
import {brass,plate} from '../gears/parts.js'
import {blue,cyan} from '../lib/kinetics.js'
const {sin,cos,sqrt}=Math
export function triangles(n,x=0,y=0,r=1.58){
  if(n===0)return [[x,y,r]]
  return [0,1,2].flatMap(i=>triangles(n-1,x+.5*r*sin(tau*i/3),y+.5*r*cos(tau*i/3),r/2))
}
export function create(){
  return collection([['gap',1],['repeat',2],['limit',4]],(g,n)=>{
    for(const [x,y,r] of triangles(n)){
      const s=new T.Shape()
      s.moveTo(0,r)
      s.lineTo(-.5*r*sqrt(3),-.5*r)
      s.lineTo(.5*r*sqrt(3),-.5*r)
      s.closePath()
      plate(g,[cyan,blue,brass][n===1?0:n===2?1:2],s,.226,x,y-.36,0,.003)
    }
    return t=>g.rotation.set(.21,.49*sin(t*.66),0)
  },3.21)
}
