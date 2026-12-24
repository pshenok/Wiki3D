import {circuit,lead,chip,numeral,lamp,ink,sky,gold,mint,coral,box,graphite} from '../lib/digital.js'
const functions={and:(x,y)=>x&&y,or:(x,y)=>x||y,xor:(x,y)=>x!==y,not:x=>!x}
export function create(){
  const w=circuit(8,5.5,1.92,.19,.2)
  for(const [i,[id,fn]] of Object.entries(functions).entries()){
    const x=i%2?1.95:-1.95,y=i<2?1.31:-1.31,c=ink([gold,mint,sky,coral][i])
    const g=w.detail(id,[x,y,.37],[x,y,0,4.48,3.2,.25,.2])
    chip(g,x,y,1.56,1.83)
    const indicator=numeral(g,x,y,.356,.73,c)
    const out=lamp(g,x+1.37,y,c,.23)
    lead(g,[[x+.76,y],[x+1.37,y]])
    const inputs=(id==='not'?[0]:[.41,-.41]).map(d=>{
      lead(g,[[x-1.38,y+d],[x-.74,y+d]])
      return lamp(g,x-1.38,y+d,ink(0xe5ffff),.179)
    })
    w.motion.push(t=>{
      const n=Math.floor(t/w.interval)%4,a=n>>1,b=n%2,r=+fn(a,b)
      inputs[0](a);inputs[1]?.(b);out(r);indicator(r)
    })
  }
  return w
}
