import {bar,bead,ink,coral} from '../lib/forms.js'
import {cyl,brass,steel} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,PI,abs,max}=Math
export function create(){
  const w=exhibit([0,0,0,9.21,4.83,.43,.42])
  const electric=w.detail('electric',[-2,1.1,0],[0,0,0,9.14,4.18,.04,.03])
  const magnetic=w.detail('magnetic',[2,0,1.18],[0,0,0,9.17,4.15,0,1.52])
  const travel=w.detail('travel',[4.21,0,0],[1.54,0,0,6.84,4.19,.45,.39])
  bar(travel,steel,.029,[-4.31,0,0],[4.27,0,0])
  cyl(travel,brass,.121,.36,4.34,0,0,16,'x',0)
  for(const [p,i,c] of [[electric,0,coral],[magnetic,1,0x41ceff]]){
    const mat=ink(c)
    for(let j=0;j<=48;j++){
      const x=j/6-4
      const stem=cyl(p,mat,.017,1,x,0,0,7,i?'z':'y')
      const tip=bead(p,mat,.051,x,0,0,9)
      const dim=i?'z':'y'
      w.motion.push(t=>{
        const h=1.55*sin(x*PI/2-t*1.44)
        tip.position[dim]=h
        stem.position[dim]=h/2
        stem.scale.y=max(.001,abs(h))
      })
    }
  }
  return w
}
