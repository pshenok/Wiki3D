import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,brass,dark,charcoal,group,mesh,trim,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {PI,sin}=Math
const wood=paint(0x973c1c,.12,.4),skin=paint(0xffe2aa,.12,.4),red=paint(0xcf3441,.12,.4),green=paint(0x197f70,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
function oval(g,m,x,y,z,a,b,c){const p=bead(g,m,1,x,y,z,32);p.scale.set(a,b,c);return p}
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0,0,0,7.4,7.68,0.3,0.17])
  const bag=w.detail('bag',[0,-0.67,0.52],[0,-0.67,0.52,4.46,4.46,0.33,0.32])
  const drones=w.detail('drones',[0.66,1.6,0],[0.66,1.6,0,4.43,4.43,0.33,0.32])
  const chanter=w.detail('chanter',[-1.81,-1.83,0],[-1.81,-1.83,0,3.59,3.59,0.33,0.32])
  const body=oval(bag,green,.34,-.58,0,1.86,.92,.88)
  const front=oval(bag,green,-1.07,-.19,0,1.15,.49,.56)
  const pipe=group(bag,null,-1.06,.03,0)
  pipe.rotation.z=.64
  cyl(pipe,wood,.107,1.65,0,.81,0,24,'y')
  loop(pipe,skin,.11,1.53)
  for(let i=0;i<3;i++){
    const p=group(drones,null,-.46+.69*i,.038,0)
    p.rotation.z=-.24
    const h=2.54+(i===2?.86:0)
    cyl(p,charcoal,.133,h,0,h/2,0,28,'y')
    for(const y of [.26,1.3,h-.36,h-.09]){
      cyl(p,wood,.181,.252,0,y,0,24,'y')
      for(const s of [-1,1])loop(p,skin,.181,y+s*.103,0,0,.035)
    }
    cyl(p,brass,.195,.105,0,h+.05,0,32,'y')
    cyl(p,dark,.117,.112,0,h+.055,0,32,'y')
  }
  bend(drones,red,.046,[[.06,2.14,0],[.53,1.78,0],[.76,2.23,0],[1.21,2.11,0],[1.95,2.71,0],[2.44,2.44,0],[2.49,1.32,0]])
  const c=group(chanter,null,-1.81,-.28,0)
  c.rotation.z=-.24
  cyl(c,charcoal,.206,2.67,0,-1.31,0,32,'y',.117)
  for(let i=0;i<7;i++)cyl(c,wood,.065,.085,0,-.68-i*.23,.125+i*.009)
  for(const y of [-.33,-2.54])loop(c,skin,.207,y)
  w.motion.push(t=>{
    body.scale.z=.86+.051*sin(t*1.8)
    front.scale.z=.56+.025*sin(t*1.8)
  })
  return w
}
