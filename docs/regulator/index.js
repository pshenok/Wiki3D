import {group,bar,bead,box,path,surface,frosted,sky,coral} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,red,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

function dial(p,x,y,r,divisions){
  const face=group(p,null,x,y,.3)
  face.scale.setScalar(r)
  cyl(face,dark,1,.2)
  trim(face,steel,.97,.07,0,0,.12)
  const angle=f=>Math.PI*(.67-1.34*f)
  for(let j=0;j<=divisions;j++){
    const a=angle(j/divisions)
    bar(face,ivory,.044,[-.64*Math.sin(a),.64*Math.cos(a),.14],[-.82*Math.sin(a),.82*Math.cos(a),.14],8)
  }
  const hand=group(face)
  hand.name='needle'
  bar(hand,red,.064,[0,-.11,.18],[0,.69,.18],8)
  bead(face,brass,.13,0,0,.2)
  return f=>hand.rotation.z=angle(f)
}

// Unit-length spring. Its lower and upper anchors follow the two seats.
function spring(p,r,y0,y1,x=0,z=0){
  const coil=path(p,steel,u=>[x+r*Math.cos(14*Math.PI*u),u,z+r*Math.sin(14*Math.PI*u)],.05,140)
  coil.name='spring'
  const set=(low,high)=>{
    coil.position.y=low
    coil.scale.y=high-low
  }
  set(y0,y1)
  return set
}

const step=3,seat=-1.06
// Settled states. Force and downstream gauge pressure in relative units,
// with unit effective area and a spring that unloads as travel increases.
export function state(t){
  const travel=[.25,.75,0][Math.floor(t/step)%3]
  const force=1-.2*travel,pressure=force
  return {travel,force,pressure,gap:.68*travel}
}
export function create(){
  const w=exhibit([0,.03,0,7.52,5.92,.115,.14])
  w.interval=step
  const load=w.detail('spring',[.05,2.35,0],[.46,1.19,0,4.98,3.63,.09,.12])
  const sense=w.detail('diaphragm',[-.762,.863,.415],[.78,.24,0,5.69,5.42,.09,.1])
  const plug=w.detail('plug',[-.307,seat-.074,.51],[-.18,-1.36,0,6.96,3.11,.069,.18])
  cyl(load,dark,1.03,.191,0,2.595,0,48,'y')
  for(const d of [-1,1])bar(load,steel,.055,[d*.988,.86,0],[d*.988,2.55,0])
  const springHeight=spring(load,.417,1.09,2.49)
  const plate=cyl(sense,steel,.645,.11,0,0,0,48,'y')
  const rim=trim(sense,dark,1.03,.092,0,.871,0)
  rim.rotation.x=Math.PI/2
  const film=surface(sense,cyan,(u,v)=>{
    const angle=2*Math.PI*u,r=1.02-.38*v
    return [r*Math.cos(angle),-v,r*Math.sin(angle)]
  },48,2)
  film.position.y=.872
  const show=dial(sense,2.39,1.29,.733,5)
  cyl(sense,steel,.088,.511,2.39,.38,0,20,'y')
  cyl(sense,frosted(sky,.18),1.028,1.745,0,-.009,0,52,'y')
  cyl(sense,frosted(sky,.31),.414,2.52,2.096,-.23,0,32,'x')
  trim(sense,steel,.429,.071,3.37,-.23,0).rotation.y=Math.PI/2
  const high=frosted(coral,.2)
  cyl(plug,high,1.034,1.519,0,-1.821,0,44,'y')
  cyl(plug,high,.407,2.51,-2.101,-2.117,0,32,'x')
  trim(plug,steel,.427,.071,-3.364,-2.117,0).rotation.y=Math.PI/2
  cyl(plug,dark,1.078,.142,0,-2.613,0,44,'y')
  for(const d of [-1,1])box(plug,steel,.66,.195, .898,d*.727,seat+.0975,0)
  const rod=group(plug)
  rod.name='stem'
  cyl(rod,steel,.086,1.995,0,-.066,0,28,'y')
  cyl(rod,brass,.589,.147,0,seat-.0735,0,40,'y')
  plate.name='plate'
  const flow=group(plug)
  flow.name='stream'
  const particles=Array.from({length:25},()=>bead(flow,red,.059,0,0,0,12))
  w.motion.push(t=>{
    const {gap,travel,pressure}=state(t)
    plate.position.y=.927-gap
    rod.position.y=-gap
    sense.userData.anchor[1]=.872-.54*gap
    plug.userData.anchor[1]=seat-.0735-gap
    film.scale.y=Math.max(.001,gap)
    springHeight(plate.position.y+.09,2.497)
    show((pressure-.8)/.25)
    flow.visible=travel>0
    const path=[[-3.37,-2.11],[-.813,-2.11],[-.813,seat-gap/2],[-.258,seat-gap/2],[-.258,-.227],[.96,-.227],[3.37,-.227]]
    particles.forEach((m,i)=>{
      const u=6*((i/particles.length+t*.31*travel)%1)
      const j=Math.floor(u),f=u-j
      const [x,y]=path[j].map((v,k)=>v+(path[j+1][k]-v)*f)
      m.position.set(x,y,.168)
      m.material=y<seat?red:cyan
    })
  })
  w.update()
  return w
}
