import {exhibit} from '../lib/exhibit.js'
import {box,group,bar,paint,cyl,trim,steel,light,dark,charcoal,brass,teal,tau} from '../gears/parts.js'
import {surface,T} from '../lib/forms.js'
const {sin,cos,PI}=Math
function panel(g,x,y,z,w,h,n=6,k=3){
  const tile=paint(0x204798,.25,.24)
  box(g,steel,w,h,.052,x,y,z)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)
    box(g,tile,w/n-.022,h/k-.02,.023,x+w*((i+.5)/n-.5),y+h*((j+.5)/k-.5),z+.032)
}
function dish(p,r,x,y,z){
  const g=group(p,null,x,y,z)
  g.scale.setScalar(r)
  const m=paint(0xf2f2e8,.18,.41)
  m.side=T.DoubleSide
  surface(g,m,(u,v)=>[v*cos(tau*u),v*sin(tau*u),v*v*.352],56,15)
  trim(g,steel,1,.026,0,0,.352)
  for(let i=0;i<3;i++){
    const a=tau*i/3-PI/2
    bar(g,dark,.018,[.885*cos(a),.885*sin(a),.282],[0,0,.72])
  }
  cyl(g,brass,.117,.152,0,0,.72)
  cyl(g,charcoal,.072,.09,0,0,.806)
  cyl(g,steel,.244,.24,0,0,-.104)
  return g
}
export function create(){
  const w=exhibit([0,0,0,10.16,5.96,-0.58,0.37])
  const tube=w.detail('optics',[0,.52,1.71],[0,0,1.06,4.55,4.52,-.64,.38])
  const power=w.detail('arrays',[3.53,.21,-.47],[2.88,0,-.5,4.39,3.28,-.46,.33])
  const bus=w.detail('radio',[-1.55,.97,-1.52],[-.53,.24,-1.21,5.22,4.54,-1.14,.23])
  cyl(bus,steel,1.22,1.96,0,0,-1.42,24)
  for(let i=0;i<12;i++){
    const a=i*tau/12
    box(bus,i%2?light:steel,.571,.121,1.44,1.191*sin(a),1.191*cos(a),-1.49).rotation.z=-a
  }
  for(let i=0;i<11;i++)cyl(tube,i%2?steel:light,.867,.247,0,0,-.364+i*.25,48)
  cyl(tube,charcoal,.823,.094,0,0,2.257)
  cyl(tube,teal,.728,.017,0,0,2.314)
  for(const s of [-1,1])bar(tube,charcoal,.042,[s*.545,.552,2.348],[-s*.545,-.552,2.348])
  cyl(tube,dark,.188,.201,0,0,2.396)
  const lid=group(tube,null,0,.864,2.244)
  lid.rotation.x=-1.7
  cyl(lid,light,.874,.103,0,-.85,0)
  for(const s of [-1,1]){
    const wing=group(power,null,1.14*s,0,-.661)
    bar(wing,dark,.103,[0,0,0],[3.38*s,0,0])
    panel(wing,s*2.023,0,0,3.326,1.83,14,7)
    w.motion.push(t=>wing.rotation.x=-.214+.34*sin(.623*t))
    bar(bus,dark,.065,[s*.726,.561,-1.59],[s*1.593,1.732,-1.59])
    dish(bus,.458,s*1.593,1.732,-1.59).rotation.y=.302*s
  }
  return w
}
