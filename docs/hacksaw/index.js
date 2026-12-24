import {exhibit} from '../lib/exhibit.js'
import {group,box,bar,cyl,steel,light,dark,teal,brass} from '../gears/parts.js'
const {sin,cos,max}=Math
export function create(){
  const w=exhibit([0,0.26,0,9.19,5.36,0.38,0.3])
  const a=w.detail('bow',[.62,1.73,0],[.62,1.73,0,5,5,0.51,0.38])
  const b=w.detail('blade',[.4,.08,.1],[.4,.08,.1,4.7,4.7,0.51,0.38])
  const c=w.detail('vise',[.33,-.64,.7],[.33,-.64,.7,4,4,0.51,0.38])
  box(c,teal,6.9,.59,2.56,0,-1.44,0)
  box(c,dark,3.24,.35,2,.37,-1.01,0)
  for(const s of [-1,1]){
    box(c,steel,.49,.73,1.41,.38+s*.72,-.56,0)
    box(c,dark,.14,.34,1.46,.38+s*.54,-.338,0)
  }
  box(c,brass,.95,.89,3.56,.38,-.386,0)
  const frame=group(a)
  box(frame,teal,4.76,.36,.32,0,1.84,0)
  for(const s of [-1,1]){
    bar(frame,teal,.179,[1.83*s,1.84,0],[2.18*s,.22,0])
    cyl(frame,dark,.217,.34,2.18*s,.22,0)
    cyl(frame,brass,.106,.43,2.18*s,.22,0,6)
  }
  box(b,light,4.32,.204,.086,0,.199,0)
  for(let j=-25;j<=25;j++)box(b,steel,.083,.08,.093,j*.079,.104,0).rotation.z=.36
  box(c,dark,.68,2.4,.92,-2.94,-.02,-.17)
  box(c,steel,1.69,.42,.54,-2.57,1.29,-.21)
  box(frame,teal,1.65,.29,.34,-2.64,1.32,0)
  w.motion.push(t=>{
    const x=.38-.78*cos(2.73*t),y=.12*max(0,-sin(2.73*t))
    frame.position.set(x,y,0)
    b.position.copy(frame.position)
    b.userData.anchor=[0,.191,.04]
    a.userData.anchor=[x,1.87,.1]
  })
  return w
}
