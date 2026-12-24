import {bar,bead,collection} from '../lib/forms.js'
import {steel,brass} from '../gears/parts.js'
import {blue,cyan,ivory} from '../lib/kinetics.js'
const {sin,cos}=Math
export function create(){
  return collection([['plane',0],['cis',1],['trans',2]],(g,k)=>{
    const sites=[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]]
    bead(g,k?blue:steel,.392,0,0,0,24)
    sites.slice(0,k?6:4).forEach((p,i)=>{
      const chloride=i===0||i===(k===2?2:1)
      bar(g,ivory,.075,[0,0,0],p)
      bead(g,chloride?cyan:brass,chloride?.343:.285,...p)
    })
    return t=>g.rotation.set(.37+.18*cos(t),.52+.39*sin(.81*t),.28)
  },3.31)
}
