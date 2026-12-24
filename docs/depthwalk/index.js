import {exhibit} from '../lib/exhibit.js'
import {box,bar,metal,sky,aqua,cyl,brass,light,dim,casework,graphite,numeral} from '../lib/digital.js'
const edges=[[0,1],[0,2],[1,3],[1,4],[2,5],[3,4],[4,6],[5,6]]
export function sequence(){
  const frames=[],seen=new Set(),active=[]
  function visit(v){
    seen.add(v)
    active.push(v)
    frames.push({seen:[...seen],active:[...active]})
    const neighbors=edges.filter(e=>e.includes(v)).map(([a,b])=>a===v?b:a)
    for(const u of neighbors.sort((a,b)=>a-b))if(!seen.has(u))visit(u)
    active.pop()
    frames.push({seen:[...seen],active:[...active]})
  }
  visit(0)
  return frames
}
export function create(){
  const w=exhibit([0,0,0,8.76,6.46,-.27,.25])
  w.interval=1.18
  const nodes=w.detail('visit',[-2.9,.62,0],[0,.63,0,8.77,4.93,.22,.27])
  const path=w.detail('edges',[-1.17,.51,0],[0,.63,0,8.77,4.93,-.52,.36])
  const row=w.detail('stack',[0,-2.36,0],[0,-2.36,0,7.7,2.21,.28,.18])
  const p=[[-3.23,.61,0],[-1.52,1.6,-.6],[-1.28,-.68,.45],[.32,2.32,-.25],[.37,.39,.29],[1.48,-.82,-.23],[3.03,.97,.23]]
  const tracks=edges.map(([a,b])=>bar(path,dim,.096,p[a],p[b]))
  const blue=metal(sky),cyan=metal(aqua)
  const disks=p.map(([x,y,z],i)=>{
    numeral(nodes,x,y,z+.321,.39,light,graphite)(i)
    return cyl(nodes,blue,.507,.62,x,y,z)
  })
  box(row,casework,7.53,.97,.71,0,-2.37,-.34)
  const numbers=p.map((_,i)=>numeral(row,i-3,-2.37,.054,.45))
  const frames=sequence()
  w.motion.push(t=>{
    const {seen,active}=frames[Math.floor(t/w.interval)%frames.length]
    numbers.forEach((f,i)=>f(active[i]))
    disks.forEach((d,i)=>d.material=i===active.at(-1)?brass:seen.includes(i)?cyan:blue)
    tracks.forEach((d,i)=>{
      const [a,b]=edges[i]
      d.material=active.includes(a)&&active.includes(b)&&Math.abs(active.indexOf(a)-active.indexOf(b))===1?brass:dim
    })
  })
  return w
}
