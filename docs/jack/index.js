// Equal-length rhombus links are constrained by the distance between the
// lateral pivots. The screw rotates in the right trunnion and engages the left.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,trim,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'
const amber=paint(0xffae17,.38,.29),gold=paint(0xdc7414,.47,.38)
const iron=paint(0x42536b,.56,.31),ink=paint(0x1b2638,.34,.5),rubber=paint(0x0a1221,.09,.83)
const length=2.896,lead=.265,foot=.48
const signs=[-1,1]

// A single-start thread with a flat crest and sloping flanks.
function thread(g){
  const positions=[],indices=[]
  const segments=21,turns=22
  for(let i=0;i<=turns*segments;i++){
    const angle=tau*i/segments,x=-6.113+i*lead/segments
    for(const [dx,r] of [[-.10,.129],[-.035,.191],[.035,.191],[.10,.129]]){
      positions.push(x+dx,Math.cos(angle)*r,Math.sin(angle)*r)
    }
    if(i===turns*segments)break
    for(let j=0;j<3;j++){
      const a=i*4+j
      indices.push(a,a+4,a+1,a+1,a+4,a+5)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.computeVertexNormals()
  mesh(g,steel,geo)
}
function spindle(g){
  cyl(g,iron,.136,6.59,-2.94,0,0,26,'x')
  thread(g)
  cyl(g,steel,.133,.085,-6.274,0,0,20,'x',.093)
  for(const s of signs)cyl(g,steel,.255,.109,s*.325,0,0,24,'x')
  cyl(g,brass,.236,.177,.438,0,0,6,'x')
  cyl(g,ink,.166,.227,.594,0,0,16,'x')
  bar(g,light,.071,[.644,0,0],[.644,.873,0],14)
  bar(g,steel,.069,[.644,.875,0],[1.562,.875,0],14)
  cyl(g,ink,.138,.708,1.192,.875,0,18,'x')
  for(let i=0;i<6;i++)cyl(g,teal,.14,.037,.966+.091*i,.875,0,16,'x')
  cyl(g,steel,.151,.081,1.557,.875,0,16,'x')
}
function hinge(g,mat){
  cyl(g,mat,.317,1.46,0,0,0,30)
  for(const s of signs){
    cyl(g,ink,.238,.16,0,0,s*.798,24)
    cyl(g,steel,.216,.109,0,0,s*.884,28)
    cyl(g,iron,.137,.111,0,0,s*.931,6)
    cyl(g,light,.074,.077,0,0,s*.973,18)
  }
}
function arm(g,side){
  const link=group(g)
  for(const s of signs){
    const frame=group(link,null,0,0,s*(side>0?.592:.416))
    box(frame,amber,length,.462,.145,length*.5,0,0)
    for(const y of [-.209,.209])box(frame,gold,length-.492,.049,.175,length*.5,y,0)
    for(const x of [0,length])cyl(frame,amber,.294,.144,x,0,0,28)
    const stripe=group(frame,null,length*.5,0,s*.083)
    box(stripe,gold,1.914,.192,.043,0,0,0)
    box(stripe,amber,1.837,.133,.053,0,0,s*.003)
    for(const a of [-1,1])cyl(stripe,gold,.091,.051,.941*a,0,0,12)
  }
  box(link,gold,.963,.076,side>0?1.178:.832,length*.5,0,0)
  return link
}

export function create(){
  const root=new T.Group()
  const arms=group(root),pivots=group(root),screw=group(root),saddle=group(root,[0,.429,.582])
  const base=group(pivots)
  box(base,ink,3.31,.162,2.01,0,.055,0)
  for(const s of signs){
    box(base,iron,3.097,.084,.214,0,.157,s*.765)
    box(base,iron,1.146,.541,.148,0,.39,s*.73)
    box(base,steel,1.763,.062,.117,0,.235,s*.719)
    for(const a of signs)cyl(base,dark,.109,.131,s*1.324,.193,a*.762,6,'y')
  }
  box(saddle,iron,1.751,.212,1.685,0,.355,0)
  box(saddle,rubber,1.643,.113,1.628,0,.512,0)
  for(const s of signs){
    box(saddle,iron,.975,.448,.122,0,.176,s*.743)
    box(saddle,ink,.682,.149,1.527,s*.441,.589,0)
    for(let i=-4;i<=4;i++)box(saddle,rubber,.611,.072,.095,s*.441,.687,.158*i)
  }
  const bottom=group(pivots,null,0,foot),top=group(pivots)
  hinge(bottom,steel)
  hinge(top,steel)
  const joints=[group(pivots),group(pivots)]
  hinge(joints[0],copper)
  hinge(joints[1],iron)
  const links=[arm(arms,-1),arm(arms,-1),arm(arms,1),arm(arms,1)]
  const shaft=group(screw)
  spindle(shaft)
  function update(t=0){
    const x=2.187+.472*Math.cos(.824*t+1.325)
    const h=Math.sqrt(length*length-x*x)
    const a=Math.atan2(h,x)
    top.position.y=saddle.position.y=foot+2*h
    joints[0].position.set(-x,foot+h,0)
    joints[1].position.set(x,foot+h,0)
    for(let i=0;i<4;i++){
      links[i].position.y=i<2?foot:foot+2*h
      const angle=i<2?a:-a
      links[i].rotation.z=i%2?angle:Math.PI-angle
    }
    screw.position.copy(joints[1].position)
    shaft.rotation.x=(2*x-4.59)*tau/lead
    screw.userData.anchor=[.474,0,.15]
    arms.userData.anchor=[-.531*x,foot+1.469*h,.646]
    pivots.userData.anchor=[-x,foot+h,.974]
  }
  function view(id,aspect=1){
    const x=screw.position.x,y=screw.position.y
    if(id==='screw')return {center:[x-.604,y,0],span:4.149,yaw:.321,pitch:.223}
    if(id==='arms')return {center:[0,y,0],span:6.861,yaw:-.174,pitch:.083}
    if(id==='pivots')return {center:[-x,y,0],span:3.187,yaw:-.508,pitch:.291}
    if(id==='saddle')return {center:[0,saddle.position.y+.123,0],span:3.425,yaw:.54,pitch:.51}
    return {center:[-.187,2.731,0],span:Math.max(7.503,10.345/Math.max(1,aspect)),yaw:.383,pitch:.231}
  }
  update()
  return {root,targets:{screw,arms,pivots,saddle},view,update}
}
