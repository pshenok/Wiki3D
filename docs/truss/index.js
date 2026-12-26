// Pratt through truss with a short railcar carrying a moving demonstration load.
import {T,ink} from '../lib/forms.js'
import {arrow} from '../lib/kinetics.js'
import {scene} from '../lib/organics.js'
import {group,paint,box,cyl,bar,steel,light,dark,charcoal,brass} from '../gears/parts.js'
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
function railcar(g,batch){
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
  batch(body)
  body.name='railcar'
  return x=>{
    body.position.x=x
    for(const wheel of wheels)wheel.rotation.z=-x/.171
  }
}
export function create(){
  const root=new T.Group()
  const top=group(root,[-2*gap,H,W+.094]),bottom=group(root,[1.93*gap,0,W+.109])
  const web=group(root,[1.5*gap,H/2,W+.093]),deck=group(root,[-gap,-.25,-.54])
  const stringers=group(deck),floors=group(deck)
  stringers.name='stringers'
  floors.name='floor beams'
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
    box(stringers,deep,13.15,.168,.173,0,-.1045,s*.516)
    box(deck,steel,13.15,.101,.094,0,.158,s*.497)
    const x=s*end
    box(deck,ash,1.097,1.151,3.064,x,-1.043,0)
    box(deck,white,1.159,.233,3.236,x,-.452,0)
    box(deck,ash,1.463,.191,3.448,x,-1.688,0)
    for(const d of signs)box(bottom,charcoal,.519,.265,.362,x,-.223,d*W)
  }
  for(let i=-4;i<=4;i++){
    const x=i*gap
    box(floors,deep,.16,.14,2*W,x,-.2585,0)
    for(const side of signs)box(deck,deep,.16,.12,.16,x,-.14,side*W)
    if(Math.abs(i)>3)continue
    box(top,jade,.108,.108,2*W,x,H,0)
    if(i<3)for(const s of signs)bar(top,edge,.035,[x,H,s*W],[x+gap,H,-s*W],6)
  }
  for(let i=-22;i<=22;i++)box(deck,timber,.177,.127,1.713,i*.292,.043,0)
  const {batch}=scene()
  // Bake the static beam and joint transforms, retaining the selectable parts.
  for(const part of [top,bottom,web]){
    for(const joint of part.children.filter(o=>o.isGroup)){
      for(const mesh of joint.children.slice())part.attach(mesh)
      part.remove(joint)
    }
    batch(part)
  }
  for(const part of [stringers,floors,deck])batch(part)
  const move=railcar(deck,batch)
  const yellow=ink(0xffce35),cyan=ink(0x45e5ff)
  const guides={top:group(top),bottom:group(bottom),web:group(web)}
  for(const [key,g] of Object.entries(guides))g.name=key+' guide'
  for(const [g,y,sign] of [[guides.top,H,1],[guides.bottom,0,-1]]){
    box(g,yellow,2*gap,.106,.04,0,y,W+.177)
    for(const side of signs){
      const pointer=arrow(g,cyan,1.03,.075)
      pointer.rotation.z=side*sign*Math.PI/2
      pointer.position.set(side*(sign===1?1.37:.34),y+sign*.47,W+.19)
    }
  }
  const triangle=[[0,0,W+.17],[gap,0,W+.17],[gap,H,W+.17]]
  for(let i=0;i<3;i++){
    bar(guides.web,yellow,.051,triangle[i],triangle[(i+1)%3])
    cyl(guides.web,cyan,.106,.068,...triangle[i],16)
  }
  const interval=.65
  function update(t=0,id){
    move(4.343*Math.sin(Math.PI*t/(8*interval)))
    for(const key in guides)guides[key].visible=id===key
    stringers.children[0].material=id==='deck'?cyan:deep
    floors.children[0].material=id==='deck'?yellow:deep
  }
  function view(id,aspect=1){
    if(id==='top'||id==='bottom')return {center:[0,H/2,0],span:7.2,yaw:0,pitch:0}
    if(id==='web')return {center:[.54,H*.49,.835],span:4.84,yaw:.02,pitch:.06}
    if(id==='deck')return {center:[0,-.15,0],span:5.12,yaw:-.46,pitch:-.87}
    return {center:[0,.302,0],span:Math.max(7.65,14.267/Math.max(1,aspect)),yaw:-.663,pitch:.347}
  }
  update()
  return {root,targets:{top,bottom,web,deck},update,view,interval}
}
