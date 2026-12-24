import {exhibit} from '../lib/exhibit.js'
import {cyl,brass,copper,dark,charcoal,steel,box,trim,paint} from '../gears/parts.js'
const {PI}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,0,0,8.6,6.61,0.29,0.65])
  const bars=w.detail('bars',[-0.5,1,0.75],[-0.5,1,0.75,6,4.18,0.36,0.81])
  const tubes=w.detail('tubes',[-1.2,-0.52,0.72],[-1.2,-0.52,0.72,3.93,3.93,0.33,0.32])
  const frame=w.detail('frame',[2.52,-1.27,0],[2.52,-1.27,0,4.31,4.31,0.33,0.32])
  for(let j=0;j<16;j++)for(let k=0;k<2;k++){
    if(k&&![0,1,3,4,5].includes(j%7))continue
    const x=.403*(j-7.5+k*.5),h=2.51-.114*j,z=k?-.74:.69
    box(bars,k?wood:amber,.371,.16,1.57-.039*j,x,1.08+k*.21,z)
    cyl(tubes,brass,.168,h,x,.79-h*.5,z,27,'y')
    loop(tubes,copper,.166,.8-h,x,z,.026)
  }
  for(const s of [-1,1]){
    box(frame,dark,6.98,.171,.126,0,.548,s*1.64)
    for(const d of [-1,1]){
      box(frame,steel,.141,2.54,.141,3.36*s,-.68,1.46*d)
      cyl(frame,charcoal,.182,.13,3.36*s,-2.04,1.46*d)
    }
    box(frame,wood,.29,.417,3.53,3.36*s,.75,0)
  }
  return w
}
