import {group,bar,bead,tau,path,metal,ink,gold,aqua,V} from '../lib/forms.js'
import {cyl,trim,brass,steel,dark} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,-.39,0,6.92,5.24,-.49,.34])
  const support=w.detail('pivot',[0,-1.23,0],[0,-1.02,0,4.21,3.82,-.58,.34])
  const wheel=w.detail('spin',[0,0,0],[0,0,0,4.48,3.79,-.67,.28])
  const orbit=w.detail('precession',[-2.42,-1.83,0],[0,-.28,0,6.84,6.48,.23,1.22])
  cyl(support,dark,1.34,.24,0,-2.04,0,56,'y')
  cyl(support,brass,1.18,.079,0,-1.88,0,56,'y')
  cyl(support,steel,.28,1.69,0,-.99,0,32,'y',.115)
  bead(support,brass,.232,0,0,0,25)
  const drum=group(wheel)
  bar(wheel,steel,.078,[-.46,0,0],[2.73,0,0])
  drum.position.x=1.96
  cyl(drum,brass,.348,.76,0,0,0,32,'x')
  for(let j=0;j<8;j++){
    const a=tau*j/8
    bar(drum,steel,.067,[0,0,0],[0,1.34*sin(a),1.34*cos(a)])
    bead(drum,j===0?ink(0xff5f31):metal(aqua),.115,.185,1.199*sin(a),1.199*cos(a))
  }
  for(let j=-1;j<=1;j++)trim(drum,j?brass:dark,1.31,j?.128:.145,j*.141,0,0,62).rotation.y=PI/2
  const at=a=>[2.73*cos(a),-1.83,-2.73*sin(a)]
  path(orbit,ink(0x4c95ab),u=>at(tau*u),.017,70,true)
  const dot=bead(orbit,ink(gold),.091,0,0,0)
  const guide=bar(orbit,ink(gold,.43),.012,[2.73,0,0],[2.73,-1.83,0])
  w.motion.push(t=>{
    const a=t*.462
    wheel.rotation.y=a
    wheel.userData.anchor=[1.96,0,0]
    drum.rotation.x=4*t
    dot.position.set(...at(a))
    guide.position.copy(dot.position);guide.position.y=-.915
  })
  const base=w.view
  w.view=(id,aspect)=>{
    const pose=base(id,aspect)
    if(id==='spin'){
      pose.center=V([1.96,0,0]).applyQuaternion(wheel.quaternion).toArray()
      pose.yaw=wheel.rotation.y+1.12
    }
    return pose
  }
  return w
}
