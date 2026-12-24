import {exhibit} from '../lib/exhibit.js'
import {box,cyl,tau,steel,light,dark,teal,brass} from '../gears/parts.js'
import {path} from '../lib/forms.js'
const {sin,cos}=Math

export function create(){
  const w=exhibit([0,.08,0,8.49,5.12,.465,.646])
  const screw=w.detail('thread',[1.764,.331,0],[1.297,.223,0,4.213,3.174,.486,.596])
  const table=w.detail('nut',[0,.645,.075],[0,.34,0,6.094,3.379,.318,.45])
  const guides=w.detail('rails',[-1.895,-.218,1.361],[0,-.295,.37,7.331,3.429,.26,.698])
  const pitch=.465
  cyl(screw,steel,.191,7.861,0,0,0,30,'x')
  path(screw,light,u=>[pitch*13*(u-.5),.204*cos(13*tau*u),.204*sin(13*tau*u)],.073,499)
  cyl(screw,dark,.436,.487,3.673,0,0,12,'x')
  box(screw,brass,.244,.211,.156,3.686,.345,0)
  for(const s of [-1,1]){
    box(guides,dark,.317,1.146,3.329,s*3.217,-.199,0)
    cyl(guides,teal,.366,.395,s*3.217,0,0,30,'x')
    cyl(guides,steel,.154,6.989,0,-.259,s*1.284,22,'x')
    cyl(table,teal,.324,1.472,0,-.259,s*1.284,24,'x')
    box(table,teal,1.364,.936,.316,0,.21,s*1.284)
    for(const sign of [-1,1])cyl(table,light,.089,.062,s*.46,.835,sign*1.111,6,'y')
  }
  cyl(table,brass,.463,1.619,0,0,0,10,'x')
  box(table,brass,1.254,.486,.546,0,.495,0)
  box(table,teal,1.448,.184,3.196,0,.72,0)
  w.motion.push(t=>{
    const x=2.171*sin(.632*t)
    table.position.x=x
    screw.rotation.x=-tau*x/pitch
  })
  return w
}
