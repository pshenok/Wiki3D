import {exhibit} from '../lib/exhibit.js'
import {plate,bead,box,group,bar,paint,cyl,steel,dark,brass,tau} from '../gears/parts.js'
import {T} from '../lib/forms.js'
function profile(p,m,d,xy,z=0){
  const outline=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
  return plate(p,m,outline,d,0,0,z,.012)
}
function propeller(parent,x,y,z,r,material,count=2){
  const hub=group(parent,null,x,y,z)
  cyl(hub,steel,.117*r,.21*r,0,0,0,24,'x')
  for(let i=0;i<count;i++){
    const blade=group(hub)
    blade.rotation.x=i*tau/count
    bead(blade,material,r*.53,0,.47*r,0).scale.set(.068,1,.174)
    box(blade,brass,.054*r,.062*r,.12*r,0,.94*r,0)
  }
  return hub
}
export function create(){
  const w=exhibit([0,0.02,0,9.01,5.4,0.899,0.397])
  const linen=paint(0xffe5b6,.08,.77),ash=paint(0xb36334,.25,.42)
  const wings=w.detail('wings',[.35,.68,2.91],[0,.17,2.39,5.13,3.759,.96,.246])
  const drive=w.detail('propellers',[-1.39,.02,1.57],[-.92,0,0,6.71,3.89,-1.138,.24])
  const pitch=w.detail('elevator',[2.67,.337,.167],[2.39,0,0,3.92,2.67,.86,.34])
  for(const y of [-.69,.67]){
    profile(wings,linen,8.58,[[-.89,y],[0,y+.058],[.68,y+.027],[.878,y],[.867,y-.04],[-.85,y-.04]])
    for(let i=-16;i<=16;i++)bar(wings,ash,.009,[-.85,y+.014,i*.26],[.82,y+.042,i*.26])
  }
  for(let i=-4;i<=4;i++)for(const x of [-.682,.58]){
    bar(wings,ash,.025,[x,-.68,i],[x,.685,i])
    if(i<4)for(let s=0;s<2;s++)bar(wings,steel,.008,[x,-.67,i+s],[x,.676,i+1-s])
  }
  box(drive,dark,.658,.29,.472,-.029,-.49,.48)
  for(let j=0;j<4;j++)cyl(drive,steel,.07,.14,-.263+j*.15,-.28,.48,16,'y')
  for(const s of [-1,1]){
    const z=s*1.572
    bar(drive,steel,.046,[-.68,0,z],[-1.46,0,z])
    for(let j=0;j<2;j++)bar(drive,dark,.017,[-.72,-.541+j*.18,.48],[-.72,-.086+j*.178,z])
    const prop=propeller(drive,-1.398,0,z,.925,ash)
    w.motion.push(t=>prop.rotation.x=s*(t*4+.923))
    for(const y of [-.67,.67])bar(wings,ash,.025,[-.682,y,s*.53],[-2.722,Math.sign(y)*.461,.206*s])
    box(wings,linen,.519,.921,.035,-2.72,0,s*.206)
    bar(pitch,ash,.036,[-1.064,-.975,.494*s],[2.478,-.975,.494*s])
    for(const x of [-.642,.59])bar(pitch,ash,.03,[x,-.69,.494*s],[x,-.97,.494*s])
    for(const y of [-.39,.33]){
      bar(pitch,ash,.029,[.65,y*1.77,.494*s],[2.651,y,.494*s])
    }
    bar(pitch,ash,.032,[2.478,-.975,.494*s],[2.651,.33,.494*s])
    bar(pitch,ash,.026,[2.65,-.39,1.18*s],[2.65,.33,1.18*s])
  }
  for(const y of [-.39,.33])box(pitch,linen,.69,.058,2.612,2.65,y,0)
  return w
}
