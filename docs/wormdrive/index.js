import {exhibit} from '../lib/exhibit.js'
import {box,cyl,bar,gear,circle,tau,steel,dark,teal,brass} from '../gears/parts.js'
import {path} from '../lib/forms.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,-.193,0,5.94,5.656,.346,.389])
  const screw=w.detail('worm',[.77,-2.203,.42],[0,-2.014,0,5.189,2.786,.315,.668])
  const wheel=w.detail('wheel',[1.271,0,.259],[0,.395,0,4.432,4.152,.395,.219])
  const axles=w.detail('axes',[0,.38,1.237],[0,-.496,0,5.662,4.881,.578,.479])
  const m=.133,pitch=m*PI,teeth=28
  const radius=teeth*m/2,offset=.59
  wheel.position.y=.38
  screw.position.y=.38-radius-offset
  screw.userData.anchor=[.594,0,.303]
  cyl(screw,steel,.456,3.426,0,0,0,46,'x')
  path(screw,brass,u=>[(u-.5)*7*pitch,offset*cos(u*tau*7),offset*sin(u*tau*7)],.103,396)
  gear(wheel,teal,teeth,m,.51,1.447)
  circle(7,1.53,(a,b,angle,i)=>{
    bar(wheel,teal,.135,[0,0,0],[a,b,0])
    cyl(wheel,i?steel:brass,.084,.55,a,b,0,6)
  })
  cyl(wheel,dark,.457,.837)
  cyl(axles,steel,.274,2.75,0,.38,0)
  cyl(axles,steel,.237,5.283,0,screw.position.y,0,32,'x')
  for(const s of [-1,1]){
    cyl(axles,dark,.362,.385,s*2.227,screw.position.y,0,28,'x')
    box(axles,teal,.352,.453,.801,s*2.227,screw.position.y-.236,0)
  }
  w.motion.push(t=>{
    screw.rotation.x=-4.31*t
    wheel.rotation.z=4.31*t/teeth
  })
  return w
}
