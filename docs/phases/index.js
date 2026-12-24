import {collection,bar,bead,metal,ink,aqua,grape,gold} from '../lib/forms.js'
export function create(){
  return collection([['solid',0],['liquid',1],['gas',2]],(p,k)=>{
    const edge=ink(0xb4d2fd,.64),mat=metal([grape,aqua,gold][k])
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
      const v=[x,y,z]
      v.forEach((val,i)=>{if(val<0)bar(p,edge,.013,v,v.map((a,j)=>j===i?1:a),6)})
    }
    const atoms=Array.from({length:k===2?8:27},()=>bead(p,mat,k===2?.108:.186,0,0,0,16))
    const triangle=t=>.86*(1-4*Math.abs((t%1)-.5))
    return t=>{
      p.rotation.set(.34,-.49,.01)
      atoms.forEach(({position:v},i)=>{
        const x=(i%3)-1,z=Math.floor(i/3)%3-1,y=Math.floor(i/9)
        if(!k)v.set(.408*x+.012*Math.sin(10*t+7*i),-.8+.408*y+.011*Math.cos(13*t+i),.408*z)
        if(k===1){
          const a=.6*t+y*1.7
          v.set(.477*(x*Math.cos(a)-z*Math.sin(a))+.065*Math.cos(i+t),-.793+y*.374+.073*Math.sin(i*5+t*2),.477*(x*Math.sin(a)+z*Math.cos(a))+.065*Math.cos(3*i+2*t))
        }
        if(k===2)v.set(triangle(t*(.33+.012*i)+i*.34),triangle(t*(.3+.016*i)+i*.17+.4),triangle(t*(.46-.017*i)+i*.59+.3))
      })
    }
  },3.1)
}
