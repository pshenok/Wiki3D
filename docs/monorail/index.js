import {T,model,group,box,bar,bead,ink,metal,tau} from '../lib/forms.js'
import {cyl,plate} from '../gears/parts.js'
const {sin,cos,PI,min,max}=Math

export function create(){
  const {root,part,targets}=model()
  const train=group(root)
  const beam=part('guideway',[.041,-.653,.451])
  const car=part('car',[-.006,1.221,1.019],train),load=part('running',[-1.519,.057,.392],train)
  const guides=part('guide',[1.953,-.554,.752],train)
  const dark=metal(0x152339),silver=metal(0xbed0dd),glass=metal(0x145179),teal=metal(0x14bbb9)
  const porcelain=metal(0xeef6ee),yellow=metal(0xffaf37),blue=metal(0x254e9a)
  box(beam,silver,9.2,.919,.882,0,-.686,0)
  box(beam,dark,9.22,.076,.624,0,-.21,0)
  const tires=[],sideWheels=[]
  for(const s of [-1,1]){
    box(beam,metal(0x8a9fb9),9.211,.322,.016,0,-.705,s*.445)
    box(beam,silver,.682,1.089,.718,s*2.67,-1.648,0)
    box(beam,silver,1.583,.243,.717,s*2.67,-1.216,0)
    for(const side of [-1,1])bar(beam,silver,.148,[s*2.67,-1.849,0],[s*2.67+side*.543,-1.244,0])
    // Exposed wheelsets leave the contact geometry visible in overview.
    const x=s*1.771
    for(const dx of [-.325,.325]){
      const hub=group(load,null,x+dx,.127,0)
      tires.push(hub)
      cyl(load,silver,.064,1.368,x+dx,.127,0,16)
      cyl(hub,dark,.299,.575,0,0,0,31)
      cyl(hub,silver,.194,.605,0,0,0,22)
      cyl(hub,blue,.111,.655,0,0,0,18)
      for(const side of [-1,1]){
        for(let j=0;j<5;j++)bead(hub,dark,.024,.138*cos(j*tau/5),.138*sin(j*tau/5),side*.307,7)
      }
    }
    for(const side of [-1,1]){
      const z=side*.649
      box(guides,blue,1.164,.107,.183,x,-.379,z)
      box(guides,blue,.183,.86,.165,x,.015,z)
      box(guides,blue,.911,.103,.117,x,.127,z)
      for(const dx of [-.325,.325])cyl(guides,yellow,.079,.087,x+dx,.127,side*.713,10)
      for(const dx of [-.406,.406]){
        const hub=group(guides,null,x+dx,-.665,z)
        sideWheels.push({hub,side})
        cyl(hub,dark,.197,.261,0,0,0,28,'y')
        cyl(hub,silver,.117,.292,0,0,0,20,'y')
        cyl(hub,yellow,.067,.354,0,.084,0,19,'y')
        for(let j=0;j<4;j++)box(hub,yellow,.032,.13,.025,.195*cos(j*PI/2),0,.195*sin(j*PI/2)).rotation.y=-j*PI/2
      }
    }
  }
  // Distinct sloping end windows and recessed pairs of sliding doors.
  const outline=new T.Shape()
  outline.moveTo(-2.897,.394)
  outline.lineTo(2.897,.394)
  outline.quadraticCurveTo(3.348,.51,3.307,.859)
  outline.lineTo(2.869,1.789)
  outline.quadraticCurveTo(2.794,1.964,2.631,1.964)
  outline.lineTo(-2.631,1.964)
  outline.quadraticCurveTo(-2.794,1.964,-2.869,1.789)
  outline.lineTo(-3.307,.859)
  outline.quadraticCurveTo(-3.348,.51,-2.897,.394)
  plate(car,porcelain,outline,1.906,0,0,0,.068)
  box(car,teal,5.645,.086,1.739,0,1.99,0)
  box(car,dark,5.661,.146,1.691,0,.389,0)
  for(const s of [-1,1]){
    box(car,dark,.088,.924,1.737,s*3.089,1.357,0).rotation.z=s*.442
    box(car,glass,.094,.789,1.588,s*3.103,1.372,0).rotation.z=s*.442
    box(car,teal,6.452,.236,.031,0,.748,s*.961)
    box(car,blue,6.132,.073,.037,0,.568,s*.962)
    box(car,blue,5.619,.077,.035,0,1.836,s*.963)
    for(const x of [-2.361,-1.582,0,1.582,2.361]){
      const w=x===0?.879:.688
      box(car,dark,w,.643,.044,x,1.34,s*.962)
      box(car,glass,w-.081,.546,.049,x,1.346,s*.967)
      box(car,ink(0x5a9dbd),w-.126,.022,.032,x,1.561,s*.983)
    }
    for(const x of [-.863,.863]){
      box(car,teal,.743,1.207,.089,x,1.125,s*.974)
      for(const side of [-1,1])box(car,glass,.284,.552,.034,x+side*.171,1.355,s*1.019)
      box(car,dark,.029,1.179,.022,x,1.137,s*1.028)
      box(car,silver,.693,.082,.121,x,.523,s*.987)
    }
    for(const z of [-.647,.647]){
      box(car,dark,.086,.212,.346,s*3.313,.749,z)
      box(car,ink(s===-1?0xffffe2:0xff612b),.092,.087,.259,s*3.337,.749,z)
    }
    box(car,silver,1.35,.135,.954,s*1.461,2.067,0)
    for(let j=-4;j<=4;j++)box(car,dark,.059,.018,.748,s*1.461+j*.137,2.139,0)
  }
  function update(t=0,id=''){
    const x=.795*sin(.655*t)
    train.position.x=x
    tires.forEach(o=>o.rotation.z=-x/.299)
    sideWheels.forEach(({hub,side})=>hub.rotation.y=side*x/.197)
    car.visible=id!=='running'&&id!=='guide'
  }
  function view(id,aspect=1){
    const detail=id==='running'||id==='guide'
    return {center:[id==='running'?-1.77:id==='guide'?1.77:0,detail?-.195:0,0],span:(detail?4.707:10.22)/min(1.63,max(1,aspect)),pitch:detail?.494:.195,yaw:id==='guide'?.734:-.51}
  }
  update()
  return {root,targets,update,view}
}
