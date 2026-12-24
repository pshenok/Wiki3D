import {exhibit} from '../lib/exhibit.js'
import {bar,box,metal,path,ink,sky,aqua,gold,cyl,casework,graphite,brass,light,dim,numeral} from '../lib/digital.js'
// Vertex indices double as labels in the scene.
const links=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[5,6]]
export function traverse(){
  const parent=[0],queue=[0],frames=[]
  for(let i=0;i<queue.length;i++){
    const v=queue[i]
    frames.push({v,queue:queue.slice(i),parent:parent.slice()})
    for(const [a,b] of links){
      const u=v===a?b:v===b?a:-1
      if(u>=0&&parent[u]===undefined){parent[u]=v;queue.push(u)}
    }
  }
  frames.push({v:-1,queue:[],parent})
  return frames
}
export function create(){
  const w=exhibit([0,0,0,8.29,6.48,.23,.23])
  w.interval=1.26
  const graph=w.detail('source',[-3.2,.49,0],[-1.4,.54,0,5.5,4.44,.3,.21])
  const route=w.detail('path',[1,.63,.3],[0,.65,0,8.25,4.95,.21,.21])
  const row=w.detail('queue',[0,-2.56,0],[0,-2.56,.1,5.1,2.26,.12,.31])
  const p=[[-3.2,.55,0],[-1.17,1.86,-.45],[-1.17,-.75,.35],[1.06,2.41,-.56],[1.06,.55,0],[1.06,-1.31,.41],[3.28,.55,0]]
  const blue=metal(sky),teal=metal(aqua),frames=traverse()
  const edges=links.map(([a,b])=>bar(route,dim,.073,p[a],p[b]))
  const nodes=p.map(([x,y,z],i)=>{
    const ring=cyl(graph,blue,.509,.5,x,y,z)
    numeral(graph,x,y,z+.27,.395,ink(0xffffff),graphite)(i)
    return ring
  })
  box(row,casework,4.39,.98,.5,0,-2.56,0)
  const slots=Array.from({length:4},(_,i)=>numeral(row,i-1.5,-2.56,.27,.44,i?light:ink(gold),graphite))
  w.motion.push(t=>{
    const {v,queue,parent}=frames[Math.floor(t/w.interval)%frames.length]
    slots.forEach((f,i)=>f(queue[i]))
    edges.forEach((m,i)=>{
      const [a,b]=links[i]
      m.material=parent[b]===a?v===-1&&[1,3,6].includes(b)?brass:teal:dim
    })
    nodes.forEach((m,i)=>m.material=v===i?brass:queue.includes(i)?teal:parent[i]!==undefined?blue:dim)
  })
  return w
}
