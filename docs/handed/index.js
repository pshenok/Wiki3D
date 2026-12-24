import {collection,bead,bar,metal} from '../lib/forms.js'
const {sin}=Math
const carbon=metal(0x487099),hydrogen=metal(0xf5faff),bond=metal(0x94bbcf)
export function create(){
  return collection([['original',1],['reflection',-1],['matching',0]],(g,s)=>{
    bead(g,carbon,.28,0,0,0,26)
    const points=[[1,1,1],[-1,1,-1],[1,-1,-1],[-1,-1,1]]
    const ends=[metal(0xff7544),metal(0x63db6b),metal(0x24d7eb),hydrogen]
    points.forEach(([x,y,z],i)=>{
      const p=[x*(s||1)*.604,y*.604,z*.604]
      bar(g,bond,.061,[0,0,0],p)
      bead(g,!s&&i===2?hydrogen:ends[i],[.324,.282,s?.225:.17,.17][i],...p,24)
    })
    return t=>g.rotation.set(0,(s||1)*.59*sin(t*.81+.48),0)
  },2.99)
}
