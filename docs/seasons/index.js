import {group,bar,bead,paint,tau,path,metal,ink} from '../lib/forms.js'
import {brass} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,9.27,7.08,.44,.67])
  const north=w.detail('june',[-3.52,.77,0],[-3.52,0,0,4.04,3.4,.51,.28])
  const south=w.detail('december',[3.52,-.53,0],[3.52,0,0,4.04,3.4,-.58,.24])
  const equinox=w.detail('equinox',[0,.1,3.52],[0,0,3.52,4.13,3.56,.49,.28])
  bead(w.root,ink(0xffb639),.715,0,0,0,40)
  for(let j=1;j<=4;j++)bead(w.root,ink(0xff9621,.12),.715+j*.055,0,0,0,28)
  path(w.root,ink(0x4d8bb8),u=>[3.52*cos(u*tau),0,-3.52*sin(u*tau)],.016,106,true)
  for(const [g,x,z] of [[north,-3.52,0],[south,3.52,0],[equinox,0,3.52],[equinox,0,-3.52]]){
    const axis=group(g,null,x,0,z)
    axis.rotation.z=-.409
    const sphere=group(axis)
    bead(sphere,paint(0x3584d5,.04,.52),.78,0,0,0,36)
    for(const side of [-1,1])bead(axis,metal(0xd9f6ff),1,0,.748*side,0,18).scale.set(.236,.053,.236)
    for(let j=0;j<5;j++)path(sphere,ink(0x67beed),u=>[.785*cos(tau*u)*cos(j*PI/5),.785*sin(tau*u),.785*cos(tau*u)*sin(j*PI/5)],.008,48,true)
    path(axis,ink(0x78ffe7),u=>[.795*cos(tau*u),0,.795*sin(tau*u)],.018,54,true)
    bar(axis,brass,.028,[0,-1.19,0],[0,1.19,0])
    bead(axis,ink(0xffc64a),.079,0,1.21,0)
    for(const y of [-.27,0,.27])bar(g,ink(0xffdc78,.74),.013,[.264*x,y,.264*z],[.76*x,y,.76*z])
    w.motion.push(t=>sphere.rotation.y=.49*t)
  }
  return w
}
