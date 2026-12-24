import {box,bar,metal,sky,aqua,cyl,brass,light,dim,casework,graphite,numeral} from '../lib/digital.js'
import {collection} from '../lib/forms.js'
export function order(k,n=4,stride=2){
  if(stride<1)return [n]
  const out=[order(k,n-stride,stride/2),order(k,n+stride,stride/2)]
  out.splice(k,0,[n])
  return out.flat()
}
export function create(){
  const w=collection([['pre',0],['mid',1],['post',2]],(g,k)=>{
    const p=[[0,1.17,0],[-.8,.34,.15],[.8,.34,.15],[-1.21,-.45,.27],[-.42,-.45,.27],[.42,-.45,.27],[1.21,-.45,.27]]
    const labels=[4,2,6,1,3,5,7],route=order(k),cyan=metal(aqua),blue=metal(sky)
    const nodes=p.map(([x,y,z],i)=>{
      if(i)bar(g,dim,.041,[x,y,z],p[Math.floor((i-1)/2)])
      numeral(g,x,y,z+.146,.203,light,graphite)(labels[i])
      return cyl(g,blue,.268,.28,x,y,z)
    })
    box(g,casework,3.03,.56,.355,0,-1.14,.15)
    const row=route.map((_,i)=>numeral(g,(i-3)*.412,-1.14,.34,.24))
    return t=>{
      const j=Math.floor(t/1.12)%7
      g.rotation.y=.24*Math.sin(t*.54)
      row.forEach((f,i)=>f(i<=j?route[i]:undefined))
      nodes.forEach((q,i)=>{
        const r=route.indexOf(labels[i])
        q.material=r===j?brass:r<j?cyan:blue
      })
    }
  },3.59)
  w.interval=1.12
  return w
}
