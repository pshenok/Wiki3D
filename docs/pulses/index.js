import {exhibit} from '../lib/exhibit.js'
import {bar,box,bead} from '../lib/forms.js'
import {brass,steel,dark} from '../gears/parts.js'
import {blue,cyan} from '../lib/kinetics.js'
const {exp,floor}=Math
// Two independent Gaussian pulses and their sum, on a common vertical scale.
export function pulse(x,t){
  const dx=1.56*(t%6-3)
  return [exp(-2.35*(x-dx)**2),(floor(t/6)%2?-1:1)*exp(-2.35*(x+dx)**2)]
}
export function create(){
  const w=exhibit([0,.31,0,9.64,7.92,.34,.31])
  const a=w.detail('right',[-2,2.48,-1],[0,2.68,-1,9.41,3.55,.22,.19])
  const b=w.detail('left',[1,0,0],[0,0,0,9.41,3.62,.2,.22])
  const sum=w.detail('sum',[0,-2.23,1],[0,-1.93,1,9.42,3.92,.21,.18])
  for(const [k,g] of [a,b,sum].entries()){
    const y=2.34*(1-k),z=k-1
    bar(g,steel,.023,[-4.35,y,z],[4.35,y,z])
    for(const s of [-1,1])box(g,dark,.17,.55,.39,4.41*s,y,z)
    const row=Array.from({length:81},(_,i)=>bead(g,[cyan,blue,brass][k],.093,i*.106-4.24,y,z,10))
    w.motion.push(t=>{
      row.forEach(p=>{
        const [a,b]=pulse(p.position.x,t)
        p.position.y=y+.803*[a,b,a+b][k]
      })
      g.userData.anchor=row[[23,57,40][k]].position.toArray()
    })
  }
  return w
}
