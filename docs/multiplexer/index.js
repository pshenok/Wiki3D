import {bead,brass,light,dim,graphite,numeral,lead,chip,circuit} from '../lib/digital.js'
export const select=(values,address)=>values[address]
export function create(){
  const w=circuit(8,5.74,1.35)
  const inputs=w.detail('data',[-2.83,.24,0],[-2.23,.25,0,4.32,5.36,-.24,.3])
  const control=w.detail('select',[0,-1.98,0],[0,-1.43,0,4,3.72,.29,.18])
  const output=w.detail('output',[2.72,.31,0],[1.76,.31,0,5.64,3.45,.21,.21])
  const values=[1,0,1,0]
  chip(output,0,.37,2,2.85)
  const paths=values.map((v,i)=>{
    const y=1.96-i*1.04
    numeral(inputs,-3.17,y,.08,.38)(v)
    lead(inputs,[[-2.79,y],[-2.33,y],[-1,y*.61+.15]])
    return bead(inputs,brass,.148,-2.39,y,.084)
  })
  const pins=[-.46,.46].map(x=>{
    lead(control,[[x,-1.71],[x,-1]])
    return numeral(control,x,-2,.11,.53)
  })
  const index=numeral(control,0,.36,.346,.78,brass,graphite)
  const display=numeral(output,2.94,.36,.08,.98)
  lead(output,[[1,.36],[2.33,.36]])
  w.motion.push(t=>{
    const s=Math.floor(t/w.interval)%4
    pins[0](s>>1)
    pins[1](s&1)
    index(s)
    display(select(values,s))
    paths.forEach((p,i)=>p.material=i===s?light:dim)
  })
  return w
}
