import {circuit,numeral,box,lamp,brass,light,chip,lead,graphite,ink,sky,gold,coral,mint} from '../lib/digital.js'
export function create(){
  const w=circuit(7.95,4.54,1.22)
  const bits=w.detail('bit',[1.76,1.25,.3],[.94,.88,0,5.9,3.56,.18,.21])
  const weights=w.detail('weights',[-1.75,-.36,.24],[0,.13,0,5.56,3.31,.1,.27])
  const count=w.detail('count',[.32,-1.45,.29],[0,-.34,0,7.25,4.67,.27,.23])
  const output=[-.38,.38].map(x=>numeral(count,x,-1.42,.36,.62,ink(0xffdc81)))
  chip(count,0,-1.41,1.78,1.38)
  for(let i=0;i<4;i++){
    const x=(1.5-i)*1.49,c=ink([sky,mint,gold,coral][i])
    chip(bits,x,1.21,1.14,1.58)
    const show=numeral(bits,x,1.21,.348,.72,c)
    const node=lamp(weights,x,-.25,c,.167)
    numeral(weights,x+.385,-.247,.071,.263,c)(2**i)
    lead(weights,[[x,.43],[x,-.24],[x,-.68],[x<0?-1.235:1.235,-1.34],[0,-1.34]])
    w.motion.push(t=>{
      const v=Math.floor(t/w.interval)%16,b=v>>i&1
      show(b);node(b);output[0](Math.floor(v/10));output[1](v%10)
    })
  }
  for(const d of [-1,1])for(let i=0;i<5;i++){
    lead(w.root,[[2.48*d,1.72-.23*i],[d*(3.63-.126*i),1.72-.23*i],[d*(3.63-.126*i),-.97+.179*i],[d*2.43,-1.7+i*.16],[d*1.42,-1.7+.16*i]])
  }
  return w
}
