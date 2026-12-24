import {box,bead,graphite,brass,light,dim,circuit,lead} from '../lib/digital.js'
import {red,blue,amber,resistor,trace} from '../lib/electrical.js'
const {exp}=Math
// Time is measured in multiples of RC and the supply is one unit.
export const voltage=u=>1-exp(-u)
export function create(){
  const w=circuit(8.63,5.18,0,.28,.29)
  const r=w.detail('resistance',[-2.61,1.39,.57],[-2.42,.91,.21,3.73,3.12,.29,.51])
  const c=w.detail('storage',[-2.58,-1.17,.84],[-2.52,-1,.2,3.08,3.13,-.34,.52])
  const plot=w.detail('curve',[1.51,1,.47],[1.46,.16,.12,5.13,4.68,.18,.26])
  resistor(r,-2.63,1.37)
  lead(r,[[-3.68,1.37],[-3.68,.58]])
  lead(r,[[-3.68,-.25],[-3.68,-1],[-2.96,-1]])
  bead(r,red,.148,-3.68,.58,0)
  bead(r,blue,.148,-3.68,-.25,0)
  lead(c,[[-1.58,1.37],[-1.58,-1],[-2.29,-1]])
  for(const s of [-1,1])box(c,s<0?blue:red,.161,1.73,1.18,-2.63+.371*s,-1,.51)
  const marks=Array.from({length:9},(_,j)=>bead(c,amber,.081,-2.26,-1.72+.18*j,1.13))
  box(plot,graphite,4.941,4.12,.261,1.32,0,.087)
  for(let i=0;i<=5;i++){
    box(plot,i===1?brass:dim,.031,3.65,.063,-.83+.86*i,0,.261)
    box(plot,dim,4.55,.031,.063,1.319,-1.643+.657*i,.26)
  }
  const rise=trace(plot,-.83,-1.643,4.3,3.285,u=>voltage(u*5),light)
  const fall=trace(plot,-.83,-1.643,4.3,3.285,u=>exp(-u*5),red)
  w.motion.push(t=>{
    const u=t*.17%1
    rise(u);fall(u)
    marks.forEach((m,i)=>m.material=i<9*voltage(5*u)?amber:dim)
  })
  return w
}
