import {T,collection,bead,bar,metal,aqua,sky,gold} from '../lib/forms.js'

// Adjacent triangles reuse the same hub. Keep a single strut per edge.
export function frame(frequency){
  const shape=new T.IcosahedronGeometry(1.23,frequency-1)
  const a=shape.attributes.position,points=[],edges=new Set()
  for(let i=0;i<a.count;i+=3){
    const ids=[0,1,2].map(j=>{
      const v=new T.Vector3().fromBufferAttribute(a,i+j)
      let k=points.findIndex(p=>p.distanceToSquared(v)<1e-9)
      if(k===-1)k=points.push(v)-1
      return k
    })
    ids.forEach((u,j)=>{
      const v=ids[(j+1)%3]
      edges.add([Math.min(u,v),Math.max(u,v)].join(':'))
    })
  }
  shape.dispose()
  return {vertices:points.map(v=>v.toArray()),edges:[...edges].map(s=>s.split(':').map(Number))}
}
export function create(){
  return collection([['seed',1],['split',2],['project',3]],(g,f)=>{
    const {vertices,edges}=frame(f),rods=metal([gold,aqua,sky][f-1]),hub=metal(0xffce65)
    for(const p of vertices)bead(g,hub,.091/Math.sqrt(f),...p,12)
    for(const [a,b] of edges)bar(g,rods,.046/Math.sqrt(f),vertices[a],vertices[b],8)
    return t=>g.rotation.set(.18,t*.29,.17)
  },2.96)
}
