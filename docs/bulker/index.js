import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,bead,plate,cyl,tau,light,dark,charcoal,steel,brass} from '../gears/parts.js'
const {PI,sin}=Math
const red=metal(0xd6492b),blue=metal(0x1475ba),glass=metal(0x153854),ochre=metal(0xec9c27),maroon=metal(0x8c3020)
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
  const w=exhibit([0,0.43,0,8.91,5.54,0.53,0.59])
  const a=w.detail('hold',[0.48,0.263,0],[0.48,0.263,0,4.1,3.403,0.24,0.96])
  const b=w.detail('cover',[2.28,0.51,0.7],[2.28,0.51,0.7,4.17,3.4611,0.46,0.32])
  const c=w.detail('aft',[-2.88,1.24,0],[-2.88,1.24,0,3.72,3.0876,0.46,0.32])

  hull(a,blue,8.16,2.46)
  for(let i=0;i<3;i++){
    const x=-1.49+i*1.89
    box(a,charcoal,1.64,.088,1.98,x,.265,0)
    for(const s of [-1,1]){
      box(a,steel,.084,.372,1.988,x+s*.815,.407,0)
      box(a,steel,1.66,.372,.084,x,.407,s*.945)
      const lid=group(b,null,x,.61,.999*s)
      box(lid,red,1.675,.115,.984,0,0,-s*.494)
      for(let j=-2;j<=2;j++)box(lid,maroon,.066,.044,.95,j*.312,.069,-s*.494)
      w.motion.push(t=>lid.rotation.x=s*(.704+.679*sin(t+.88*i)))
    }
    for(let j=0;j<48;j++)bead(a,ochre,.166,x+.641*sin(j*3.1),.37,.73*sin(j*1.46),8)
  }
  box(c,light,.76,.947,1.76,-2.91,.72,0)
  cabin(c,-2.91,1.47,1.02,2.11)
  box(c,dark,.38,1.46,.529,-3.58,.94,0)
  prop(w,c,-3.97,-.638,0,.407)
  return w
}
