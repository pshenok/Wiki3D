import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,paint,cyl,trim,steel,light,dark,charcoal,brass,copper,tau} from '../gears/parts.js'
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
  const w=exhibit([0,0.02,0,6.428,8.683,0.601,0.337])
  const antenna=w.detail('antenna',[0,2.583,.649],[0,2.1,0,5.163,4.627,.43,.947])
  const probe=w.detail('huygens',[0,.795,1.68],[0,.31,1.176,3.87,3.855,-.34,.26])
  const power=w.detail('generation',[1.67,-1.47,.68],[0,-1.92,0,5.53,4.73,.17,-.444])
  cyl(antenna,brass,1.176,2.46,0,.45,0,12,'y')
  cyl(antenna,charcoal,1.232,.639,0,1.237,0,12,'y')
  cyl(antenna,steel,.827,.327,0,1.774,0,12,'y')
  dish(antenna,2.165,0,2.01,0).rotation.x=-PI/2
  cyl(power,dark,.834,1.4,0,-1.462,0,16,'y')
  for(let i=0;i<3;i++){
    const g=group(power)
    g.rotation.y=i*tau/3+PI
    bar(g,steel,.158,[0,-1,0],[0,-1.727,1.754])
    generator(g,0,-1.53,1.622).scale.set(2.58,1.343,1.343)
  }
  for(const x of [-.352,.352])cyl(power,copper,.384,.769,x,-2.383,0,24,'y',.18)
  cyl(probe,copper,1.243,.293,0,.033,1.213)
  cyl(probe,brass,1.263,.445,0,.033,1.578,48,'z',.452)
  cyl(probe,steel,.46,.037,0,.033,1.81)
  for(let i=0;i<14;i++)bead(probe,light,.05,1.16*cos(i*tau/14),.033+1.16*sin(i*tau/14),1.45)
  bar(antenna,light,.047,[-1,.857,0],[-2.972,.857,0])
  box(antenna,brass,.316,.274,.35,-2.943,.857,0)
  return w
}
