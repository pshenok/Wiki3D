import {brass,light,graphite,numeral,lamp,lead,chip,circuit} from '../lib/digital.js'
export const decode=n=>[0,1,2,3].map(i=>Number(i===n))
export function create(){
  const w=circuit(7.92,5.76,1.41,-.27,.26)
  const input=w.detail('word',[-2.8,0,.14],[-2.29,0,0,3.67,4.2,.31,.33])
  const select=w.detail('match',[0,0,.35],[0,0,0,4.51,5.36,.42,.22])
  const out=w.detail('lines',[2.84,0,.21],[2.71,0,0,3.68,5.63,-.18,.21])
  const pins=[.83,-.83].map(y=>{
    lead(input,[[-2.31,y],[-1.46,y],[-1.46,y*.73],[-.91,y*.73]])
    return numeral(input,-2.9,y,.05,.69)
  })
  chip(select,0,0,1.81,4.61)
  const rows=[0,1,2,3].map(i=>{
    const y=1.86-1.24*i
    lead(out,[[.91,y],[2.91,y]])
    numeral(out,3.27,y,.082,.39,brass,graphite)(i)
    const enable=lamp(out,2.39,y,light,.254)
    const a=numeral(select,-.267,y,.332,.43),b=numeral(select,.267,y,.332,.43)
    a(i>>1)
    b(i&1)
    return enable
  })
  w.motion.push(t=>{
    const n=Math.floor(t/w.interval)%4
    pins[0](n>>1)
    pins[1](n&1)
    decode(n).forEach((v,i)=>rows[i](v))
  })
  return w
}
