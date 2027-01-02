import {box,bar,bead,frosted} from '../lib/forms.js'
import {brass,steel,dark,trim,cyl} from '../gears/parts.js'
import {ivory,blue,cyan,red,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.64,center=-.462,floor=-2.055
const clamp=x=>Math.min(1,Math.max(0,x))
const mix=(x,y,a)=>x+(y-x)*a
const ease=x=>clamp(x)**2*(3-2*clamp(x))
// Each dot in the main vessel represents 1/16 of the original amount.
export function state(t){
  const q=Math.round(t/interval*1e9)/1e9%3
  const cool=ease(q),settle=ease(q-1)
  const top=2.004-.366*cool-1.108*settle
  const level=floor+.642*settle
  const sample=Array.from({length:16},(_,i)=>{
    const heavy=[3,10,12,14].includes(i)
    if(i<10)return {heavy,x:center+.754*(i%5-2),y:top-.484-.711*Math.floor(i/5)}
    const row=Number(i>=13),slot=2*((i-10)%3)+row
    const x=center+1.092*((i-10)%3-1)+.528*(row-.5)
    const y=-.403-.883*row-.22*cool
    return {heavy,x:mix(x,center+.573*(slot-2.5),settle),y:mix(y,floor+.307,settle)}
  })
  return {top,level,sample,pointer:1.532*(1-cool-settle),
    lens:ease((q-.877)/.123),heavyFraction:.75-.25*settle}
}

export function create(){
  const w=exhibit([0,0,0,7.684,5.191,.06,.153])
  w.interval=interval
  const vapor=w.detail('vapor',[-2.39,2.061,.13],[-.034,0,0,7.117,4.973,-.197,.157])
  const dew=w.detail('dew',[2.797,.765,.184],[.037,-.058,0,7.206,4.917,.013,.082])
  const liquid=w.detail('liquid',[-1.797,-2.102,.273],[0,-.389,0,7.722,4.596,.126,.136])
  const glass=frosted(0x6aa4e1,.129),pool=frosted(0x2ce4db,.236)
  box(vapor,glass,3.999,4.237,1.275,center,.047,0)
  for(const x of [center-1.995,center+1.995])box(vapor,steel,.067,4.302,.1,x,.04,0)
  const lid=box(vapor,steel,3.966,.124,1.256,center,2.004,0)
  lid.name='lid'
  box(liquid,steel,4.17,.135,1.373,center,floor-.0675,0)
  const fluid=box(liquid,pool,3.954,1,1.232,center,floor,0)
  fluid.name='pool'
  const marks=state(0).sample.map(({heavy},i)=>{
    const ball=bead(i<10?vapor:liquid,heavy?brass:cyan,.188,0,0,0,20)
    ball.name='unit'+i
    return ball
  })
  box(vapor,dark,.34,3.658,.139,-2.977,0,-.179)
  for(const [j,mat] of [red,ivory,blue].entries()){
    box(vapor,mat,.424,.06,.168,-2.977,1.532*(1-j),-.085)
  }
  for(let j=-5;j<=5;j++)if(j)box(vapor,steel,.164,.021,.103,-2.916,1.532*j/6,-.074)
  const pointer=arrow(vapor,brass,.629,.052)
  pointer.name='needle'
  pointer.rotation.z=-Math.PI/2
  pointer.position.set(-3.678,1.532,.082)
  // A separate composition inset. No inset marker belongs to the chamber total.
  const x=2.73,y=-.085
  const trace=bead(dew,ivory,.099,1.252,floor+.307,.438,14)
  trace.name='trace'
  for(const dy of [-.39,.39])bar(dew,steel,.021,[1.252,floor+.307,.438],[x-.69,y+dy,.158])
  trim(dew,steel,.87,.068,x,y,.179,48)
  cyl(dew,dark,.832,.132,x,y,.056,44)
  const lens=cyl(dew,frosted(0x2ce4db,.376),.808,.094,x,y,.176,40)
  const dots=Array.from({length:4},(_,i)=>{
    const p=bead(dew,i<3?brass:cyan,.225,x+.299*(2*(i%2)-1),y+.298*(1-2*Math.floor(i/2)),.394,18)
    p.name='lens'+i
    return p
  })
  w.motion.push(t=>{
    const s=state(t)
    lid.position.y=s.top
    trace.visible=s.lens>0&&s.level<floor+.204
    trace.scale.setScalar(s.lens)
    pointer.position.y=s.pointer
    fluid.visible=s.level>floor
    fluid.scale.y=s.level-floor
    fluid.position.y=(floor+s.level)/2
    marks.forEach((b,i)=>b.position.set(s.sample[i].x,s.sample[i].y,.018))
    lens.visible=s.lens>0
    lens.scale.setScalar(s.lens)
    dots.forEach((b,i)=>{
      b.visible=s.lens>0
      b.scale.setScalar(s.lens)
      b.material=i<Math.round(s.heavyFraction*4)?brass:cyan
    })
  })
  w.update()
  return w
}
