import {tau,collection} from '../lib/forms.js'
import {brass,cyl} from '../gears/parts.js'
import {blue,cyan} from '../lib/kinetics.js'
const {sin}=Math
export const shift=(k,u,t)=>[0,.93*(u-.5),.39*sin(u*tau+t)][k]
export function create(){
  return collection([['straight',0],['lean',1],['curve',2]],(g,k)=>{
    const layers=[]
    for(let i=0;i<21;i++){
      const disk=cyl(g,i%2?blue:cyan,.913,.096,0,.1*(i-10),0,42,'y')
      layers.push(disk)
    }
    return t=>{
      g.rotation.set(.32,.14,0)
      const active=Math.round(10+10*sin(.94*t))
      layers.forEach((disk,i)=>{
        disk.position.x=shift(k,i/20,t*.56)
        disk.material=i===active?brass:i%2?blue:cyan
      })
    }
  },3.21)
}
