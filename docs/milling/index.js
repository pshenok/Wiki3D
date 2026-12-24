import {exhibit} from '../lib/exhibit.js'
import {path} from '../lib/forms.js'
import {group,box,cyl,steel,light,dark,teal,brass} from '../gears/parts.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0.14,0,7.64,7.12,0.51,0.36])
  const a=w.detail('mill',[0,.44,.72],[0,.44,.72,2.63,2.63,0.51,0.38])
  const b=w.detail('head',[0,1.91,.1],[0,1.91,.1,3.7,3.7,0.51,0.38])
  const c=w.detail('slides',[0,-1.06,.81],[0,-1.06,.81,5.73,5.73,0.51,0.38])
  box(b,dark,4,.53,3.4,0,-2.59,0)
  box(b,teal,1.67,4.95,.89,0,.04,-1.06)
  box(b,teal,1.71,1,2.98,0,1.94,.07)
  cyl(b,dark,.69,.9,0,2.7,.73,36,'y')
  for(let j=0;j<5;j++)cyl(b,steel,.72,.047,0,2.48+.125*j,.73,40,'y')
  cyl(b,light,.466,.53,0,1.235,.73,40,'y')
  box(c,teal,2.13,.74,2.07,0,-1.87,.38)
  const bed=group(c,null,0,0,.73)
  box(b,steel,4.61,.29,1.74,0,-1.34,.73)
  box(bed,teal,4.72,.47,1.9,0,-.953,0)
  for(let i=-2;i<=2;i++)box(bed,dark,4.73,.037,.124,0,-.714,.376*i)
  box(bed,brass,3.05,.42,1.17,0,-.49,0)
  const bit=group(a,null,0,0,.73)
  cyl(bit,dark,.34,.4,0,.86,0,16,'y')
  cyl(bit,steel,.21,.94,0,.19,0,32,'y')
  for(let j=0;j<4;j++)path(bit,brass,u=>[.21*cos(u*2+j*PI/2),-.246+.66*u,.21*sin(u*2+j*PI/2)],.048,18)
  w.motion.push(t=>{
    bit.rotation.y=3.29*t
    bed.position.x=1.12*sin(t)
    c.userData.anchor=[bed.position.x,-.72,1.45]
  })
  return w
}
