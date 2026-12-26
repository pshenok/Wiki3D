import {exhibit} from '../lib/exhibit.js'
import {metal,ink} from '../lib/forms.js'
import {scene} from '../lib/organics.js'
import {group,box,bead,cyl,trim,paint,tau,dark,charcoal,steel} from '../gears/parts.js'
const {sin,cos}=Math
const ochre=metal(0xec9c27),black=metal(0x192332)
function wheel(p,x,z){
  const g=group(p,null,x,-.142,z),r=.648,d=.467
  cyl(g,black,r,d)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    box(g,charcoal,r*.157,.105*r,d*1.015,-r*sin(a),r*cos(a),0).rotation.z=a
  }
  cyl(g,dark,r*.62,d*1.052)
  cyl(g,black,r*.254,d*1.09)
  for(let i=0;i<8;i++)bead(g,steel,r*.055,r*.381*cos(i*tau/8),r*.381*sin(i*tau/8),Math.sign(z)*d*.529,8)
  return g
}
export function create(){
  const w=exhibit([.51,1.24,0,8.38,5.93,.704,.321])
  const forks=w.detail('forks',[2.64,1,.729],[2.62,1.05,0,4.26,4.35,.94,.55])
  const mast=w.detail('mast',[1.401,2.86,.712],[2.14,1.58,0,4.8,4.86,1.17,.19])
  const weight=w.detail('weight',[-1.793,1.011,.99],[.67,1.05,0,7.76,5.86,0,0])
  const {batch}=scene()
  const frame=group(forks),blades=group(frame),carriage=group(frame)
  const axle=.857,rear=-1.793,front=2.81
  frame.name='lift'
  for(const s of [-1,1]){
    const z=s*.712
    box(blades,steel,2.08,.119,.277,2.748,0,z)
    box(blades,steel,.171,1.325,.287,1.726,.604,z)
    box(mast,dark,.217,3.906,.198,1.401,1.677,z)
    box(mast,steel,.026,3.82,.085,1.51,1.677,z)
    box(carriage,ochre,.178,.51,.34,1.59,1.073,z)
    for(const x of [-1.379,axle])batch(wheel(weight,x,s*1.054))
    for(const x of [-1,.728])box(weight,black,.097,1.744,.116,x,1.627,s*.838)
  }
  box(carriage,dark,.231,.253,2.191,1.63,1.073,0)
  box(carriage,ochre,.4,.279,.376,1.47,1.073,0)
  box(mast,dark,.255,.176,1.692,1.401,3.61,0)
  box(mast,dark,.36,.176,1.75,1.401,-.229,0)
  // Two overlapping stages extend from a fixed barrel to the carriage.
  cyl(mast,ochre,.178,.94,1.401,.238,0,24,'y').name='barrel'
  const middle=cyl(mast,dark,.14,.94,1.401,0,0,24,'y')
  const rod=cyl(mast,steel,.108,.94,1.401,0,0,24,'y')
  middle.name='middle stage'
  rod.name='rod'
  box(weight,ochre,3.719,.815,1.98,-.556,.307,0)
  box(weight,ochre,1.233,.713,1.98,rear,1.011,0)
  box(weight,ochre,2.054,.149,1.993,-.087,2.553,0)
  box(weight,black,.405,.213,.542,-.492,.81,0)
  box(weight,dark,.811,.242,.863,-.492,1.021,0)
  box(weight,dark,.237,.732,.866,-.799,1.468,0)

  const pallet=group(frame,null,front),load=group(frame,null,front)
  pallet.name='pallet'
  load.name='load'
  const deck=group(pallet)
  deck.name='middle boards'
  const wood=paint(0xd99658,.03,.71),crate=paint(0x1cb5c6,.12,.48)
  for(const z of [-1.01,0,1.01])box(pallet,wood,1.78,.207,.154,0,-.044,z)
  for(let i=-3;i<=3;i++)box(Math.abs(i)===3?pallet:deck,wood,.238,.079,2.21,i*.254,.099,0)
  for(const x of [-.75,0,.75])box(pallet,wood,.24,.069,2.21,x,-.182,0)
  box(load,crate,1.64,1.256,1.978,0,.7665,0)
  for(const x of [-.492,.492])box(load,dark,.077,1.263,1.99,x,.767,0)
  batch(deck)
  batch(pallet)
  batch(load)

  // Project both horizontal distances onto a common line below the axle.
  const guides=group(weight),white=ink(0xffffff)
  guides.name='distances'
  trim(guides,white,.15,.029,axle,-.142,1.35)
  box(guides,white,.032,1.12,.032,axle,-.84,1.35)
  for(const [x,color] of [[rear,ink(0xffbe46)],[front,ink(0x3ce7fa)]]){
    box(guides,color,Math.abs(x-axle),.04,.04,(x+axle)/2,-1.25,1.35)
    box(guides,color,.036,.3,.036,x,-1.25,1.35)
  }
  const ends=[rear,front].map(x=>cyl(guides,white,.112,.262,x,0,1.35,20,'y',0))
  for(const arrow of ends)arrow.rotation.z=Math.PI
  w.interval=tau/12
  w.motion.push((t,id)=>{
    weight.visible=!id||id==='weight'
    guides.visible=id==='weight'
    mast.visible=id!=='forks'
    pallet.visible=id!=='mast'
    deck.visible=id!=='forks'
    load.visible=weight.visible
    const rise=.819*(1-cos(t))
    frame.position.y=-.266+rise
    middle.position.y=.282+rise/2
    rod.position.y=.337+rise
    ends[0].position.y=1.618
    ends[1].position.y=frame.position.y+1.65
    forks.userData.anchor=[3.744,frame.position.y,.712]
  })
  w.update()
  return w
}
