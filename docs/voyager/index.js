import {exhibit} from '../lib/exhibit.js'
import {box,group,bar,paint,cyl,trim,steel,light,dark,charcoal,brass,copper,tau} from '../gears/parts.js'
import {surface,T} from '../lib/forms.js'
const {sin,cos,PI}=Math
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
function generator(p,x,y,z){
  const g=group(p,null,x,y,z)
  cyl(g,dark,.23,.739,0,0,0,24,'x')
  for(let i=0;i<8;i++){
    const a=i*tau/8
    box(g,steel,.694,.043,.193,0,.29*sin(a),.29*cos(a)).rotation.x=-a
  }
  for(const s of [-1,1])cyl(g,copper,.231,.036,s*.366,0,0,24,'x')
  return g
}
export function create(){
  const w=exhibit([-0.629,0.57,0,10.21,6.34,0.468,0.342])
  const radio=w.detail('dish',[.68,.741,.41],[0,0,0,4.54,4.51,.347,.26])
  const power=w.detail('power',[2.53,-.665,-1.174],[2.533,-.665,-1.174,3.86,2.46,.58,.56])
  const boom=w.detail('magnet',[-3.98,1.824,-.934],[-3.4,1.356,-.9,5.08,4.12,-.42,.23])
  dish(radio,1.687,0,0,-.123)
  cyl(radio,dark,1.012,.634,0,0,-.919,10)
  cyl(radio,brass,1.029,.159,0,0,-.607,10)
  bar(power,steel,.083,[0,0,-1.1],[1.561,-.665,-1.174])
  for(let j=0;j<3;j++)generator(power,1.791+j*.791,-.665,-1.174)
  const lattice=group(boom,null,-.6,.179,-.93)
  lattice.rotation.z=2.693
  for(const s of [-1,1])bar(lattice,light,.029,[0,.151*s,0],[5.479,.151*s,0])
  for(let i=0;i<20;i++){
    const a=i%2?.151:-.151
    bar(lattice,steel,.022,[.272*i,a,0],[.272*(i+1),-a,0])
  }
  for(let x of [3.397,5.416])box(lattice,brass,.331,.392,.35,x,0,0)
  bar(radio,steel,.086,[0,0,-1],[1.944,1.444,-1])
  box(radio,dark,.728,.558,.621,2.013,1.429,-1)
  for(const x of [1.82,2.21])cyl(radio,light,.148,.564,x,1.43,-.535)
  for(let s of [-1,1])bar(radio,steel,.016,[s*.78,0,-.994],[s*2.705,-2.16,-.87])
  return w
}
