// Pratt through truss with a short railcar carrying a moving demonstration load.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,plate,steel,light,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
const jade=paint(0x198883,.42,.36),edge=paint(0x30c7b2,.32,.31),deep=paint(0x12545b,.36,.40)
const ash=paint(0x80909d,.08,.72),white=paint(0xc5c9ca,.13,.66),timber=paint(0x995a39,.08,.77)
const red=paint(0xfb5921,.37,.27),glass=paint(0x1a446c,.69,.21)
const signs=[-1,1],gap=1.463,end=4*gap,H=2.477,W=1.172
function beam(g,m,x,y,X,Y,z,w){
  const span=Math.hypot(X-x,Y-y)
  const h=group(g,null,(x+X)*.5,(y+Y)*.5,z)
  h.rotation.z=Math.atan2(Y-y,X-x)
  box(h,m,span,w,.084,0,0,0)
  for(const s of signs)box(h,m===jade?edge:jade,span,.029,.146,0,s*w*.5,0)
}
function gusset(g,x,y,s){
  const plate=group(g,null,x,y,s*(W+.093))
  box(plate,deep,.281,.284,.053,0,0,0)
  for(const a of signs)for(const b of signs)cyl(plate,steel,.026,.051,a*.078,b*.078,s*.025,6)
}
function railcar(g){
  const body=group(g)
  box(body,dark,3.92,.22,1.144,0,.578,0)
  box(body,red,4.059,.439,1.211,0,.858,0)
  box(body,light,4.022,.147,1.214,0,1.044,0)
  box(body,glass,3.963,.477,1.131,0,1.324,0)
  box(body,red,4.015,.131,1.188,0,1.619,0)
  box(body,steel,2.468,.076,1.047,0,1.728,0)
  for(let i=-4;i<=4;i++)box(body,red,.089,.527,1.169,.435*i,1.319,0)
  const wheels=[]
  for(const s of signs){
    box(body,dark,.138,.259,1.298,1.932*s,.731,0)
    for(const d of signs){
      const x=s*(1.401+.194*d)
      const shaft=group(body,null,x,.38,0)
      cyl(shaft,charcoal,.171,1.121,0,0,0,16)
      cyl(shaft,steel,.107,1.157,0,0,0,12)
      cyl(shaft,dark,.052,1.171,0,0,0,6)
      wheels.push(shaft)
      box(body,brass,.094,.097,.242,2.028*s,.928,d*.391)
      box(body,light,.041,.415,.044,1.983*s,1.344,d*.247)
    }
  }
  return x=>{
    body.position.x=x
    for(const wheel of wheels)wheel.rotation.z=-x/.171
  }
}
export function create(){
  const root=new T.Group()
  const top=group(root,[-2*gap,H,W+.094]),bottom=group(root,[1.93*gap,0,W+.109])
  const web=group(root,[1.5*gap,H/2,W+.093]),deck=group(root,[-2.48*gap,.115,-.54])
  for(const s of signs){
    const z=W*s
    beam(top,jade,-3*gap,H,3*gap,H,z,.196)
    beam(bottom,deep,-end,0,end,0,z,.205)
    for(const d of signs){
      beam(top,jade,d*end,0,d*3*gap,H,z,.191)
      for(let i=1;i<=3;i++)beam(web,jade,d*i*gap,H,d*(i-1)*gap,0,z,.129)
    }
    for(let i=-4;i<=4;i++){
      const x=i*gap
      gusset(bottom,x,0,s)
      if(Math.abs(i)===4)continue
      beam(web,deep,x,0,x,H,z,.143)
      gusset(top,x,H,s)
    }
    box(deck,deep,13.15,.265,.173,0,-.155,s*.516)
    box(deck,steel,13.15,.101,.094,0,.158,s*.497)
    const x=s*end
    box(deck,ash,1.097,1.151,3.064,x,-1.043,0)
    box(deck,white,1.159,.233,3.236,x,-.452,0)
    box(deck,ash,1.463,.191,3.448,x,-1.688,0)
    for(const d of signs)box(bottom,charcoal,.519,.265,.362,x,-.223,d*W)
  }
  for(let i=-4;i<=4;i++){
    const x=i*gap
    box(deck,deep,.16,.178,2*W,x,-.173,0)
    if(Math.abs(i)>3)continue
    box(top,jade,.108,.108,2*W,x,H,0)
    if(i<3)for(const s of signs)bar(top,edge,.035,[x,H,s*W],[x+gap,H,-s*W],6)
  }
  for(let i=-22;i<=22;i++)box(deck,timber,.177,.127,1.713,i*.292,.043,0)
  const move=railcar(deck)
  function update(t=0){move(4.343*Math.sin(.612*t-.151))}
  function view(id,aspect=1){
    if(id==='top')return {center:[-.654,H-.166,0],span:6.235,yaw:-.967,pitch:.409}
    if(id==='bottom')return {center:[2.436,.093,.61],span:5.628,yaw:-.416,pitch:.035}
    if(id==='web')return {center:[1.467,H*.49,.835],span:4.531,yaw:.194,pitch:.121}
    if(id==='deck')return {center:[-.726,.192,0],span:4.88,yaw:-1.224,pitch:-.317}
    return {center:[0,.302,0],span:Math.max(7.65,14.267/Math.max(1,aspect)),yaw:-.663,pitch:.347}
  }
  update()
  return {root,targets:{top,bottom,web,deck},update,view}
}
