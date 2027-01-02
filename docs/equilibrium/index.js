import {group,box,bead,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark,trim} from '../gears/parts.js'
import {cyan,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// A countable sample of A ⇌ B. Each column holds four tracked identities.
// The events are synchronized to illustrate steady ensemble averages.
const step=2
export function state(t){
  const n=Math.floor(t/step),phase=t/step-n,col=n%5
  const row=i=>(i+Math.floor((n+4-i)/5))%4
  const gold=Array.from({length:20},(_,j)=>Math.floor(j/5)===row(j%5))
  const forward=5*row(col)+col,reverse=5*((row(col)+1)%4)+col
  return {gold,forward,reverse,phase,kf:1/(5*step),kr:1/(15*step)}
}

export function create(){
  const w=exhibit([0,.213,0,6.856,5.868,.083,.149])
  w.interval=step
  const left=w.detail('forward',[-1.606,2.471,0],[-.826,.534,0,5.422,5.624,.046,.149])
  const right=w.detail('reverse',[1.606,2.471,0],[.643,.523,0,5.898,5.642,.074,.148])
  const frame=w.detail('mixture',[-1.79,-2.551,.263],[0,-.554,0,6.108,4.516,.101,.157])
  const dots=[left,right].map((p,k)=>{
    const d=k?-1:1
    const g=group(p,null,-d*1.706,2.502,0)
    box(g,dark,3.197,.86,.176,0,0,-.317)
    bead(g,brass,.273,-1.183,0,0)
    bead(g,cyan,.273,1.183,0,0)
    const a=arrow(g,steel,1.594,.048)
    a.position.x=-d*.797
    a.rotation.z=-d*Math.PI/2
    const m=bead(g,ivory,.128,0,0,.129)
    m.name=k?'back':'out'
    return m
  })
  box(frame,frosted(sky,.11),5.83,4.147,1.02,0,-.46,0)
  for(const x of [-2.924,2.924])box(frame,steel,.079,4.234,1.075,x,-.46,0)
  for(const y of [1.638,-2.558])box(frame,dark,5.982,.161,1.101,0,y,0)
  const rings=[]
  const beads=Array.from({length:20},(_,i)=>{
    const x=(i%5-2)*1.144,y=1.044-Math.floor(i/5)*.981
    const m=bead(frame,cyan,.31,x,y,0,20)
    m.name='site'+i
    rings.push(trim(frame,ivory,.398,.036,x,y,.009,32))
    if(i===0)bead(frame,ivory,.073,x-.438,y-.354,.233,12)
    return m
  })
  w.motion.push(t=>{
    const s=state(t)
    beads.forEach((m,i)=>{
      m.material=s.gold[i]?brass:cyan
      m.position.z=.141*Math.sin(i*5.31+t*Math.PI)
      const ring=rings[i]
      ring.visible=i===s.forward||i===s.reverse
      ring.position.z=m.position.z
      ring.scale.setScalar(.978+.043*Math.sin(Math.PI*s.phase))
    })
    dots[0].position.x=1.468*(s.phase-.5)
    dots[1].position.x=-dots[0].position.x
  })
  w.update()
  return w
}
