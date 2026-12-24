import {path,bar,bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,brass} from '../gears/parts.js'
import {red,blue,cyan} from '../lib/kinetics.js'
const {sin,cos,abs}=Math
export const bounce=x=>1-abs((x%4+4)%4-2)
export function create(){
  const w=exhibit([0,0,0,7.36,6.14,.59,.42])
  const boxframe=w.detail('walls',[2.09,0,0],[0,0,0,7.3,6.48,.87,.37])
  const gas=w.detail('gas',[0,0,0],[0,0,0,7.4,6.48,.43,.29])
  const one=w.detail('path',[0,0,0],[0,0,0,7.3,6.48,.51,.34])
  for(const i of [-1,1])for(const j of [-1,1]){
    bar(boxframe,blue,.049,[-2.11,i*1.72,j*1.72],[2.11,i*1.72,j*1.72])
    bar(boxframe,steel,.049,[i*2.11,-1.72,j*1.72],[i*2.11,1.72,j*1.72])
    bar(boxframe,steel,.049,[i*2.11,j*1.72,-1.72],[i*2.11,j*1.72,1.72])
    for(const s of [-1,1])bead(boxframe,blue,.109,i*2.11,j*1.72,s*1.72)
  }
  for(let i=0;i<48;i++){
    const p=bead(gas,cyan,.098)
    w.motion.push(t=>p.position.set(2*bounce(i*1.571+t*cos(i)),1.61*bounce(i*1.754+t*sin(i)),1.61*bounce(i*2.233+t*cos(i*3))))
  }
  for(let i=0;i<26;i++){
    const b=bead(one,i?brass:red,i?.061-.0017*i:.19)
    w.motion.push(t=>{
      const s=t-.041*i
      b.position.set(1.92*bounce(1.731*s),1.53*bounce(.95*s+.62),1.53*bounce(.71*s-.16))
      if(!i)one.userData.anchor=b.position.toArray()
    })
  }
  return w
}
