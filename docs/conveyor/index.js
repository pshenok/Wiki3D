import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,circle,steel,light,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
import {T,surface} from '../lib/forms.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,.317,0,10.282,4.579,.41,.361])
  const drive=w.detail('head',[3.636,0,1.16],[3.068,0,.236,3.987,3.736,.561,.39])
  const support=w.detail('idlers',[.864,.414,.92],[0,0,.314,5.356,3.286,.24,.166])
  const carry=w.detail('belt',[-2.548,.869,0],[0,.666,0,8.354,3.597,.291,.526])
  const r=.772,d=3.726,speed=1.637
  for(const s of [-1,1]){
    const drum=group(drive,null,s*d,0,0)
    cyl(drum,s>0?brass:teal,r,2.148)
    cyl(drum,dark,.367,2.268)
    cyl(drum,steel,.165,2.582)
    circle(6,.541,(a,b)=>cyl(drum,steel,.082,2.19,a,b,0,6))
    w.motion.push(t=>{drum.rotation.z=-t*speed/r})
    box(support,dark,7.433,.153,.105,0,.019,s*1.154)
    box(carry,charcoal,d*2,.098,2,0,s*(r+.049),0)
    const outer=charcoal.clone()
    outer.side=T.DoubleSide
    surface(carry,outer,(u,v)=>[s*(d+(r+.098)*sin(u*PI)),(r+.098)*cos(u*PI),v*2-1],30,2)
    for(const z of [-1,1]){
      box(support,teal,.223,1.091,.165,s*2.58,-.537,1.154*z)
      box(support,steel,.698,.132,.355,s*2.58,-1.111,1.154*z)
    }
  }
  for(let i=-4;i<=4;i++){
    const roller=group(support,null,i*.655,r-.257,0)
    cyl(roller,copper,.257,2.059)
    cyl(roller,steel,.088,2.321)
    w.motion.push(t=>{roller.rotation.z=-t*speed/.257})
  }
  for(let i=0;i<3;i++){
    const parcel=group(carry)
    box(parcel,brass,1.219,.836,1.277)
    box(parcel,copper,.196,.852,1.291)
    box(parcel,light,.511,.338,.016,.212,0,.648)
    w.motion.push(t=>{parcel.position.set((t*speed+2.48*i)%7.44-3.72,r+.516,0)})
  }
  return w
}
