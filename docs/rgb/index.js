import {exhibit} from '../lib/exhibit.js'
import {box,bar,casework,graphite,metal,ink,sky,aqua,brass} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,0,0,8.19,5.59,.25,.21])
  w.interval=1.83
  const panel=w.detail('grid',[-2.02,.84,.19],[-1.69,0,0,4.68,4.99,.41,.19])
  const sample=w.detail('elements',[1.69,.874,.53],[1.99,.79,0,4.36,3.55,.45,.31])
  const output=w.detail('mix',[2.16,-1.42,.13],[2.13,-.3,0,4.45,5.32,.21,.12])
  box(panel,casework,4.13,4.23,.45,-1.76,0,-.169)
  const colors=[ink(0x55cce6),ink(0x4e74df),ink(0xff9e3f),ink(0x43dcb9),graphite]
  for(let j=0;j<14;j++)for(let i=0;i<14;i++){
    const x=i-6.5,y=j-6.5
    const ocean=y<-1.8?1:0
    const n=(x-2.3)**2+(y-2.46)**2<6?2:(Math.abs(x+2.5)<3-y*.92&&y>-2?3:ocean)
    if(i!==11||j!==6)box(panel,colors[n],.242,.242,.079,-1.76+x*.268,y*.268,.108)
  }
  const arr=[4,1,2,6,5,3,7,0]
  const palette=[0xff3434,0x20ff45,0x3674ff].map(inkColor=>ink(inkColor))
  box(sample,graphite,2.77,2.646,.34,2.175,.694,.045)
  const bars=palette.map((m,i)=>box(sample,m,.717,2.25,.355,1.309+.855*i,.7,.298))
  const lit=box(panel,ink(0xffffff),.263,.263,.19,-.554,-.134,.177)
  for(const v of [-1,1])bar(w.root,brass,.031,[-.54,-.134+v*.138,.266],[.808,.688+v*1.31,.178])
  box(output,casework,2.81,1.316,.29,2.18,-1.441,.044)
  const mix=box(output,ink(0xffffff),2.501,1.037,.17,2.18,-1.433,.239)
  w.motion.push(t=>{
    const n=arr[Math.floor(t/w.interval)%arr.length]
    bars.forEach((m,i)=>m.material=n&(4>>i)?palette[i]:casework)
    const hex=(n&4?0xff0000:0)+(n&2?0x00ff00:0)+(n&1?0x0000ff:0)
    for(const m of [mix,lit])m.material.color.setHex(hex)
  })
  return w
}
