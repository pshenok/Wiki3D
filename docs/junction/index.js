import {exhibit} from '../lib/exhibit.js'
import {box,group,bead,casework,graphite,nickel,light} from '../lib/digital.js'
import {trim} from '../gears/parts.js'
import {red,blue,white,sign} from '../lib/electrical.js'
const {floor}=Math
export function create(){
  const w=exhibit([0,.33,0,8.12,4.83,.4,.31])
  const left=w.detail('holes',[-2.32,.55,.8],[-1.92,.12,0,4.14,3.59,.38,.34])
  const right=w.detail('electrons',[2.34,.47,.83],[1.85,.12,0,4.42,3.67,-.42,.34])
  const center=w.detail('depletion',[0,-.52,.87],[0,.1,0,4.12,3.47,.11,.38])
  const band=box(center,casework,1,2.41,1.69)
  const walls=[]
  for(const s of [-1,1]){
    const g=s<0?left:right
    const slab=box(g,s<0?red:blue,3,2.4,1.66)
    const ion=group(center)
    for(let j=-1;j<=1;j++){
      sign(ion,0,.73*j,.86,s>0)
      for(let i=0;i<3;i++){
        const x=s*(1.36+.789*i)
        if(s<0)trim(g,white,.147,.046,x,.714*j,.876)
        else bead(g,light,.153,x,.714*j,.867,18)
      }
    }
    box(g,nickel,.18,2.46,1.72,3.38*s,0,0)
    box(g,graphite,.33,.51,.33,3.38*s,1.46,0)
    const symbol=group(g,null,3.38*s,1.49,.19)
    sign(symbol,0,0,0,false)
    const plus=box(symbol,white,.055,.265,.041)
    walls.push({slab,s,ion,plus})
  }
  w.interval=2.4
  w.motion.push(t=>{
    const forward=floor(t/w.interval)%2===0,d=forward?.362:.996
    band.scale.x=2*d
    for(const {slab,s,ion,plus} of walls){
      ion.position.x=s*d*.568
      slab.position.x=s*(3.32+d)/2
      slab.scale.x=(3.32-d)/3
      plus.visible=forward===(s<0)
    }
  })
  return w
}
