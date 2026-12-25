import {T,bar,bead,box,group,tau,path,metal,ink,surface,V} from '../lib/forms.js'
import {trim,cyl} from '../gears/parts.js'
import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt,PI}=Math
export function create(){
  const w=exhibit([0,0,0,8.8,6.72,.21,.99])
  // Mean anomaly advances uniformly even when the planet changes speed.
  const rate=.54,steps=36,increment=tau/steps
  w.interval=increment/rate
  const a=4,e=.58,b=a*sqrt(1-e*e)
  const orbit=w.detail('ellipse',[0,0,b],[0,0,0,8.7,6.9,0,1.54])
  const star=w.detail('focus',[e*a,0,0],[0,0,.28,8.7,7.82,0,1.54])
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
  const center=bead(orbit,ink(0xdff5ff),.073,0,0,0)
  path(orbit,ink(0xa9c6f7),u=>point(tau*u),.023,120,true)
  // Keep the five boundaries of each four-step fan visible on their own.
  const {batch}=scene()
  const fanMarks=group(orbit),otherMarks=group(orbit),dot=ink(0xd5f7ff)
  fanMarks.name='fanMarks'
  otherMarks.name='otherMarks'
  for(let i=0;i<steps;i++){
    const offset=i%(steps/2)
    const inFan=Math.min(offset,steps/2-offset)<=2
    bead(inFan?fanMarks:otherMarks,dot,.061,...position(i*increment),10)
  }
  batch(fanMarks)
  batch(otherMarks)
  const fans=group(swept)
  for(const start of [0,PI]){
    const near=start===0
    const f=u=>position(start+(u-.5)*4*increment)
    surface(fans,ink(near?0x1ddcca:0x7a91ff,.57),(u,v)=>f(u).map((x,k)=>sun[k]+(x-sun[k])*v),48,2)
    // The major axis already divides each fan in half.
    for(const u of [.25,.75])bar(fans,ink(0xd5f7ff,.6),.011,sun,f(u))
    for(const u of [0,1])bar(fans,ink(0xeff8ff),.012,sun,f(u))
  }
  // The moving slice always covers one step of orbital time. Sample the
  // curved rim in mean anomaly so it follows the orbit at both extremes.
  const samples=32
  const slice=surface(swept,ink(0xffbd48,.67),(u,v)=>v?position((u-1)*increment):sun,samples,1)
  slice.name='lastArea'
  slice.geometry.boundingSphere=new T.Sphere(new T.Vector3(),a)
  slice.renderOrder=1
  slice.visible=false
  const rim=slice.geometry.attributes.position
  const trailing=bar(swept,ink(0xffb64d),.012,[0,0,0],[0,1,0])
  trailing.visible=false
  // Trace one time interval, including the part before the first dot.
  const trail=group(orbit),highlight=ink(0xff8650)
  const previous=trim(trail,highlight,.11,.035,0,0,0)
  previous.name='previousPosition'
  previous.rotation.x=PI/2
  const segments=Array.from({length:8},()=>cyl(trail,highlight,.055,1,0,0,0,8,'y'))
  const planet=bead(orbit,metal(0x32cfe9),.21,0,0,0,24)
  planet.name='planet'
  const gold=ink(0xffdc92),violet=ink(0xc3a1ff)
  const measure=group(star)
  const other=[-e*a,0,0]
  trim(measure,violet,.158,.042,...other).rotation.x=PI/2
  const arm=bar(swept,gold,.022,[0,0,0],[0,1,0])
  // Dashes keep the gold line visible when both distances overlap at an end.
  const second=group(measure)
  for(let i=0;i<14;i++)cyl(second,violet,.036,.62/14,0,(i+.5)/14-.5,0,10,'y')
  batch(second)
  const rulerZ=b+.62
  const left=box(measure,gold,1,.08,.15,0,0,rulerZ)
  const right=box(measure,violet,1,.08,.15,0,0,rulerZ)
  left.name='sunDistance'
  right.name='otherDistance'
  for(const x of [-a,a])box(measure,ink(0xe8f5ff),.045,.1,.34,x,0,rulerZ)
  const up=new T.Vector3(0,1,0),d=new T.Vector3()
  const start=new T.Vector3(),end=new T.Vector3()
  const primary=V(sun),secondary=V(other)
  function connect(line,from,to){
    d.subVectors(to,from)
    line.position.copy(from).lerp(to,.5)
    line.scale.y=d.length()
    line.quaternion.setFromUnitVectors(up,d.normalize())
  }
  w.motion.push((t,id)=>{
    planet.position.set(...position(rate*t))
    slice.visible=trailing.visible=id==='areas'
    if(slice.visible){
      for(let i=0;i<=samples;i++){
        const p=position(rate*t+(i/samples-1)*increment)
        rim.setXYZ(samples+1+i,...p)
        if(i===0)connect(trailing,primary,start.set(...p))
      }
      rim.needsUpdate=true
      slice.geometry.boundingBox=null
    }
    measure.visible=id==='focus'
    trail.visible=id==='ellipse'
    center.visible=!id||measure.visible
    fanMarks.visible=!measure.visible
    otherMarks.visible=!id||trail.visible
    fans.visible=!measure.visible&&!trail.visible
    arm.visible=!trail.visible
    // Leave room for the ring even at the two closest time marks.
    planet.scale.setScalar(trail.visible?.8:1)
    if(trail.visible){
      previous.position.set(...position(rate*t-increment))
      start.copy(previous.position)
      for(const [i,segment] of segments.entries()){
        end.set(...position(rate*t-increment+(i+1)*increment/segments.length))
        connect(segment,start,end)
        start.copy(end)
      }
      return
    }
    connect(arm,primary,planet.position)
    if(!measure.visible)return
    // Lay both measured lengths end to end, starting at the left tick.
    left.scale.x=arm.scale.y
    connect(second,secondary,planet.position)
    right.scale.x=second.scale.y
    left.position.x=-a+left.scale.x/2
    right.position.x=-a+left.scale.x+right.scale.x/2
  })
  return w
}
