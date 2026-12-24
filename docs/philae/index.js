import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,paint,cyl,steel,light,dark,charcoal,brass,teal,tau} from '../gears/parts.js'
const {PI}=Math
function panel(g,x,y,z,w,h,n=6,k=3){
  const tile=paint(0x204798,.25,.24)
  box(g,steel,w,h,.052,x,y,z)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)
    box(g,tile,w/n-.022,h/k-.02,.023,x+w*((i+.5)/n-.5),y+h*((j+.5)/k-.5),z+.032)
}
function lens(p,x,y,z,r){
  cyl(p,charcoal,r,r*.84,x,y,z)
  cyl(p,teal,r*.784,r*.12,x,y,z+r*.435)
  cyl(p,dark,r*.534,r*.076,x,y,z+r*.518)
  bead(p,light,r*.109,x-.2*r,y+.25*r,z+r*.564,8)
}
export function create(){
  const w=exhibit([0,0,0,6.34,5.21,0.626,0.461])
  const gear=w.detail('feet',[1.91,-1.431,0],[.248,-.943,.734,5.322,3.53,-.376,.199])
  const power=w.detail('cells',[-.767,.51,.97],[0,.63,0,3.823,3.521,-.68,.415])
  const body=w.detail('eyes',[.83,1.312,.953],[.474,1.166,.671,3.343,2.877,.585,.201])
  cyl(gear,dark,.527,.391,0,-.53,0,18,'y')
  for(let j=0;j<3;j++){
    const leg=group(gear)
    leg.rotation.y=tau*j/3+.188
    for(let s of [-1,1]){
      bar(leg,steel,.062,[.092,-.552,.432*s],[2.326,-1.694,0])
      bar(leg,brass,.043,[.488,-.902,.372*s],[2.055,-1.535,0])
    }
    cyl(leg,light,.372,.154,2.326,-1.734,0,12,'y',.271)
    box(leg,brass,.14,.426,.143,2.326,-1.83,0)
  }
  box(body,brass,2.14,1.816,1.931,0,.571,0)
  for(let i=0;i<4;i++){
    const side=group(power)
    side.rotation.y=i*PI/2
    panel(side,0,.458,i%2?1.084:.98,i%2?1.812:2.032,1.35,6,5)
  }
  const top=group(power,null,0,1.518,0)
  top.rotation.x=-PI/2
  panel(top,0,0,0,2.021,1.858,6,6)
  for(let i=0;i<6;i++){
    const camera=group(body)
    camera.rotation.y=tau*i/6
    box(camera,dark,.484,.337,.592,0,1.303,1.016)
    lens(camera,0,1.313,1.314,.154)
  }
  for(let s of [-1,1])bar(body,light,.031,[s*.936,1.453,-.893],[s*1.392,2.119,-.837])
  return w
}
