import {circuit,lead,chip,numeral,lamp,ink,brass,box,casework} from '../lib/digital.js'
export function create(){
  const w=circuit(8,4.54,1.96)
  const inputs=w.detail('inputs',[-2.82,.92,.32],[-1.96,0,0,4.2,4.49,.14,.13])
  const sum=w.detail('sum',[1.09,1.04,.29],[1.44,.91,0,4.81,3.06,.21,.19])
  const carry=w.detail('carry',[1.12,-1.04,.29],[1.44,-.91,0,4.81,3.06,.26,.16])
  for(const s of [-1,1]){
    const input=ink(0xcbf6ff),out=s===1?sum:carry,y=s*1.052
    const tint=ink(s===1?0x33fff0:0xffbf32)
    chip(inputs,-2.881,y,.975,1.51)
    chip(out,.86,y,1.79,1.65)
    const n=numeral(inputs,-2.881,y,.342,.606,input)
    const show=numeral(out,.86,y,.342,.69,tint)
    const led=lamp(out,2.94,y,tint,.353)
    lead(out,[[1.72,y],[2.94,y]],brass,.046)
    lead(inputs,[[-2.37,y],[-1.92,y],[-1.55,s*1.35],[0,s*1.35]],brass,.043)
    lead(inputs,[[-1.92,y],[-1.32,y*.61],[-.78,-.759],[0,-.759]].map((v,i)=>i>1?[v[0],v[1]*s]:v),input,.031,.07)
    w.motion.push(t=>{
      const num=Math.floor(t/w.interval)%4,a=num>>1,b=num%2,v=s===1?a^b:a&b
      n(s===1?a:b);show(v);led(v)
    })
  }
  return w
}
