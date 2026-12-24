import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,bar,plate,cyl,tau,light,dark,steel} from '../gears/parts.js'
const {PI}=Math
const red=metal(0xd6492b),glass=metal(0x153854),cream=metal(0xffdfa1),wood=metal(0x925535),black=metal(0x192332)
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
export function create(){
  const w=exhibit([0,1.08,0,9.76,5.64,0.41,0.31])
  const a=w.detail('paddles',[-3.41,0.173,0.86],[-3.41,0.173,0.86,3.53,2.9299,-0.77,0.38])
  const b=w.detail('decks',[0.11,0.91,0.93],[0.11,0.91,0.93,5.22,4.3326,0.46,0.32])
  const c=w.detail('pilot',[1.58,2.42,0],[1.58,2.42,0,3.66,3.0378,0.46,0.32])

  const p=group(a,null,-3.46,.17,0)
  cyl(p,dark,.134,2.61)
  for(let i=0;i<12;i++){
    const arm=group(p)
    arm.rotation.z=i*tau/12
    for(const z of [-.92,0,.92])bar(arm,red,.042,[0,0,z],[0,.834,z])
    box(arm,red,.264,.078,2.11,0,.88,0)
  }
  w.motion.push(t=>p.rotation.z=-1.26*t)
  for(const s of [-1,1])bar(a,wood,.074,[-2.41,.33,1.2*s],[-3.46,.17,1.2*s])
  const ship=group(b,null,.77,0,0)
  hull(ship,wood,6.14,2.33)
  for(const y of [.64,1.49]){
    box(b,cream,4.74,.76,1.69,.38,y,0)
    box(b,light,5.32,.096,2.33,.38,y+.424,0)
    for(const s of [-1,1])for(let j=-4;j<=4;j++){
      box(b,glass,.287,.347,.048,.38+j*.5,y,s*.85)
      bar(b,light,.039,[.38+j*.5,y-.38,s*1.115],[.38+j*.5,y+.41,s*1.115])
    }
  }
  cabin(c,1.58,2.304,1.16,1.44)
  for(const s of [-1,1]){
    cyl(c,black,.156,1.31,-.67,2.58,s*.63,24,'y')
    cyl(c,red,.185,.154,-.67,3.09,s*.63,24,'y')
  }
  return w
}
