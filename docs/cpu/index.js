import {circuit,numeral,box,lamp,brass,light,chip,lead,graphite,ink,sky,gold,coral,mint,metal,bead} from '../lib/digital.js'
export function create(){
  const w=circuit(8,5.3,1.5,.44,.47)
  const ctl=w.detail('control',[-2.48,1.19,.3],[-2.13,1.09,0,4.11,3.1,.28,.4])
  const reg=w.detail('registers',[-2.06,-1.47,.27],[-1.91,-1.21,0,4.72,2.74,.26,.35])
  const calc=w.detail('alu',[2,.84,.33],[1.88,.8,0,4.38,4.05,.44,.31])
  const bus=w.detail('bus',[.09,-1.71,0],[.48,-1.03,0,6.7,3.95,.23,.42])
  chip(ctl,-2,1.16,2.87,1.91,metal(0x345575))
  const leds=[]
  for(let i=0;i<4;i++){
    for(let j=0;j<7;j++)box(ctl,j%2?brass:graphite,.11,.427,.047,-3.02+.303*j,1.45,.318)
    leds.push(lamp(ctl,-2.91+.59*i,.771,ink(gold),.156,.49))
  }
  const values=[2,3,5].map((n,i)=>{
    const x=-3.09+i*1.079
    chip(reg,x,-1.253,.88,1.49,metal(0x425273))
    return numeral(reg,x,-1.253,.325,.598,light)
  })
  chip(calc,1.95,.766,2.67,2.63,metal(0x325583))
  for(const [a,b] of [[.915,.127],[.127,.915]])box(calc,brass,a,b,.108,1.39,.762,.377)
  const show=numeral(calc,2.49,.75,.351,.82,ink(coral))
  const trail=[]
  for(let i=0;i<7;i++){
    const x=.22+i*.155,y=-1.04-i*.164
    const pts=[[-.579,-1.07-i*.124],[x,-1.07-i*.124],[x+.31,y+.28],[2.01+i*.183,y+.28],[2.01+i*.183,-.46]]
    lead(bus,pts,i%2?brass:light,.032)
    trail.push(bead(bus,ink(0xffffa1),.067,x,y,.055,10))
  }
  for(let i=0;i<5;i++)lead(bus,[[-.59,.52+i*.247],[.63,.52+i*.247]],brass,.044)
  w.motion.push(t=>{
    const step=Math.floor(t/w.interval)%4
    leds.forEach((f,i)=>f(i===step))
    values[0](2);values[1](3);values[2](step===3?5:undefined)
    show(step===2?5:undefined)
    trail.forEach((b,i)=>{
      b.visible=step===1||step===3
      const v=t/w.interval%1
      b.position.set(-.44+(step===1?v:1-v)*2.88,-.816-i*.156,.069)
    })
  })
  return w
}
