import {bar,bead,tau,path,ink} from '../lib/forms.js'
import {copper} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,8.79,5.93,.36,.39])
  const coil=w.detail('turns',[-1.86,1,0],[-1.22,0,0,4.36,3.73,.67,.34])
  const inside=w.detail('bore',[1.17,0,0],[.06,0,0,5.78,4.47,1.19,.24])
  const outside=w.detail('loops',[0,2.27,0],[0,0,0,8.8,5.56,.06,.12])
  const helix=u=>[5.03*u-2.515,1.051*cos(u*tau*11),1.051*sin(u*tau*11)]
  path(coil,copper,helix,.078,264)
  for(let i=0;i<2;i++)bar(coil,copper,.078,helix(i),[i?3.12:-3.12,1.53,0])
  const charge=bead(coil,ink(0xffe1a4),.123,0,0,0)
  w.motion.push(t=>charge.position.set(...helix((t*.115)%1)))
  for(let j=0;j<8;j++){
    const a=tau*j/8
    const pt=(x,r)=>[x,r*cos(a),r*sin(a)]
    bar(inside,ink(0x4ceeff),.016,pt(-2.5,.528),pt(2.5,.528))
    const loop=u=>pt(2.5*cos(PI*u)+1.25*sin(2*PI*u),.528+1.971*sin(PI*u)**2)
    path(outside,ink(0x66c5ef,.74),loop,.017,58)
    const b=bead(inside,ink(0xd1fbff),.063,0,0,0,8)
    const d=bead(outside,ink(0x85ecff),.074,0,0,0,9)
    w.motion.push(t=>{
      b.position.set(...pt(-2.5+5*(t*.49%1),.528))
      d.position.set(...loop((t*.265)%1))
    })
  }
  return w
}
