import {collection,bead,bar,metal,aqua,coral,gold,tau} from '../lib/forms.js'
export function create(){
  return collection([
    ['single',1,aqua],['double',2,gold],['triple',3,coral]
  ],(g,n,c)=>{
    const m=metal(c),h=metal(0xf3fcff),w=metal(0xb2ccdf)
    const x=[0,.58,.51,.45][n]
    for(let i=0;i<n;i++){
      const y=.131*(i-(n-1)/2)
      bar(g,w,.052,[-x,y,0],[x,y,0])
    }
    for(const s of [-1,1]){
      bead(g,m,.24,s*x,0,0,24)
      const k=[0,1/3,1/2,1][n]
      for(let i=0;i<4-n;i++){
        const a=tau*i/(4-n)+(s>0&&n===1?tau/6:0),r=Math.sqrt(1-k*k)
        const end=[s*(x+.8*k),.8*r*Math.cos(a),.8*r*Math.sin(a)]
        bead(g,h,.167,...end,16)
        bar(g,w,.042,[s*x,0,0],end)
      }
    }
    return t=>g.rotation.set(.78*Math.sin(.65*t),.2,.19)
  },3.25)
}
