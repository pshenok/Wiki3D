import {exhibit} from '../lib/exhibit.js'
import {T,metal,ink} from '../lib/forms.js'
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
  const w=exhibit([-.42,1.08,0,10.96,6.1,.295,.29])
  const a=w.detail('paddles',[-3.41,0.173,0.86],[-3.57,.05,0,4.34,3.12,-.18,.13])
  const b=w.detail('decks',[1.17,.91,1.08],[0.11,0.91,0.93,5.22,4.3326,0.46,0.32])
  const c=w.detail('pilot',[1.58,2.42,0],[1.58,2.42,0,3.66,3.0378,0.46,0.32])

  const speed=1.26,surface=-.34
  w.interval=tau/(12*speed)
  const p=group(a,null,-3.46,.17,0)
  p.name='wheel'
  cyl(p,dark,.134,2.61)
  const gold=ink(0xffca28)
  for(let i=0;i<12;i++){
    const arm=group(p)
    arm.rotation.z=i*tau/12
    for(const z of [-.92,0,.92])bar(arm,red,.042,[0,0,z],[0,.708,z])
    // The broad face pushes aft at the bottom of the rotation.
    const board=box(arm,i===6?gold:red,.078,.285,2.11,0,.841,0)
    if(i===6){
      box(arm,dark,.161,.31,.025,0,.841,1.067)
      box(arm,gold,.124,.276,.025,0,.841,1.086)
    }
    board.name=i===6?'markedPaddle':'paddle'
  }
  for(const s of [-1,1]){
    bar(a,wood,.074,[-2.04,.18,1.14*s],[-3.46,.17,1.2*s])
    box(a,steel,.29,.16,.29,-2.08,.18,s*1.08)
  }

  // The side of the river stays clear enough to follow a submerged blade.
  const river=group(w.root)
  const blue=ink(0x188ade,.46)
  blue.side=T.FrontSide
  const water=box(river,blue,10,.74,3.4,-.58,surface-.37,0)
  water.name='water'
  const white=ink(0xc9f6ff)
  box(river,white,10,.018,.018,-.58,surface,1.7)
  const wake=Array.from({length:12},()=>box(river,white,.31,.014,.028,0,surface+.012,0))
  const arrows=group(a)
  arrows.name='directions'
  for(const side of [-1,1]){
    const arrow=group(arrows,null,side<0?-4.64:-2.42,side<0?-.66:.02,1.78)
    arrow.name=side<0?'waterMotion':'boatMotion'
    const color=side<0?white:gold
    box(arrow,color,.73,.068,.046,0,0,0)
    for(const k of [-1,1])box(arrow,color,.287,.073,.048,side*.263,k*.075,0).rotation.z=-side*k*.64
  }
  w.motion.push((t,id)=>{
    p.rotation.z=-speed*t
    arrows.visible=id==='paddles'
    blue.opacity=arrows.visible?.29:.46
    wake.forEach((mark,i)=>{
      const u=(t*.96+i/12)%1
      mark.position.x=-4.04-1.45*u
      mark.position.z=((i*5)%7-3)*(.26+.13*u)
      mark.scale.x=Math.sin(PI*u)
    })
  })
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
  w.update()
  return w
}
