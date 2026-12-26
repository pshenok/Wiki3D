import {exhibit} from '../lib/exhibit.js'
import {bar,box,bead,ink,metal} from '../lib/forms.js'
import {waveTube} from '../lib/wave-tube.js'
import {brass,steel,dark} from '../gears/parts.js'
import {blue,cyan} from '../lib/kinetics.js'
const {exp,floor}=Math
// Let each pulse travel beyond the frame before the next pass begins.
const center=t=>2.1*(t%6-3)
const width=2.35
// Two independent Gaussian pulses and their sum, on a common vertical scale.
export function pulse(x,t){
  const dx=center(t)
  return [exp(-width*(x-dx)**2),(floor(t/6)%2?-1:1)*exp(-width*(x+dx)**2)]
}
export function create(){
  const view=[0,.25,0,9.64,7.54,0,0]
  const w=exhibit(view)
  w.interval=.375
  const muted=metal(0x526a85),white=ink(0xfff9ec)
  const steps=96,scale=.803
  const rows=['right','left','sum'].map((id,k)=>{
    const g=w.detail(id,[k===1?-4.41:4.41,k===0?.25:-.25,0],view)
    g.position.y=2.48*(1-k)
    bar(g,steel,.019,[-4.35,0,-.13],[4.35,0,-.13],8)
    for(const s of [-1,1])box(g,dark,.17,.55,.39,4.41*s,0,0)
    const color=[cyan,blue,brass][k]
    const wave=waveTube(g,color,8.68,.065,steps,2*scale)
    wave.tube.name='pulse'
    const dot=bead(g,white,.125,0,0,0,14)
    dot.name='sample'
    return {...wave,dot,id,color}
  })
  let last
  w.motion.push((time,focus)=>{
    for(const row of rows){
      const active=!focus||focus==='sum'||focus===row.id
      row.tube.material=active?row.color:muted
      row.dot.visible=active
    }
    if(time===last)return
    last=time
    // Start with both pulses in view. Steps 4 and 20 land on exact overlap.
    const t=time+1.5,dx=center(t)
    for(let i=0;i<=steps;i++){
      const a=rows[0].rings[i],b=rows[1].rings[i],sum=rows[2].rings[i]
      const [right,left]=pulse(a.x,t)
      a.y=scale*right
      b.y=scale*left
      sum.y=a.y+b.y
      a.slope=-2*width*(a.x-dx)*a.y
      b.slope=-2*width*(b.x+dx)*b.y
      sum.slope=a.slope+b.slope
    }
    for(const row of rows){
      row.bend()
      row.dot.position.y=row.rings[steps/2].y
    }
  })
  return w
}
