import {bar,box,group,bead,cyl,casework,brass,nickel,circuit,lead} from '../lib/digital.js'
import {red,blue,white,teal,scale,pointer,resistor,sign} from '../lib/electrical.js'
const {PI,floor}=Math
// Center voltages relative to the common low terminal.
export function balance(r){return .5-r/(1+r)}
export function create(){
  const w=circuit(7.41,6.72,1.84,.29,.29)
  const ref=w.detail('reference',[-2.03,.96,.39],[-1.87,0,0,3.63,5.64,.43,.38])
  const test=w.detail('variable',[2.03,-1.31,.41],[2,0,0,3.64,5.68,-.42,.29])
  const meter=w.detail('null',[0,.61,.63],[0,0,.37,4.35,3.78,.26,.29])
  const face=group(meter,null,0,-.552,.482)
  box(face,casework,2.41,2.08,.328,0,.46,-.23)
  scale(face,1.308,.94,12)
  const hand=pointer(face,1.21)
  for(const s of [-1,1]){
    const g=s<0?ref:test,x=2.09*s
    for(const k of [-1,1]){
      if(s===1&&k===-1){
        cyl(g,nickel,.044,2.1,x,-1.28,.18,12,'y')
        box(g,teal,.41,1.51,.43,x,-1.28,.18)
        box(g,casework,.22,1.32,.05,x,-1.28,.401)
      }else resistor(g,x,k*1.28,PI/2)
      lead(g,[[x,2.33*k],[x,2.78*k],[0,2.78*k]],brass,.052,.18)
      lead(g,[[x,.23*k],[x,0],[1.02*s,0]],brass,.047,.18)
    }
    cyl(g,nickel,.147,.36,x,0,.19)
    cyl(meter,s>0?red:blue,.237,.35,0,2.78*s,.14)
    sign(meter,0,2.78*s,.351,s>0)
  }
  const tap=group(test,null,2.8,-1.28,.52)
  bar(tap,white,.055,[0,0,0],[-.71,0,0])
  bead(tap,teal,.12)
  w.motion.push(t=>{
    const i=floor(t/w.interval)%3
    hand.rotation.z=balance([.5,1,2][i])*4.68
    tap.position.y=-1.28+(i-1)*.54
  })
  return w
}
