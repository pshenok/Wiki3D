import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,mesh,paint,cyl,box,bar,trim,light,steel,charcoal,brass} from '../gears/parts.js'

export function create(){
  const w=exhibit([0,0,0,2.46,9,.666,.24])
  const reed=w.detail('reed',[0,3.96,.19],[0,3.63,.1,1.55,2.27,-.54,.212])
  const keys=w.detail('keys',[.12,.485,.33],[0,.35,.11,2.42,4.48,.52,.19])
  const bell=w.detail('bell',[0,-4,.59],[0,-3.56,0,2.36,2.24,.46,-.88])
  const ebony=paint(0x242131,.19)
  cyl(keys,ebony,.315,5.644,0,-.143,0,38,'y')
  cyl(reed,ebony,.352,.604,0,2.94,0,38,'y')
  cyl(reed,ebony,.336,1.25,0,3.851,0,38,'y',.118)
  const blade=box(reed,paint(0xf5b65a,.14),.306,1.186,.058,0,3.849,.26)
  blade.rotation.x=-.173
  for(const y of [3.41,3.666])cyl(reed,brass,.39,.094,0,y,0,36,'y')
  for(const y of [-2.94,-.266,-.126,2.65,3.216])cyl(keys,steel,.356,.087,0,y,0,36,'y')
  for(const d of [-1,1]){
    cyl(keys,steel,.04,4.728,d*.369,-.103,.1,16,'y')
    for(let i=0;i<7;i++)bar(keys,steel,.057,[d*.26,i*.736-2.25,.1],[d*.389,i*.736-2.25,.1])
  }
  for(let i=0;i<10;i++){
    const y=i*.505-2.483,d=i%2?1:-1
    trim(keys,light,.142,.035,0,y,.325)
    cyl(keys,charcoal,.118,.03,0,y,.327)
    if(i===2||i===3||i===4||i===6||i===7||i===8)continue
    const arm=group(keys,null,d*.369,y,.106)
    bar(arm,steel,.039,[0,0,0],[-d*.369,0,.31])
    cyl(arm,steel,.179,.087,-d*.369,0,.31,22)
    w.motion.push(t=>{arm.rotation.y=d*.26*(1+Math.sin(t*2+i))})
  }
  const profile=[[.311,-2.95],[.369,-3.51],[.467,-3.93],[.725,-4.33],[.779,-4.426],[.687,-4.426],[.398,-3.94],[.224,-3.51],[.223,-2.95]]
  mesh(bell,ebony,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48))
  trim(bell,light,.753,.048,0,-4.432,0).rotation.x=Math.PI/2
  return w
}
