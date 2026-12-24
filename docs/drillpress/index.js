import {exhibit} from '../lib/exhibit.js'
import {path} from '../lib/forms.js'
import {group,box,cyl,bead,tau,steel,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0.1,0,4.99,7.32,0.66,0.28])
  const a=w.detail('chuck',[0,1,.93],[0,1,.93,3.4,3.4,0.51,0.38])
  const b=w.detail('lever',[1.4,1.65,.9],[1.4,1.65,.9,3.31,3.31,0.51,0.38])
  const c=w.detail('table',[0,-1,.68],[0,-1,.68,4,4,0.51,0.38])
  box(c,dark,3.4,.33,3.61,0,-2.75,.13)
  cyl(c,teal,.65,.46,0,-2.42,-.94,32,'y')
  cyl(c,steel,.295,5.04,0,.11,-.94,40,'y')
  box(c,teal,.98,.56,2.2,0,-1.48,-.08)
  box(c,steel,2.92,.28,2.62,0,-1.06,.48)
  for(let i=-2;i<=2;i++)box(c,dark,.084,.019,2.61,.5*i,-.916,.48)
  box(b,teal,1.93,1.03,2.96,0,2,.02)
  box(b,dark,2.07,.48,3.08,0,2.73,.02)
  for(let i=0;i<5;i++)box(b,steel,.02,.22,.115,.973,2,-1.23+.21*i)
  const hub=group(b,null,1.22,1.99,.86)
  cyl(hub,steel,.29,.61,0,0,0,36,'x')
  for(let i=0;i<3;i++){
    const g=group(hub)
    g.rotation.x=i*tau/3
    cyl(g,dark,.069,1.35,.17,.7,0,12,'y')
    bead(g,copper,.177,.17,1.34,0)
  }
  const quill=group(a,null,0,0,.91)
  cyl(quill,steel,.34,1.19,0,1.74,0,32,'y')
  cyl(quill,dark,.33,.37,0,1.055,0,32,'y')
  cyl(quill,brass,.17,.264,0,.744,0,24,'y',.32)
  cyl(quill,steel,.084,.97,0,.17,0,28,'y')
  for(const sign of [-1,1])path(quill,dark,u=>[.082*cos(12*u)*sign,.57-.88*u,.082*sin(12*u)*sign],.032,52)
  w.motion.push(t=>{
    const h=.245*(1-cos(1.65*t))
    hub.rotation.x=3*h
    quill.position.y=-h
    quill.rotation.y=4*t
    a.userData.anchor=[0,.9-h,.91]
  })
  return w
}
