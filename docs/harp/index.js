import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,paint,cyl,box,bar,bead,light,charcoal,brass} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,2.9,0,5.1,6,.32,.17])
  const frame=w.detail('frame',[-2,4.9,0],[-1.25,4.7,0,3.2,2.9,-.65,.18])
  const strings=w.detail('strings',[0,3,.12],[0,2.9,0,3.5,4,.23,.35])
  const body=w.detail('body',[.85,1.75,0],[.6,1.8,0,4.9,3.7,2.68,.46])
  const rose=paint(0x9c3421,.15),pine=paint(0xffc76b,.1),blue=paint(0x3d90ff),red=paint(0xff3526)
  const neck=u=>5.27-1.96*u-.49*Math.sin(5.81*u)
  const base=u=>.47+3.11*u
  cyl(frame,rose,.177,5.23,-2,2.92,0,32,'y')
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    cyl(frame,brass,.022,4.21,-2+.17*Math.cos(a),2.83,.17*Math.sin(a),8,'y')
  }
  for(const y of [.44,.62,.73,4.96,5.09,5.33,5.55])cyl(frame,brass,.27,.089,-2,y,0,30,'y')
  bead(frame,brass,.167,-2,5.69)
  for(const z of [-.133,.133]){
    path(frame,rose,u=>[-2+4.1*u,neck(u),z],.165)
    path(frame,brass,u=>[-2+4.1*u,neck(u)+.113,z*1.89],.033)
  }
  box(body,rose,1.54,.3,1.32,-1.51,.246,0)
  box(body,brass,1.59,.09,1.38,-1.51,.096,0)
  cyl(frame,brass,.215,.632,2.066,3.47,0,24)
  const s=group(body,null,.24,1.706,0)
  s.rotation.z=-.921
  cyl(s,rose,.68,4.96,0,0,0,32,'y',.257).scale.x=.56
  box(s,pine,.083,4.96,1.31,-.217,0,0)
  box(s,brass,.061,4.94,.091,-.275,0,0)
  for(let i=0;i<5;i++)bead(s,charcoal,1,.373-i*.042,-2+i*.88,0).scale.set(.026,.262-i*.02,.171-i*.014)
  for(let i=0;i<23;i++){
    const u=.1+i*.039,x=-2+4.1*u,y=neck(u)
    cyl(frame,brass,.042,.71,x,y,0,12)
    bar(strings,i%7===0?red:i%7===3?blue:light,.016,[x,base(u)-.12,0],[x,y,0])
  }
  return w
}
