import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,paint,cyl,steel,light,dark,charcoal,brass,teal,copper} from '../gears/parts.js'
const {PI}=Math
function lens(p,x,y,z,r){
  cyl(p,charcoal,r,r*.84,x,y,z)
  cyl(p,teal,r*.784,r*.12,x,y,z+r*.435)
  cyl(p,dark,r*.534,r*.076,x,y,z+r*.518)
  bead(p,light,r*.109,x-.2*r,y+.25*r,z+r*.564,8)
}
function panel(g,x,y,z,w,h,n=6,k=3){
  const tile=paint(0x204798,.25,.24)
  box(g,steel,w,h,.052,x,y,z)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)
    box(g,tile,w/n-.022,h/k-.02,.023,x+w*((i+.5)/n-.5),y+h*((j+.5)/k-.5),z+.032)
}
export function create(){
  const w=exhibit([0,0.04,0,8.44,6.24,0.454,0.312])
  const blades=w.detail('rotors',[.505,.828,0],[0,1,0,7.73,3.692,.22,.43])
  const array=w.detail('solar',[0,2.219,0],[0,1.93,0,3.421,2.944,-.293,.798])
  const legs=w.detail('gear',[1.14,-1.779,.88],[0,-1.489,0,4.847,3.533,.528,.36])
  box(legs,brass,1.441,1.12,1.112,0,-.836,0)
  box(legs,steel,1.618,.261,1.227,0,-.198,0)
  lens(legs,0,-.978,.61,.235)
  for(let s of [-1,1])for(let q of [-1,1]){
    bar(legs,charcoal,.051,[s*.61,-.244,q*.475],[s*1.355,-2.267,q*1.215])
    bead(legs,steel,.083,s*1.355,-2.267,q*1.215)
    bar(legs,steel,.035,[s*.623,-.223,q*.446],[s*1.021,-1.168,q*.83])
  }
  cyl(blades,steel,.108,2.202,0,.969,0,24,'y')
  for(let s of [-1,1]){
    const rotor=group(blades,null,0,.996+s*.341,0)
    cyl(rotor,dark,.268,.332,0,0,0,24,'y')
    for(let q of [-1,1]){
      box(rotor,steel,.619,.122,.207,.372*q,0,0)
      const blade=bead(rotor,charcoal,1,q*2.003,0,0,32)
      blade.scale.set(1.713,.069,.291)
      blade.rotation.x=s*q*.222
      box(rotor,copper,.124,.094,.348,q*3.344,0,0).rotation.x=s*q*.222
    }
    w.motion.push(t=>rotor.rotation.y=s*2.21*t)
  }
  const p=group(array,null,0,2,0)
  p.rotation.x=-PI/2
  panel(p,0,0,0,2.137,1.641,8,5)
  bar(array,light,.028,[0,2,0],[0,2.574,0])
  return w
}
