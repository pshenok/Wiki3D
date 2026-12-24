import {box,bead,tau,cyl,graphite,brass,nickel,dim,circuit} from '../lib/digital.js'
import {red,white,teal,amber,trace} from '../lib/electrical.js'
const {sin,max}=Math
export const rectify=value=>max(0,value)
export function create(){
  const w=circuit(8.23,5.24,0,.29,.27)
  const source=w.detail('input',[-1.77,1.27,.22],[-1.62,1.18,.18,4.93,2.84,.18,.26])
  const diode=w.detail('diode',[2.3,.4,.88],[2.37,.01,.44,3.54,3.54,.56,.4])
  const load=w.detail('output',[-1.86,-1.28,.22],[-1.55,-1.33,.12,4.93,2.89,.22,.42])
  const f=u=>sin(tau*2*u)
  for(const [g,y] of [[source,1.23],[load,-1.62]]){
    box(g,graphite,4.52,2.27,.26,-1.34,y===1.23?y:-1.21,.053)
    box(g,dim,4.24,.036,.056,-1.34,y,.208)
  }
  const wave=trace(source,-3.42,1.23,4.16,.81,f,teal)
  const pulse=trace(load,-3.42,-1.62,4.16,1.087,u=>rectify(f(u)),red)
  cyl(diode,nickel,.063,3.89,2.36,0,.53,18,'y')
  cyl(diode,graphite,.49,2.09,2.36,0,.53,48,'y')
  cyl(diode,white,.499,.26,2.36,-.693,.53,48,'y')
  for(const s of [-1,1])cyl(diode,brass,.218,.68,2.36,s*1.94,.199)
  const marker=bead(diode,amber,.121)
  w.motion.push(t=>{
    const u=(t*.161)%1
    wave(u);pulse(u)
    marker.visible=f(u)>0
    marker.position.set(2.36,1.74-3.48*(u*4%1),1.04)
  })
  return w
}
