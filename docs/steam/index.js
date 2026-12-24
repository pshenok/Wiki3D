// Horizontal double-acting steam engine. The crank angle drives an exact
// slider-crank constraint. Admission timing is schematic, with no cutoff.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,plate,trim,annulus,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'
const green=paint(0x147069,.38,.30),pine=paint(0x134943,.48,.36)
const red=paint(0xc43821,.39,.31),gold=paint(0xe5a44b,.57,.26),alloy=paint(0xd1dce6,.63,.26)
const hot=paint(0xff8e32,.17,.45),cool=paint(0x4896ca,.19,.47)
const X=2.59,throwRadius=.731,rodLength=3.56,shaftLength=2.44
const center=X-rodLength-shaftLength,z=.962
const tube=(g,m,r,d,x,y=0,n=48)=>cyl(g,m,r,d,x,y,0,n,'x')
function collar(g,m,x,r,b){trim(g,m,r,b,x,0,0).rotation.y=Math.PI/2}
function base(root){
  const g=group(root)
  box(g,charcoal,10.91,.21,3.53,0,-2.346,-.038)
  box(g,green,10.69,.18,3.33,0,-2.17,-.038)
  box(g,gold,10.74,.05,3.368,0,-2.132,-.038)
  for(const s of [-1,1]){
    for(const a of [-1,1])cyl(g,steel,.119,.11,a*5.051,-2.058,1.348*s,6,'y')
    for(const x of [center-.74,center+.74,-1.20,.14]){
      box(g,green,.382,1.55,.35,x,-1.318,z+s*.396)
      box(g,pine,.55,.176,.513,x,-2.008,z+s*.396)
      box(g,gold,.429,.094,.392,x,-.802,z+s*.396)
    }
  }
  box(g,green,4.998,.32,1.36,-2.014,-.732,z-.077)
  box(g,gold,4.982,.067,1.38,-2.014,-.583,z-.077)
  for(const y of [-.371,.371]){
    box(g,steel,2.56,.151,.536,-.841,y,z-.04)
    box(g,gold,2.585,.029,.562,-.841,y-.091*Math.sign(y),z-.04)
  }
  for(const x of [-1.917,.337])box(g,green,.191,.97,.188,x,-.054,z-.352)
  for(const d of [-1.173,.453]){
    box(g,pine,.65,2.05,.41,X,-1.017,d)
    box(g,green,.99,.254,.693,X,-1.961,d)
    box(g,gold,.74,.14,.515,X,-.442,d)
    cyl(g,green,.422,.494,X,0,d)
    cyl(g,steel,.31,.515,X,0,d)
  }
}

export function create(){
  const root=new T.Group()
  base(root)
  const flywheel=group(root,null,X,0,-.394)
  const cylinder=group(root,[-1.057,.49,.579],center,0,z)
  const valve=group(root,[0,1.257,.185],center,0,z)
  const piston=group(root,[0,-.22,.509],center,0,z)
  const rod=group(root,[.48*rodLength,0,.117],0,0,z)
  annulus(flywheel,red,1.585,1.94,.665)
  annulus(flywheel,alloy,1.888,2.003,.621)
  for(const s of [-1,1]){
    trim(flywheel,gold,1.831,.042,0,0,s*.323,84)
    trim(flywheel,gold,1.63,.033,0,0,s*.333,84)
  }
  circle(8,1,(x,y,a)=>{
    const spoke=group(flywheel)
    spoke.rotation.z=a
    box(spoke,red,1.467,.174,.274,.943,0,0)
    box(spoke,copper,1.237,.041,.303,.988,0,0)
    cyl(spoke,red,.158,.413,1.503,0,0,20)
    cyl(spoke,brass,.067,.691,1.746,0,0,6)
  })
  cyl(flywheel,red,.449,.763)
  cyl(flywheel,brass,.314,.931)
  cyl(flywheel,steel,.184,2.721,0,0,.132)
  const crank=group(flywheel,null,0,0,1.156)
  box(crank,gold,1.354,.341,.157,.104,0,0)
  cyl(crank,copper,.356,.185,-.354,0,0,20)
  cyl(crank,steel,.232,.194,throwRadius)
  cyl(crank,steel,.136,.444,throwRadius,0,.123)
  cyl(crank,dark,.096,.042,throwRadius,0,.352,6)

  // A half-shell leaves the colored volumes on each side of the piston open.
  const wall=new T.Shape()
  wall.absarc(0,0,.793,0,Math.PI,false)
  wall.absarc(0,0,.596,Math.PI,0,true)
  wall.closePath()
  const shell=plate(cylinder,green,wall,2.145,0,0,0,.019)
  shell.position.set(0,0,0)
  shell.geometry.translate(0,0,-1.0535).rotateX(-Math.PI/2).rotateZ(-Math.PI/2)
  for(const s of [-1,1]){
    tube(cylinder,green,.843,.198,s*1.105)
    tube(cylinder,gold,.71,.138,s*1.191)
    collar(cylinder,brass,s*1.034,.784,.046)
    tube(cylinder,pine,.296,.176,s*1.272)
    circle(10,.754,(a,b)=>cyl(cylinder,alloy,.059,.264,1.123*s,a,b,6,'x'))
  }
  const left=tube(cylinder,hot,.559,1,-.72)
  const right=tube(cylinder,cool,.559,1,.72)
  tube(piston,alloy,.604,.207,0)
  for(const s of [-1,1])tube(piston,dark,.609,.035,.064*s)
  tube(piston,steel,.094,shaftLength-.1,shaftLength/2)
  box(piston,green,.366,.486,.455,shaftLength,0,0)
  for(const s of [-1,1])box(piston,gold,.475,.053,.498,shaftLength,.237*s,0)

  const arm=new T.Shape()
  arm.moveTo(0,-.129);arm.lineTo(rodLength,-.192);arm.lineTo(rodLength,.192);arm.lineTo(0,.129);arm.closePath()
  plate(rod,alloy,arm,.168,0,0,.068,.022)
  box(rod,dark,rodLength-.79,.109,.032,rodLength*.5,0,.159)
  for(const x of [0,rodLength]){
    cyl(rod,steel,.244,.215,x,0,.048)
    cyl(rod,gold,.194,.252,x,0,.048)
    cyl(rod,charcoal,.126,.271,x,0,.048,6)
    cyl(rod,alloy,.076,.291,x,0,.048,6)
  }

  // Three ports. A reciprocating hollow slide covers the middle exhaust
  // and one cylinder port, while the other port is open to the steam chest.
  box(valve,pine,1.939,.203,.551,0,.877,0)
  box(valve,green,1.908,.531,.099,0,1.254,-.235)
  box(valve,gold,2.04,.114,.632,0,1.565,0)
  for(const s of [-1,1]){
    box(valve,green,.086,.566,.523,.933*s,1.247,0)
    cyl(valve,brass,.076,.087,.863*s,1.657,0,6,'y')
  }
  const inletL=box(valve,hot,.165,.375,.127,-.431,.824,.277)
  const inletR=box(valve,cool,.165,.375,.127,.431,.824,.277)
  box(valve,cool,.172,.294,.195,0,.884,.242)
  for(const s of [-1,1]){
    bar(valve,gold,.089,[s*.432,.765,-.126],[s*.91,.53,-.126])
  }
  const slide=group(valve,null,0,.985)
  for(const s of [-1,1])box(slide,gold,.133,.265,.449,.414*s,.127,0)
  box(slide,brass,.959,.105,.447,0,.283,0)
  tube(slide,steel,.052,1.395,1.069,.181,18)
  cyl(valve,green,.192,.429,0,1.802,0,28,'y')
  mesh(valve,copper,new T.TorusGeometry(.271,.157,12,24,Math.PI/2),-.271,2.014,0)
  tube(valve,copper,.159,.982,-.761,2.283)
  tube(valve,gold,.259,.145,-1.181,2.283)
  tube(valve,ink,.129,.15,-1.198,2.283)
  cyl(valve,brass,.241,.119,0,1.796,0,32,'y')

  function update(t=0){
    const theta=1.302-t*1.767,s=Math.sin(theta)
    const x=X+throwRadius*Math.cos(theta),y=throwRadius*s
    const dx=Math.sqrt(rodLength**2-y**2)
    const joint=x-dx
    flywheel.rotation.z=theta
    flywheel.userData.anchor=[1.76*Math.cos(.942-theta),1.76*Math.sin(.942-theta),.343]
    rod.position.x=joint
    rod.rotation.z=Math.atan2(y,dx)
    piston.position.x=joint-shaftLength
    const offset=piston.position.x-center
    left.scale.x=.90+offset
    right.scale.x=.90-offset
    left.position.x=-1.004+left.scale.x*.5
    right.position.x=1.004-right.scale.x*.5
    slide.position.x=.241*s
    left.material=inletL.material=s>=0?hot:cool
    right.material=inletR.material=s>=0?cool:hot
  }
  function view(id,aspect=1){
    if(id==='piston')return {center:[piston.position.x+.32,0,z],span:2.31,yaw:.22,pitch:.09}
    if(id==='valve')return {center:[center,1.352,z],span:2.74,yaw:.07,pitch:.18}
    if(id==='rod')return {center:[rod.position.x+1.84,.22,z],span:4.97,yaw:-.07,pitch:.18}
    if(id==='cylinder')return {center:[center,.16,z],span:3.322,yaw:-.286,pitch:.242}
    if(id==='flywheel')return {center:[X,0,-.39],span:4.92,yaw:.482,pitch:.324}
    return {center:[-.022,0,0],span:Math.max(7.433,12.533/Math.max(1,aspect)),yaw:-.411,pitch:.265}
  }
  update()
  return {root,targets:{cylinder,piston,rod,flywheel,valve},update,view}
}
const ink=paint(0x10273a)
