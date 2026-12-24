import {bar,bead,collection} from '../lib/forms.js'
import {brass} from '../gears/parts.js'
import {blue,cyan,ivory} from '../lib/kinetics.js'
const {sqrt}=Math
const signs=[-1,1]
export const corners=signs.flatMap(x=>signs.flatMap(y=>signs.map(z=>[x,y,z])))
export function create(){
  return collection([['four',4],['six',6],['eight',8]],(g,n)=>{
    const points=n===6?signs.flatMap(s=>[[s,0,0],[0,s,0],[0,0,s]]):corners.filter(([x,y,z])=>n===8||x*y*z===1)
    const sites=points.map(p=>p.map(x=>x*1.15/(n===6?1:sqrt(3))))
    bead(g,brass,.365)
    for(const [i,p] of sites.entries()){
      bead(g,cyan,.249,...p)
      bar(g,ivory,.035,[0,0,0],p)
      for(const q of sites.slice(i+1)){
        if(p.filter((v,j)=>v!==q[j]).length===(n===8?1:2))bar(g,blue,.021,p,q)
      }
    }
    return t=>g.rotation.set(.51,.53+t*.27,.26)
  },3.35)
}
