import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {box,cyl,bar,bead,plate,circle,steel,dark,charcoal,teal,brass,tau} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([-.12,0,0,8.4,2,.49,.35])
  const g=w.detail('grip',[-2.8,.2,0],[-2.61,0,0,4,2.34,-.77,.27])
  const s=w.detail('shaft',[.14,0,0],[.23,0,0,3.85,1.8,.09,.45])
  const a=w.detail('slot',[2.35,.13,0],[2.35,0,0,2.79,1.65,-.82,.41])
  const rod=(p,m,r,l,x,n=36,end=r)=>cyl(p,m,r,l,x,0,0,n,'x',end)
  rod(g,dark,.648,2.15,-2.954)
  rod(g,dark,.65,.594,-1.59,36,.36)
  bead(g,dark,.645,-4.02,0,0,32).scale.x=.37
  circle(10,.616,(y,z)=>bar(g,brass,.087,[-3.967,y,z],[-1.998,y,z],12))
  rod(g,teal,.432,.291,-1.203)
  rod(g,charcoal,.529,.184,-1.01)
  rod(s,steel,.147,2.46,.27)
  box(s,brass,2.28,.038,.024,.27,0,.146)
  const blade=new T.Shape()
  blade.moveTo(1.426,-.132).lineTo(1.939,-.28).lineTo(2.383,-.284).lineTo(2.383,.284)
  blade.lineTo(1.939,.28).lineTo(1.426,.132).closePath()
  plate(a,charcoal,blade,.143)
  rod(a,brass,.395,.162,2.482)
  for(const sign of [-1,1]){
    const part=new T.Shape()
    part.absarc(0,0,.392,.24,Math.PI-.24,false).closePath()
    const half=plate(a,brass,part,.196,2.294,0,0,.008)
    half.rotation.order='ZXY'
    half.rotation.x=sign*Math.PI/2
    half.rotation.z=Math.PI/2
  }
  rod(a,steel,.125,1.46,3.266)
  path(a,steel,u=>[2.558+1.404*u,.139*Math.cos(8*tau*u),.139*Math.sin(8*tau*u)],.041,154)
  w.motion.push(t=>w.root.rotation.x=-.989*t)
  w.update(0)
  return w
}
