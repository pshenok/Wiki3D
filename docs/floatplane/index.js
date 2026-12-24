import {exhibit} from '../lib/exhibit.js'
import {plate,bead,box,group,bar,paint,cyl,steel,light,dark,brass,tau} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {sin}=Math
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
  const w=exhibit([0.28,0.21,0,8.714,4.92,0.819,0.32])
  const red=paint(0xfc4931),glass=paint(0x206899)
  const air=w.detail('airframe',[1.13,.841,.45],[.85,.696,0,5.362,3.375,.568,.354])
  const floats=w.detail('floats',[.647,-1.147,1.037],[.42,-1.146,.76,6.735,3.67,.43,-.38])
  const rudders=w.detail('rudders',[-2.453,-1.362,.976],[-2.247,-1.12,.084,3.47,3.38,-.989,.294])
  profile(air,brass,.953,[[-2.91,.277],[-.52,.021],[1.67,.061],[2.031,.287],[1.984,.689],[1.298,.722],[.871,1.174],[-.537,1.174],[-1.115,.753],[-2.931,.522]])
  for(const s of [-1,1]){
    profile(air,glass,.033,[[-.814,.653],[1.126,.653],[.771,1.098],[-.448,1.098]],.488*s)
    box(air,brass,.084,.517,.039,.287,.873,s*.514)
    box(air,red,4.535,.089,.037,-.521,.385,s*.484)
    bar(air,steel,.043,[.48,.128,.476*s],[.14,1.18,3.151*s])
    box(air,red,1.41,.14,.239,.257,1.237,s*3.994)
  }
  box(air,light,1.48,.164,7.779,.257,1.237,0)
  profile(air,red,.154,[[-3.122,.38],[-2.633,.416],[-2.123,.524],[-2.692,1.61],[-3.074,1.621]])
  box(air,light,.82,.089,2.617,-2.66,.58,0)
  cyl(air,red,.368,.291,2,.437,0,32,'x',.28)
  const prop=propeller(air,2.234,.44,0,1.265,dark)
  w.motion.push(t=>prop.rotation.x=t*6+.56)
  for(const s of [-1,1]){
    const z=s*1.037
    profile(floats,light,.644,[[-2.184,-.951],[2.874,-.951],[3.179,-.857],[2.764,-1.268],[1.786,-1.432],[.113,-1.448],[.113,-1.305],[-2.184,-1.218]],z)
    box(floats,red,4.849,.066,.693,.42,-1.068,z)
    for(const x of [-.8,1.279]){
      bar(floats,steel,.054,[x,.154,.417*s],[x,-.97,z])
      bar(floats,dark,.035,[x,-.942,z],[.242,.071,.361*s])
    }
    const blade=group(rudders,null,-2.224,-1.198,z)
    cyl(blade,steel,.05,.48,0,0,0,16,'y')
    box(blade,red,.448,.473,.076,-.203,-.184,0)
    w.motion.push(t=>blade.rotation.y=.392*sin(t*1.522))
  }
  return w
}
