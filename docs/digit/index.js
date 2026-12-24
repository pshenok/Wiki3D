import {circuit,lead,box,chip,casework,numeral,ink,lamp,graphite} from '../lib/digital.js'
export function create(){
  const w=circuit(6.2,5.22,1.39,.31,.24)
  const display=w.detail('segments',[.98,.12,.31],[.93,0,0,4.45,4.81,.15,.17])
  const input=w.detail('code',[-2.42,1.03,.2],[-1.7,0,0,3.18,4.36,.36,.19])
  const decoder=w.detail('decoder',[-1.2,0,.1],[-.71,0,0,5.33,4.83,.26,.18])
  box(display,graphite,2.89,4.33,.368,1.17,0,.115)
  const show=numeral(display,1.17,0,.38,2.18,ink(0xff5039))
  chip(decoder,-1.17,0,.888,2.29)
  for(let i=-3;i<=3;i++)lead(decoder,[[-.86,i*.28],[-.51,i*.28],[-.22,i*.59]])
  const bits=[1.32,.44,-.44,-1.32].map((y,i)=>{
    lead(input,[[-2.43,y],[-2.18,y],[-1.66,y*.63]])
    return lamp(input,-2.43,y,ink(0xffdb5c),.189)
  })
  w.motion.push(t=>{
    const n=Math.floor(t/w.interval)%10
    show(n);bits.forEach((b,i)=>b(n>>(3-i)&1))
  })
  return w
}
