import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,bead,plate,cyl,tau,light,dark,teal,steel,brass} from '../gears/parts.js'
const {PI,abs}=Math
const red=metal(0xd6492b),blue=metal(0x1475ba),glass=metal(0x153854),ochre=metal(0xec9c27),green=metal(0x237943)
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
  const w=exhibit([0,0.62,0,8.91,5.54,0.57,0.43])
  const a=w.detail('hull',[2.77,-0.17,0.71],[2.77,-0.17,0.71,4,3.32,0.46,0.32])
  const b=w.detail('stacks',[0.64,1,1],[0.64,1,1,5.42,4.4986,0.46,0.32])
  const c=w.detail('bridge',[-2.68,1.6,0],[-2.68,1.6,0,3,2.49,0.46,0.32])

  hull(a,dark,8.14,2.42)
  prop(w,a,-3.97,-.67,0,.42)
  const colors=[red,teal,blue,light,ochre,green]
  for(let i=0;i<5;i++)for(let j=-2;j<=2;j++)for(let k=0;k<(i===4?2:3);k++){
    const x=-1.59+i*1.02,y=.42+k*.384,z=.407*j
    box(b,colors[(i+27+3*j+2*k)%6],.982,.362,.391,x,y,z)
    if(Math.abs(j)===2)for(let r=-4;r<=4;r++)box(b,dark,.013,.28,.011,x+r*.096,y,z+Math.sign(j)*.196)
  }
  box(c,light,.73,1.44,1.54,-2.67,.93,0)
  cabin(c,-2.66,1.91,.98,2.24)
  cyl(c,steel,.044,.68,-2.66,2.56,0,12,'y')
  box(c,steel,.12,.06,.82,-2.66,2.71,0)
  for(const s of [-1,1])box(c,red,.439,.97,.44,-3.32,.68,s*.58)
  return w
}
