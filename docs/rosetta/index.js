import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,paint,cyl,trim,steel,light,dark,charcoal,brass,teal,tau} from '../gears/parts.js'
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
function lens(p,x,y,z,r){
  cyl(p,charcoal,r,r*.84,x,y,z)
  cyl(p,teal,r*.784,r*.12,x,y,z+r*.435)
  cyl(p,dark,r*.534,r*.076,x,y,z+r*.518)
  bead(p,light,r*.109,x-.2*r,y+.25*r,z+r*.564,8)
}
export function create(){
  const w=exhibit([0,0.26,0,11.23,4.49,0.441,0.353])
  const wings=w.detail('arrays',[3.274,.173,0],[2.91,0,0,5.993,3.462,-.363,.321])
  const radio=w.detail('radio',[-1.086,.359,1.219],[-.582,.529,.731,3.63,3.481,.019,.443])
  const science=w.detail('payload',[.43,1.514,0],[0,1.172,0,3.741,3.126,.601,.716])
  box(science,brass,1.77,1.976,1.227)
  box(science,charcoal,1.844,.242,1.318,0,.914,0)
  for(let s of [-1,1]){
    const wing=group(wings,null,s*.884,0,0)
    bar(wing,steel,.063,[0,0,0],[s*4.1,0,0])
    for(let j=0;j<5;j++)panel(wing,s*(.817+j*.796),0,0,.775,1.713,4,7)
    w.motion.push(t=>wing.rotation.x=.179+.36*sin(t*.732))
    box(science,steel,.626,.451,.671,s*.464,1.203,.123)
    const camera=group(science,null,s*.464,1.449,.123)
    camera.rotation.x=-1.37
    lens(camera,0,0,0,.276)
  }
  bar(radio,dark,.106,[-.53,.473,.302],[-1.178,.056,1.123])
  const d=dish(radio,.973,-1.167,.068,1.195)
  w.motion.push(t=>d.rotation.y=-.237+.174*sin(t))
  return w
}
