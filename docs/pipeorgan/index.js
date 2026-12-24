import {exhibit} from '../lib/exhibit.js'
import {cyl,brass,dark,charcoal,light,steel,box,trim,paint} from '../gears/parts.js'
const {PI,sin,abs}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),skin=paint(0xffe2aa,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,0,0,7.19,7.12,0.43,0.24])
  const pipes=w.detail('pipes',[0,1.34,0],[0,1.34,0,5.2,5.2,0.33,0.32])
  const manual=w.detail('manual',[0,-1.59,1.2],[0,-1.59,1.2,5.23,2.64,0.17,0.81])
  const stops=w.detail('stops',[2.06,-1.28,0.7],[2.06,-1.28,0.7,2.06,2.06,0.33,0.32])
  box(pipes,wood,5.52,.55,1.33,0,-.61,0)
  for(let i=-8;i<=8;i++){
    const h=3.26-1.62*abs(sin(i*PI/8))
    const x=i*.299
    cyl(pipes,steel,.139,h,x,h*.5-.36,0,28,'y')
    loop(pipes,light,.124,h-.36,x,0,.023)
    cyl(pipes,dark,.111,.017,x,h-.351,0,24,'y')
    box(pipes,brass,.178,.223,.069,x,.11,.121)
    box(pipes,dark,.167,.075,.06,x,.126,.144)
  }
  box(manual,wood,5.26,1.92,1.22,0,-1.8,0)
  box(manual,amber,5.51,.214,1.45,0,-2.89,0)
  box(manual,amber,3.97,.26,1.34,0,-1.88,1.06)
  for(let j=0;j<21;j++){
    box(manual,skin,.169,.103,1.11,(j-10)*.18,-1.693,1.16)
    if([0,1,3,4,5].includes(j%7))box(manual,charcoal,.11,.105,.612,(j-9.5)*.18,-1.59,.913)
  }
  for(const s of [-1,1])for(let j=0;j<6;j++){
    const x=s*(2.08+.34*(j%2)),y=-1.16-.312*Math.floor(j/2)
    cyl(stops,brass,.085,.33,x,y,.693)
    cyl(stops,charcoal,.147,.16,x,y,.93)
    cyl(stops,skin,.117,.035,x,y,1.018)
  }
  return w
}
