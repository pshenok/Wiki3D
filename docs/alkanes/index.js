import {collection,bead,bar,metal,sky,aqua,gold,grape,V} from '../lib/forms.js'
const a=Math.sqrt(2/3), b=Math.sqrt(1/3)
const axes=[[a,-b,0],[-a,-b,0],[0,b,a],[0,b,-a]]
export function create(){
  return collection([
    ['ethane',sky,2],['propane',aqua,3],['butane',gold,4],['branched',grape,4]
  ],(g,c,n)=>{
    const hydrogen=metal(0xf0f8ff),carbon=metal(c),wire=metal(0xacc3d1)
    const points=[V([0,0,0])]
    if(c===grape)points.push(...axes.slice(0,3).map(v=>V(v)))
    else for(let i=1;i<n;i++)points.push(points[i-1].clone().add(V([a,i%2?-b:b,0])))
    const center=points.reduce((sum,p)=>sum.add(p),V([0,0,0])).divideScalar(n)
    const ratios=[0,0,1.02,.88,.705]
    for(const p of points)p.sub(center).multiplyScalar(c===grape?.84:ratios[n])
    const scale=c===grape?.84:ratios[n]
    points.forEach((p,i)=>{
      const sign=(c===grape?i:i%2)?-1:1
      bead(g,carbon,.244*scale,...p.toArray(),20)
      for(const v of axes){
        const d=V(v).multiplyScalar(sign*scale)
        const j=points.findIndex(u=>u.distanceTo(p.clone().add(d))<.001)
        if(j<0){
          const end=p.clone().addScaledVector(d,.71)
          bead(g,hydrogen,.153*scale,...end.toArray(),16)
          bar(g,wire,.044*scale,p.toArray(),end.toArray())
        }else if(i<j)bar(g,wire,.074*scale,p.toArray(),points[j].toArray())
      }
    })
    return t=>g.rotation.set(.38+.47*t,.16,.15)
  },3.19)
}
