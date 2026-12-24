import {exhibit} from '../lib/exhibit.js'
import {group,box,bar,cyl,steel,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0.27,0.04,0,8.87,7.46,0.46,0.32])
  const a=w.detail('crank',[-2,-1.11,.58],[-2,-1.11,.58,3.75,3.75,0.51,0.38])
  const b=w.detail('rocker',[0,1.26,0],[0,1.26,0,5.52,5.52,0.51,0.38])
  const c=w.detail('head',[3,1.43,0],[3,1.43,0,4.42,4.42,0.51,0.38])
  box(b,dark,8.03,.38,2.04,.18,-2.41,0)
  for(let s of [-1,1]){
    bar(b,steel,.167,[0,1.4,.36],[1*s,-2.34,.36])
    bar(b,steel,.167,[0,1.4,-.36],[1*s,-2.34,-.36])
  }
  const beam=group(b,null,0,1.4,0)
  box(beam,teal,5.27,.382,.438,.368,0,0)
  cyl(beam,brass,.352,1.25)
  const head=group(c,null,0,1.4,0)
  for(let i=0;i<=22;i++){
    const q=(i-11)*.034
    box(head,copper,.354,.137,.739,3.03*cos(q),3.03*sin(q),0).rotation.z=q
    if(i%4===0)bar(head,teal,.064,[2.11,0,0],[3.03*cos(q),3.03*sin(q),0])
  }
  box(a,teal,1.16,1.32,.867,-2,-1.66,0)
  cyl(a,steel,.35,1.27,-2,-.93,0)
  const drive=group(a,null,-2,-.93,.648)
  box(drive,dark,1.59,.32,.23)
  cyl(drive,brass,.18,.42,.674,0,0)
  cyl(drive,copper,.436,.344,-.654,0,0)
  const link=group(a)
  cyl(link,steel,.107,2.35,0,1.175,0,16,'y')
  cyl(link,brass,.19,1.12,0,2.35,-.37)
  cyl(c,teal,.341,.83,3.21,-1.89,0,28,'y')
  const wire=cyl(c,steel,.045,1,3.21,0,0,14,'y')
  const rod=cyl(c,brass,.121,2.1,3.21,0,0,14,'y')
  w.motion.push(t=>{
    const q=drive.rotation.z=1.66*t
    const x=-2+.674*cos(q),y=-.93+.674*sin(q)
    const d=Math.hypot(x,y-1.4)
    const angle=Math.atan2(1.4-y,-x)-Math.acos((d*d+4-2.35**2)/(4*d))
    beam.rotation.z=head.rotation.z=angle
    link.position.set(x,y,.724)
    link.rotation.z=Math.asin((x+2*cos(angle))/2.35)
    const h=-.501+3.21*angle
    wire.position.y=.5*(h+1.4)
    wire.scale.y=1.4-h
    rod.scale.y=(h+2.28)/2.1
    rod.position.y=(h-2.28)/2
  })
  return w
}
