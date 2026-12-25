import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,plate,light,dark,paint,steel,brass} from '../gears/parts.js'
const {PI,sin,sqrt}=Math
const blue=metal(0x1475ba),rock=paint(0x92604b,.02,.91),sand=paint(0xb58464,.02,.89)

export function create(){
  const w=exhibit([0,0.236,0,12.86,8.85,0.395,0.66])
  const a=w.detail('wall',[0,0.381,-0.711],[0,0.381,-0.711,6.18,5.1294,0.74,0.789])
  const b=w.detail('rock',[3.294,0.267,0.663],[3.294,0.267,0.663,5.498,4.56334,0.251,0.563])
  const c=w.detail('reservoir',[-.82,1.412,-2.56],[0,0,0,7.8,5.55,1.35,.24])

  // Curved plan in XZ. Both edges meet the canyon walls.
  const arch=x=>.217*x*x-1.212
  // Cut the canyon along the centerline to show both free surfaces together.
  const high=1.412,bed=-1.904,low=-1.735
  const near=[]
  for(const side of [-1,1]){
    const water=new T.Shape()
    water.moveTo(0,-3.135)
    water.lineTo(side*3.035,-3.135)
    for(let i=30;i>=0;i--){
      const x=side*i*.101
      water.lineTo(x,arch(x)+.012)
    }
    // The extrusion starts at the surface and runs downward after rotation.
    const pool=plate(c,blue,water,high-bed,0,0,0,0)
    pool.rotation.x=PI/2
    pool.position.set(0,high,0)
    pool.name='pool'
    const channel=new T.Shape()
    channel.moveTo(0,3.057)
    channel.lineTo(side*2.315,3.057)
    for(let i=23;i>=0;i--){
      const x=side*i*.1
      channel.lineTo(x,arch(x)+.4)
    }
    const river=plate(c,blue,channel,low-bed,0,0,0,0)
    river.rotation.x=PI/2
    river.position.set(0,low,0)
    river.name='river'
    if(side>0)near.push(pool,river)
  }
  for(let i=0;i<36;i++){
    const x=-3.052+(i+.5)*6.104/36
    const z=arch(x)
    const slope=.434*x
    const section=group(a,null,x,0,z)
    if(x>0)near.push(section)
    section.rotation.y=-Math.atan(slope)
    const length=.173*sqrt(1+slope*slope)
    box(section,i%4===0?steel:light,length,3.911,.438,0,.038,.218)
    box(section,dark,length+.012,.12,.536,0,2.032,.218)
    for(const side of [-1,1])box(section,brass,length+.006,.077,.055,0,2.116,.218+side*.221)
  }
  for(const side of [-1,1]){
    const bank=group(b,null,0,0,0)
    if(side>0)near.push(bank)
    for(let j=0;j<7;j++){
      const shift=.137*j
      const d=3.46+.075*sin(j*4)
      box(bank,j%2?rock:sand,1.896-shift*.481,.637,6.28,side*(d+shift*.26),-1.783+j*.641,.081)
      if(j<5)box(bank,j%2?rock:sand,1.354,.641,2.139,side*(2.178+shift*1.512),-1.783+j*.641,1.744)
    }
  }
  // A small station sits below the arch, facing the downstream reach.
  const station=group(a,null,0,0,0)
  for(const side of [-1,1]){
    const half=group(station,null,0,0,0)
    if(side>0)near.push(half)
    box(half,steel,1.59,.775,.841,side*.795,-1.5125,.341)
    box(half,dark,1.68,.082,.9,side*.84,-1.103,.341)
    for(let j=0;j<4;j++){
      const x=side*(j+.5)*.39
      box(half,dark,.258,.312,.031,x,-1.447,.772)
      box(half,brass,.26,.052,.05,x,-1.239,.774)
    }
  }
  const lines=group(c,null,0,0,0)
  lines.visible=false
  box(lines,light,.035,.036,1.92,.01,high,-2.17)
  box(lines,light,.035,.036,2.29,.01,low,1.91)
  for(let i=0;i<5;i++){
    const flow=group(c,null,0,1.438,-2.789)
    const x=(i-2)*.876
    if(x>=0)near.push(flow)
    box(flow,light,.463,.04,.054,x,0,0)
    w.motion.push(t=>flow.position.z=-2.936+((i*.715+t*.41)%1.296))
  }
  w.motion.push((t,id)=>{
    station.position.x=id==='reservoir'?.012:0
    lines.visible=id==='reservoir'
    for(const part of near)part.visible=id!=='reservoir'
  })
  return w
}
