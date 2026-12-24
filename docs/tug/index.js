import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,bead,trim,plate,cyl,tau,light,dark,charcoal,steel,brass} from '../gears/parts.js'
const {PI,cos}=Math
const red=metal(0xd6492b),glass=metal(0x153854),cream=metal(0xffdfa1),ochre=metal(0xec9c27),black=metal(0x192332)
function hull(p,m,length,beam){
  // Waterline viewed from above. The stem sits at the positive end.
  const l=length/2,h=beam/2
  const outline=new T.Shape()
  outline.moveTo(l,0)
  outline.bezierCurveTo(l*.84,h*.91,l*.7,h,l*.43,h)
  outline.lineTo(-l*.85,h)
  outline.quadraticCurveTo(-l,h,-l,.57*h)
  outline.lineTo(-l,-.57*h)
  outline.quadraticCurveTo(-l,-h,-l*.85,-h)
  outline.lineTo(.43*l,-h)
  outline.bezierCurveTo(.7*l,-h,.84*l,-h*.91,l,0)
  for(const [material,depth,y,s] of [[red,.47,-.574,.87],[m,.573,-.108,1],[steel,.074,.182,.996]]){
    const piece=plate(p,material,outline,depth,0,0,0,.024)
    piece.rotation.x=-PI/2
    piece.position.set(0,y-depth/2+.024,0)
    piece.scale.set(s,s,1)
  }
}
function cabin(p,x,y,length,beam){
  box(p,light,length,.66,beam,x,y,0)
  box(p,dark,length+.136,.088,beam+.129,x,y+.346,0)
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++)box(p,glass,.257*length,.292,.034,x+length*.304*i,y+.088,s*beam*.5)
    for(let j=-2;j<=2;j++)box(p,glass,.045,.292,.152*beam,x+s*length*.5,y+.088,j*beam*.19)
  }
}
function prop(w,p,x,y,z,r){
  const hub=group(p,null,x,y,z)
  cyl(hub,steel,r*.218,.37,x<0?.108:0,0,0,18,'x')
  for(let i=0;i<4;i++){
    const blade=group(hub)
    blade.rotation.x=i*tau/4
    bead(blade,brass,.55*r,0,.47*r,0).scale.set(.111,1,.39)
    blade.children[0].rotation.y=.52
  }
  w.motion.push(t=>hub.rotation.x=3.27*t)
}
export function create(){
  const w=exhibit([0,0.709,0,7.12,5.69,0.59,0.377])
  const a=w.detail('fender',[2.11,0.238,0.78],[2.11,0.238,0.78,3.77,3.1291,0.46,0.32])
  const b=w.detail('tow',[0.83,0.72,0.769],[0.83,0.72,0.769,3.24,2.6892,0.46,0.32])
  const c=w.detail('drive',[-1.89,-0.82,0.78],[-1.89,-0.82,0.78,3.61,2.9963,-0.66,-0.36])

  hull(a,red,5.74,2.66)
  for(const s of [-1,1]){
    for(let j=0;j<8;j++)trim(a,black,.254,.101,-2.26+j*.54,-.022,s*1.33)
    for(let i=0;i<12;i++){
      const u=i/12
      cyl(a,black,.172,.592,2.79-.77*u,.122,s*.979*u,14,'y')
    }
  }
  box(b,cream,1.38,.88,1.91,-.76,.692,0)
  cabin(b,-.76,1.48,1.62,2.14)
  cyl(b,steel,.062,.953,-.76,2.259,0,14,'y')
  for(const z of [-.64,.64])box(b,dark,.242,.641,.106,1.18,.51,z)
  cyl(b,black,.311,1.24,1.18,.623,0)
  for(let i=0;i<9;i++)trim(b,ochre,.301,.059,1.18,.623,i*.127-.51)
  for(const s of [-1,1]){
    const pod=group(c,null,-1.76,-1.153,s*.784)
    cyl(pod,steel,.194,.554,0,.261,0,18,'y')
    trim(pod,charcoal,.436,.086).rotation.y=PI/2
    prop(w,pod,0,0,0,.397)
    w.motion.push(t=>pod.rotation.y=.781*cos(t))
  }
  return w
}
