import {exhibit} from '../lib/exhibit.js'
import {metal,ink,bar,bead,box,path,tau,aqua,coral,gold} from '../lib/forms.js'
const {sin,cos}=Math
export function create(){
  const full=[-.35,-.33,0,7.48,6.08,.12,.23]
  const w=exhibit(full)
  const horizontal=w.detail('horizontal',[0,-2.55,0],full)
  const vertical=w.detail('vertical',[-3.43,0,0],full)
  const pattern=w.detail('trace',[0,0,0],[0,0,0,6.19,4.81,.04,.05])
  const bg=metal(0x132d48),faint=ink(0x315e86)
  const x=2.55,y=1.84,h=-2.55,v=-3.43
  box(w.root,bg,5.91,4.24,.15,0,0,-.34)
  for(let j=-4;j<=4;j++){
    box(w.root,faint,5.68,.012,.013,0,j*y/4,-.247)
    box(w.root,faint,.012,4,.013,j*x/4,0,-.247)
  }
  const f=t=>[x*cos(3*t),y*sin(2*t),.09]
  path(pattern,ink(gold),u=>f(tau*u),.038,256,true)
  const beadX=bead(horizontal,metal(aqua),.151,0,h,0,22)
  const beadY=bead(vertical,metal(coral),.151,v,0,0,22)
  const beadXY=bead(pattern,ink(0xfffaeb),.108,0,0,0,22)
  for(let i=-8;i<=8;i++){
    const d=i%4?.119:.234
    box(horizontal,ink(aqua),.018,d,.024,x*i/8,h,-.04)
    box(vertical,ink(coral),d,.018,.024,v,i*y/8,-.04)
  }
  bar(horizontal,ink(aqua),.026,[-x,h,0],[x,h,0])
  bar(vertical,ink(coral),.026,[v,-y,0],[v,y,0])
  const rise=box(horizontal,ink(aqua),.019,1,.019)
  const run=box(vertical,ink(coral),1,.019,.019)
  w.motion.push(t=>{
    const [a,b,z]=f(t*.53)
    beadXY.position.set(a,b,z)
    beadX.position.x=a;beadY.position.y=b
    rise.position.set(a,(b+h)/2,0);rise.scale.y=b-h
    run.position.set((a+v)/2,b,0);run.scale.x=a-v
    pattern.userData.anchor=[a,b,z]
  })
  w.update()
  return w
}
