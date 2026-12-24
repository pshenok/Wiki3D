import {metal,ink,bar,paint,cyl,exhibit,random,field,trace} from '../lib/weather.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,1.96,0,7.23,6.25,.26,.19])
  const low=w.detail('green',[-1.47,2.4,0],[-1.05,2.72,0,4.67,3.53,.42,.16])
  const top=w.detail('red',[1.42,4.16,.08],[.86,3.98,0,5.4,3.16,.33,.19])
  const magnet=w.detail('field',[.12,3.92,-.46],[0,2.89,0,6.91,5.58,.73,.35])
  field(w.root,3.08,0xa7d7ed)
  const seed=random(24)
  for(let i=0;i<35;i++){
    const a=PI*(1.03+seed()*.96),r=2.31+seed()*.31,h=.33+seed()*.88
    const x=r*cos(a),z=r*sin(a)
    cyl(w.root,paint(0x5189b0),.61,h,x,h/2,z,6,'y',0)
    cyl(w.root,metal(0xf2fdff),.274,h*.46,x,h*.78,z,6,'y',0)
  }
  const o=ink(0x35ffd2,.73),r=ink(0xf055a5,.48),b=ink(0x7df9ac,.86)
  for(let i=0;i<100;i++){
    const u=i/99,x=5.6*u-2.8,z=sin(u*11)*.68+.41*sin(u*21),v=.21*seed()
    const y=1.42+.58*sin(7*u)+v
    const height=1.88+.47*cos(u*15)
    const a=bar(low,i%5===0?b:o,.032,[x,y,z],[x+.16,y+height,z],6)
    const m=bar(top,r,.028,[x+.16,y+height,z],[x+.23,y+height+.81+v,z],6)
    w.motion.push(t=>{a.position.z=m.position.z=z+.164*sin(2.4*t+u*11)})
  }
  for(let i=-1;i<=1;i++)trace(w,magnet,0xf7edb7,u=>[i*1.94+.74*(1-u)**2,5.08-2.89*u,sin((i*1.94+2.8)*11/5.6)*.68-.37],3,.32,.012)
  return w
}
