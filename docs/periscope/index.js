import {group,bar,bead,box,metal,ink,aqua} from '../lib/forms.js'
import {brass,steel,dark} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {PI}=Math
export function create(){
  const w=exhibit([0,0,0,6.58,6.72,.37,.27])
  const upper=w.detail('upper',[-.17,2.01,0],[-.5,1.85,0,4.32,3.2,.37,.34])
  const lower=w.detail('lower',[.13,-1.99,0],[.57,-1.82,0,4.21,3.21,-.42,.37])
  const tube=w.detail('shaft',[-.81,.32,0],[0,0,0,4.45,6.47,.66,.23])
  box(tube,dark,1.84,5.87,.11,0,0,-.76)
  for(const i of [-1,1]){
    box(tube,metal(aqua),.115,3.86,1.56,.883*i,.946*i,0)
    box(tube,metal(aqua),1.84,.109,1.54,0,2.91*i,0)
    const p=i===1?upper:lower
    const frame=group(p,null,0,1.945*i,0)
    frame.rotation.z=-PI/4
    box(frame,brass,2.39,.161,1.61,0,0,0)
    box(frame,metal(0xb2defc),2.31,.183,1.44,0,0,0)
    for(const s of [-1,1])box(tube,steel,.094,.101,1.47,-1.36*i,1.93*i+s*.905,0)
    for(const s of [-1,1])box(tube,dark,.93,.098,1.46,-1.32*i,1.93*i+s*.917,0)
  }
  for(let i=-1;i<=1;i++){
    const a=i*.314,c=ink([0xff8432,0xffcf54,0x3bfff6][i+1])
    const q=[[-3,1.815+a,0],[-a,1.815+a,0],[-a,-1.815+a,0],[3,-1.815+a,0]]
    q.slice(1).forEach((b,j)=>bar([upper,tube,lower][j],c,.027,q[j],b))
    const flash=bead(tube,c,.08,0,0,0,9)
    w.motion.push(t=>{
      const s=(2.83*t+2.1*(i+1))%9.63
      if(s<3-a)flash.position.set(-3+s,1.815+a,0)
      else if(s<6.63-a)flash.position.set(-a,4.815-s,0)
      else flash.position.set(s-6.63,-1.815+a,0)
    })
  }
  return w
}
