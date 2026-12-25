import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,paint,cyl,box,bar,bead,light,plate,brass} from '../gears/parts.js'
import {stringMotion} from '../lib/string-motion.js'
import {scene} from '../lib/organics.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,2.9,0,5.1,6,.32,.17])
  const frame=w.detail('frame',[-2,4.9,0],[0,3,0,5.58,6.18,-.39,.16])
  const strings=w.detail('strings',[0,3,.12],[0,2.9,0,7.35,5.94,0,0])
  const body=w.detail('body',[.85,1.75,0],[.39,1.706,0,5.68,2.85,-.14,-1.18])
  const rose=paint(0x9c3421,.15),pine=paint(0xffc76b,.1),blue=paint(0x3d90ff),red=paint(0xff3526)
  const angle=.921,rail=-.3055
  const xAt=u=>-2+4.1*u
  const base=u=>1.706+((xAt(u)-.24)*Math.cos(angle)-rail)/Math.sin(angle)
  const profile=u=>5.27-1.96*u-.49*Math.sin(5.81*u)
  const long=.1,short=.1+14*.039
  // Shape the neck so the two highlighted spans have a 2:1 length ratio.
  const rise=(profile(long)-base(long))/2-(profile(short)-base(short))
  const neck=u=>profile(u)+rise*Math.sin(Math.PI*Math.max(0,(u-long)/(short-long))/2)**2
  const pins=group(frame)
  cyl(frame,rose,.177,5.23,-2,2.92,0,32,'y')
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    cyl(pins,brass,.022,4.21,-2+.17*Math.cos(a),2.83,.17*Math.sin(a),8,'y')
  }
  for(const y of [.44,.62,.73,4.96,5.09,5.33,5.55])cyl(pins,brass,.27,.089,-2,y,0,30,'y')
  bead(frame,brass,.167,-2,5.69)
  for(const z of [-.133,.133]){
    path(frame,rose,u=>[-2+4.1*u,neck(u),z],.165)
    path(frame,brass,u=>[-2+4.1*u,neck(u)+.113,z*1.89],.033)
  }
  const foot=group(body)
  box(foot,rose,1.54,.3,1.32,-1.51,.246,0)
  box(foot,brass,1.59,.09,1.38,-1.51,.096,0)
  cyl(frame,brass,.215,.632,2.066,3.47,0,24)
  const s=group(body,null,.24,1.706,0)
  s.rotation.z=-angle
  const bottom=-2.18,top=2.48,length=top-bottom,mid=(top+bottom)/2
  const side=new T.Shape()
  side.moveTo(-.68,bottom)
  side.lineTo(.68,bottom)
  side.lineTo(.257,top)
  side.lineTo(-.257,top)
  side.closePath()
  function panel(material,x,thickness){
    const p=plate(s,material,side,thickness,0,0,0,0)
    p.geometry.translate(0,0,-thickness/2).rotateY(Math.PI/2)
    p.position.x=x
    return p
  }
  panel(pine,-.217,.083).name='soundboard'
  panel(paint(0x553523),-.171,.012)
  box(s,brass,.061,length-.02,.091,-.275,mid,0).name='rail'
  for(const sign of [-1,1]){
    const wall=box(s,rose,.51,Math.hypot(length,.423),.05,.066,mid,.441*sign)
    wall.rotation.x=-sign*Math.atan(.423/length)
    box(s,rose,.51,.055,sign<0?1.28:.46,.066,mid+(length/2-.03)*sign,0)
  }
  for(let i=0;i<5;i++){
    const opening=new T.Path()
    opening.absellipse(0,-1.65+i*.899,.213-i*.023,.321-i*.026,0,2*Math.PI,true)
    side.holes.push(opening)
  }
  panel(rose,.347,.071).name='back'
  const {batch}=scene(),fixed=group(strings)
  w.interval=.32
  for(let i=0;i<23;i++){
    const u=.1+i*.039,x=xAt(u),y=neck(u)
    const from=[x,base(u),0],to=[x,y,0]
    cyl(pins,brass,.042,.71,x,y,0,12)
    if(i===0||i===14){
      w.motion.push(stringMotion(strings,from,to,w.interval*(i===0?2:1),i===0?-3.12:3.05))
    }else bar(fixed,i%7===0?red:i%7===3?blue:light,.016,from,to)
  }
  batch(pins)
  batch(fixed)
  w.motion.push((t,id)=>{
    frame.visible=strings.visible=foot.visible=id!=='body'
    s.rotation.z=id==='body'?-Math.PI/2:-angle
  })
  return w
}
