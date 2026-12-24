import {light,numeral,lamp,lead,chip,circuit} from '../lib/digital.js'
export function add(a,b,c){
  const partial=a^b
  return [partial,partial^c,(a&b)|(partial&c)]
}
export function create(){
  const w=circuit(8.76,5.89,1.19)
  const first=w.detail('pair',[-2,1,.3],[-2.29,.84,0,4.14,3.66,.12,.25])
  const sum=w.detail('sum',[.55,.35,.31],[.95,.3,0,6.14,4.63,-.38,.17])
  const carry=w.detail('carry',[1.65,-1.64,.24],[1.09,-1.59,0,6.44,2.72,.34,.27])
  chip(first,-2,1.12,1.43,1.92)
  chip(sum,.46,.67,1.37,1.84)
  chip(carry,1.68,-1.56,1.33,1.11)
  const pins=[1.78,.56,-.74].map((y,i)=>{
    if(i<2)lead(first,[[-3.36,y],[-2.68,y]])
    return numeral(i===2?sum:first,-3.66,y,.067,.51)
  })
  lead(sum,[[-1.28,1.28],[-.21,1.28]])
  lead(sum,[[-3.33,-.74],[-.68,-.74],[-.68,.09],[-.21,.09]])
  lead(sum,[[1.15,1.19],[2.88,1.19]])
  lead(carry,[[-2,.15],[-2,-1.91],[1.09,-1.91]])
  lead(carry,[[.46,-.21],[.46,-1.33],[1.07,-1.33]])
  lead(carry,[[2.38,-1.56],[2.93,-1.56]])
  const signals=[numeral(first,-2,1.12,.34,.62),numeral(sum,3.39,1.19,.09,.72),numeral(carry,3.39,-1.56,.09,.72)]
  const lamps=[lamp(carry,-1.38,-1.91),lamp(carry,.46,-.86),lamp(sum,.46,.67,light,.186,.47),lamp(carry,1.68,-1.56,light,.18,.46)]
  w.motion.push(t=>{
    const n=Math.floor(t/w.interval)%8,bits=[n>>2,(n>>1)&1,n&1]
    bits.forEach((b,i)=>pins[i](b))
    const [a,b,c]=bits
    const result=add(a,b,c)
    result.forEach((v,i)=>signals[i](v))
    ;[a&b,result[0]&c,result[1],result[2]].forEach((v,i)=>lamps[i](v))
  })
  return w
}
