import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bar,bead,trim,circle,steel,light,dark,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),navy=paint(0x1c477b),pink=paint(0xff4464),blue=paint(0x329dfe)
  const colors=[pink,brass,blue,teal]
  const support=group(root,[-.933,-2.076,1.013]),rim=group(root,[1.519,1.813,.679])
  const cabins=group(root,[2.694,-.492,0])
  const wheel=group(rim),cars=[],R=2.97
  box(support,dark,5.784,.283,3.14,0,-4.144,0)
  box(support,steel,5.827,.092,3.174,0,-3.967,0)
  for(const z of [-1,1]){
    for(const x of [-1,1]){
      bar(support,navy,.119,[0,0,z*.991],[x*1.913,-3.918,z*1.248])
      bar(support,teal,.053,[0,0,z*1.084],[x*1.91,-3.92,z*1.333])
      box(support,navy,.592,.318,.469,x*1.913,-3.787,z*1.248)
    }
    bar(support,navy,.089,[-1.17,-2.368,z*1.161],[1.17,-2.368,z*1.161])
    cyl(support,navy,.421,.247,0,0,z*1.021)
    cyl(support,brass,.32,.116,0,0,z*1.16)
    cyl(support,light,.144,.161,0,0,z*1.204)
    for(const d of [2.722,R])trim(wheel,d===R?light:brass,d,.055,0,0,z*.573,96)
    circle(24,R,(x,y,a,i)=>{
      const end=[x,y,z*.573]
      const inner=[2.722*Math.cos(a+tau/24),2.722*Math.sin(a+tau/24),z*.573]
      bar(wheel,i%2?steel:teal,i%2?.017:.035,[0,0,z*.378],end,8)
      bar(wheel,steel,.03,end,inner,6)
      bead(wheel,colors[Math.floor(i/2)%4],.097,...end,8)
    })
  }
  cyl(wheel,dark,.289,2.117)
  circle(12,R,(x,y,a,i)=>{
    const g=group(cabins,null,x,y,0)
    cars.push({a,g})
    box(g,light,.038,.428,.706,0,-.352,0)
    const m=colors[i%4]
    cyl(g,steel,.056,1.27)
    box(g,m,.711,.091,.816,0,-.138,0)
    box(g,m,.622,.117,.731,0,-.637,0)
    box(g,navy,.558,.362,.673,0,-.365,0)
    box(g,m,.609,.128,.704,0,-.52,0)
    for(const s of [-1,1]){
      box(g,steel,.034,.44,.699,s*.269,-.35,0)

    }
  })
  function update(t=0){
    const theta=.273*t
    wheel.rotation.z=theta
    for(const {a,g} of cars)g.position.set(R*Math.cos(a+theta),R*Math.sin(a+theta),0)
    cabins.userData.anchor=[cars[0].g.position.x,cars[0].g.position.y-.479,.376]
    rim.userData.anchor=[0,R,.574]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.564,0,8.779,.514,.162],
      cabins:[cars[0].g.position.x,cars[0].g.position.y-.25,0,2.84,.49,.213],
      rim:[0,1.534,.384,4.755,.333,.363],
      support:[0,-1.872,1.16,5.759,-.8,.212]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{cabins,rim,support},update,view}
}
