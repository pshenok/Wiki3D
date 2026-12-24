import {exhibit} from '../lib/exhibit.js'
import {box,group,bead,cyl,casework,graphite,brass,nickel,light,dim,smooth} from '../lib/digital.js'
import {copper} from '../gears/parts.js'
import {amber,winding} from '../lib/electrical.js'
const {sin,max,min}=Math
export function create(){
  const w=exhibit([0,.04,0,7.48,5.41,.48,.36])
  const coil=w.detail('coil',[-.86,-.57,.89],[-.83,-.39,0,3.82,3.88,.63,.27])
  const lever=w.detail('arm',[-2.35,1.02,0],[-.24,1.27,0,5.96,2.73,.48,.46])
  const contacts=w.detail('contacts',[2.13,1.24,0],[2.14,.86,0,3.49,3.35,-.53,.38])
  box(coil,casework,6.37,.29,2.69,0,-1.54,0)
  const spool=group(coil,null,-.72,-.35,0)
  cyl(spool,nickel,.491,2.39,0,0,0,36,'y')
  winding(spool,.802,1.63,10,copper,.073)
  for(const s of [-1,1])cyl(spool,graphite,.968,.13,0,.918*s,0,36,'y')
  box(lever,dim,.34,2.59,1.16,-2.49,-.111,0)
  const hinge=group(lever,null,-2.49,1.05,0)
  cyl(hinge,brass,.236,1.58,0,0,0)
  box(hinge,nickel,4.96,.218,1,2.18,0,0)
  box(hinge,brass,.81,.111,.59,4.58,-.155,0)
  box(contacts,copper,.226,2,.57,2.61,-.4,0)
  box(contacts,copper,.86,.111,.57,2.299,.604,0)
  cyl(contacts,nickel,.23,.18,2.146,.75,0,28,'y')
  const indicator=bead(contacts,amber,.22,2.68,-1.304,.91)
  w.motion.push(t=>{
    const u=smooth(min(1,max(0,.5+2.8*sin(t*1.7))))
    hinge.rotation.z=.156*(1-u)
    indicator.material=u===1?light:dim
  })
  return w
}
