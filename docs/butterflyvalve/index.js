import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,bar,annulus,steel,light,dark,teal,brass,copper} from '../gears/parts.js'
import {flange} from '../ballvalve/index.js'
const {sin,PI}=Math

export function create(){
  const w=exhibit([0,.235,0,5.21,4.88,.95,.24])
  // The overview starts halfway through the turn. Two steps reach the
  // open stop, then four span the full quarter turn to closed.
  w.interval=PI/4
  const body=w.detail('body',[1.69,-.62,.92],[.32,.21,0,5.1,4.9,.64,.25])
  const blade=w.detail('disk',[.035,.62,.51],[0,.26,-.13,4.4,4.21,PI/2,0])
  const axle=w.detail('shaft',[0,1.718,0],[0,.62,-.16,5.02,4.28,0,1.32])
  for(const s of [-1,1]){
    flange(body,1.725*s,1.35,teal)
    // End the dark sleeve at the steel liner so their bores do not overlap.
    const lip=group(body,null,s*1.49,0,0)
    lip.rotation.y=PI/2
    annulus(lip,dark,1.35,1.445,.15)
    for(const sign of [-1,1])bar(body,steel,.058,[0,1.476*sign,0],[s*1.696,1.476*sign,0])
  }
  cyl(blade,brass,1.34,.095,0,0,0,64,'x')
  for(let i=-1;i<=1;i++){
    cyl(blade,copper,.095,.398,0,i*.738,0,18,'x')
    cyl(blade,light,.075,.437,0,i*.738,0,6,'x')
  }
  cyl(axle,steel,.125,3.87,0,.271,0,28,'y')
  for(const s of [-1,1])cyl(w.root,dark,.24,.317,0,s*1.58,0,28,'y')
  box(axle,teal,.294,.188,1.952,0,2.036,-.793)
  cyl(axle,brass,.148,.181,0,2.174,0,6,'y')
  w.motion.push(t=>{axle.rotation.y=blade.rotation.y=PI/4*(1+sin(t))})
  return w
}
