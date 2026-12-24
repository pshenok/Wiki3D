import {exhibit} from '../lib/exhibit.js'
import {box,group,metal,path,bead,tau,brass,nickel,dim} from '../lib/digital.js'
import {copper} from '../gears/parts.js'
import {teal,amber,wire,winding} from '../lib/electrical.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,8.64,6.31,.47,.35])
  const input=w.detail('primary',[-2,0,.91],[-2,0,0,4.34,4.91,.69,.31])
  const frame=w.detail('core',[0,2.02,0],[0,0,0,6.67,5.67,.56,.52])
  const output=w.detail('secondary',[2,0,.91],[2,0,0,4.34,4.91,-.52,.32])
  for(let j=-4;j<=4;j++)for(const s of [-1,1]){
    box(frame,j%2?dim:nickel,.93,3.24,.109,2*s,0,j*.113)
    box(frame,j%2?dim:nickel,4.93,.91,.109,0,s*2.075,j*.113)
  }
  for(const s of [-1,1]){
    const g=group(s<0?input:output,null,2*s,0,0)
    if(s<0)g.rotation.y=PI
    const ends=winding(g,.844,2.52,s<0?12:6,s<0?copper:teal,s<0?.088:.134)
    ends.forEach(([x,y,z])=>{
      wire(g,[[x,y,z],[x,y,s*1.11],[1.85,y,s*1.11]],brass,.06)
      bead(g,nickel,.155,1.85,y,s*1.11)
    })
  }
  const at=u=>{const a=u*tau;return [1.49*Math.tanh(2.56*cos(a)),1.55*Math.tanh(2.56*sin(a)),.977]}
  path(frame,metal(0x128bad),at,.025,120,true)
  for(let i=0;i<14;i++){
    const dot=bead(frame,amber,.082)
    w.motion.push(t=>dot.position.set(...at(i/14+.076*sin(t*2.8))))
  }
  return w
}
