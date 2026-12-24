import {exhibit} from '../lib/exhibit.js'
import {T,bar,metal,bead,sky,aqua,coral,cyl,brass,nickel,dim} from '../lib/digital.js'
const {sqrt,cos,sin}=Math
const h=3*sqrt(3),vertices=[[-3,0],[3,0],[0,h]]
export function distances(t){
  const [x,y]=[1.36*cos(.83*t),h/3+1.32*sin(.83*t)]
  return [[0,1],[-sqrt(3)/2,-.5],[sqrt(3)/2,-.5]].map(([u,v],i)=>{
    const [a,b]=vertices[i],d=(x-a)*u+(y-b)*v
    return {x,y,d,end:[x-u*d,y-v*d,.18]}
  })
}
export function create(){
  const w=exhibit([.48,2.53,0,8.13,6.09,.23,.21])
  const frame=w.detail('triangle',[0,h,0],[0,2.48,0,6.83,5.99,.35,.32])
  const lines=w.detail('heights',[0,2,0],[0,2.32,0,6.24,5.16,.16,.06])
  const total=w.detail('sum',[4,2.5,0],[2.39,2.5,0,4.8,5.92,-.53,.16])
  const marker=bead(lines,brass,.204,0,0,0,24)
  bar(frame,dim,.035,[0,0,-.18],[0,h,-.18])
  for(const y of [0,h])bar(total,nickel,.036,[0,y,-.18],[4.32,y,-.18])
  const parts=vertices.map(([x,y],i)=>{
    const color=metal([aqua,coral,sky][i])
    bar(frame,nickel,.062,[x,y,0],[...vertices[(i+1)%3],0])
    bead(frame,brass,.133,x,y,0)
    return [cyl(lines,color,.079,1,0,0,0,20,'y'),bead(lines,color,.126),cyl(total,color,.241,1,0,0,0,32,'y')]
  })
  const axis=new T.Vector3(0,1,0)
  w.motion.push(t=>{
    let start=0
    distances(t).forEach(({x,y,d,end},i)=>{
      const [line,foot,column]=parts[i]
      marker.position.set(x,y,.18)
      lines.userData.anchor=marker.position.toArray()
      foot.position.fromArray(end)
      line.position.copy(foot.position).lerp(marker.position,.5)
      line.quaternion.setFromUnitVectors(axis,foot.position.clone().sub(marker.position).normalize())
      line.scale.y=column.scale.y=d
      column.position.set(4,start+d/2,0)
      start+=d
    })
  })
  return w
}
