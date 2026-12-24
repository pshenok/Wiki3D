import {exhibit} from '../lib/exhibit.js'
import {box,cyl,bar,bead,paint,steel,dark,brass,tau} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,0,0,4.8,7.9,.35,.27])
  const h=w.detail('head',[0,3.4,.4],[0,3.18,0,2.48,2,.59,.43])
  const b=w.detail('bow',[0,1.93,0],[0,0,0,5,5.2,.07,.91])
  const c=w.detail('chuck',[0,-2,.35],[0,-2.52,0,2.6,3.6,.39,-.17])
  const wood=paint(0xc05d24,.06)
  bead(h,wood,.85,0,3.5,0,32).scale.y=.436
  cyl(h,brass,.442,.24,0,3.12,0,36,'y',.579)
  cyl(h,dark,.348,.32,0,2.88,0,36,'y')
  const points=[[0,2.89,0],[0,2.15,0],[1.84,1.69,0],[1.84,-.64,0],[0,-1.18,0],[0,-1.85,0]]
  points.forEach((a,i)=>{
    if(i)bar(b,steel,.149,points[i-1],a,24)
    bead(b,steel,.15,...a)
  })
  bead(b,wood,.37,1.84,.53,0,28).scale.y=2.88
  for(const y of [-.42,1.48])cyl(b,brass,.241,.15,1.84,y,0,25,'y')
  cyl(c,dark,.42,.68,0,-1.74,0,32,'y')
  for(let i=0;i<4;i++)cyl(c,steel,.436,.055,0,-2+i*.11,0,32,'y')
  cyl(c,brass,.255,.34,0,-2.22,0,32,'y',.42)
  for(let s of [-1,1])box(c,dark,.108,.23,.28,s*.162,-2.4,0)
  cyl(c,steel,.11,1.4,0,-3.04,0,24,'y')
  path(c,steel,u=>[.153*Math.cos(7*tau*u/2),-2.7-u,.153*Math.sin(7*tau*u/2)],.067)
  cyl(c,dark,.012,.27,0,-3.86,0,20,'y',.129)
  w.motion.push(t=>b.rotation.y=c.rotation.y=1.32*t)
  w.update(0)
  return w
}
