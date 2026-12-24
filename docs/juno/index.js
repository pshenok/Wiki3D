import {exhibit} from '../lib/exhibit.js'
import {box,group,bar,paint,cyl,trim,steel,dark,charcoal,brass,tau} from '../gears/parts.js'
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
  const w=exhibit([0,0.28,0,9.81,9.81,0.329,0.464])
  const panels=w.detail('wings',[2.54,-1.554,0],[1.596,-1,0,6.71,5.04,.27,.19])
  const boom=w.detail('magnet',[0,4.07,0],[0,3.389,0,3.68,3.67,-.46,.32])
  const antenna=w.detail('gravity',[0,.09,.684],[0,0,.32,3.82,3.12,.44,.26])
  cyl(antenna,brass,.943,1.26,0,0,-.133,6)
  dish(antenna,.882,0,0,.665)
  for(let j=0;j<3;j++){
    const wing=group(panels)
    wing.rotation.z=j*tau/3
    box(wing,brass,.087,3.68,.134,0,2.377,-.14)
    for(let k=0;k<(j===0?3:4);k++)panel(wing,0,1.389+k*.921,0,1.168,.879,6,4)
  }
  box(boom,steel,.193,1.044,.208,0,4.112,.039)
  for(let y of [3.862,4.521]){
    box(boom,brass,.515,.254,.398,0,y,.137)
    for(let s of [-1,1])cyl(boom,charcoal,.094,.253,s*.18,y,.413)
  }
  w.motion.push(t=>w.root.rotation.z=.205*sin(.586*t))
  return w
}
