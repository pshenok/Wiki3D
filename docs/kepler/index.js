import {T,bar,bead,tau,path,metal,ink,surface,V} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt,PI}=Math
export function create(){
  const w=exhibit([0,0,0,8.8,6.72,.21,.99])
  // Mean anomaly advances uniformly even when the planet changes speed.
  const rate=.54,steps=36,increment=tau/steps
  w.interval=increment/rate
  const a=4,e=.58,b=a*sqrt(1-e*e)
  const orbit=w.detail('ellipse',[0,0,b],[0,0,0,8.7,6.9,.08,1.41])
  const star=w.detail('focus',[e*a,0,0],[e*a,0,0,4.7,3.8,.41,.56])
  const swept=w.detail('areas',[-.94,0,.47],[0,0,0,8.76,6.91,0,1.5])
  const point=E=>[a*cos(E),0,-b*sin(E)]
  function position(M){
    let E=M
    for(let i=0;i<8;i++)E-=(E-e*sin(E)-M)/(1-e*cos(E))
    return point(E)
  }
  const sun=[e*a,0,0]
  bead(star,ink(0xffac32),.4,...sun,36)
  for(let i=1;i<=3;i++)bead(star,ink(0xff993c,.13),.4+i*.061,...sun,32)
  bar(orbit,ink(0x718caf),.014,[-a,0,0],[a,0,0])
  bead(orbit,ink(0xdff5ff),.073,0,0,0)
  path(orbit,ink(0xa9c6f7),u=>point(tau*u),.023,120,true)
  for(let i=0;i<steps;i++)bead(orbit,ink(0xd5f7ff),.061,...position(i*increment),10).name='timeMark'
  for(const start of [0,PI]){
    const near=start===0
    const f=u=>position(start+(u-.5)*4*increment)
    surface(swept,ink(near?0x1ddcca:0x7a91ff,.57),(u,v)=>f(u).map((x,k)=>sun[k]+(x-sun[k])*v),48,2)
    // The major axis already divides each fan in half.
    for(const u of [.25,.75])bar(swept,ink(0xd5f7ff,.6),.011,sun,f(u))
    for(const u of [0,1])bar(swept,ink(0xeff8ff),.012,sun,f(u))
  }
  const planet=bead(orbit,metal(0x32cfe9),.21,0,0,0,24)
  const arm=bar(swept,ink(0xffdc92),.018,[0,0,0],[0,1,0])
  w.motion.push(t=>{
    const p=position(rate*t)
    planet.position.set(...p)
    const d=V(p).sub(V(sun))
    arm.position.copy(V(p).lerp(V(sun),.5))
    arm.scale.y=d.length()
    arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
  })
  return w
}
