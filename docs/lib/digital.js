// Reusable indicator and circuit parts. All labels are mesh geometry.
import {T,bar,box,group,metal,mesh,path,bead,tau,ink,sky,aqua,gold,coral,grape,mint} from './forms.js'
import {cyl} from '../gears/parts.js'
import {exhibit} from './exhibit.js'
export {T,bar,box,group,metal,mesh,path,bead,tau,ink,sky,aqua,gold,coral,grape,mint,cyl}
export const board=metal(0x145865), casework=metal(0x253854), graphite=metal(0x101827)
export const brass=metal(0xffb849),nickel=metal(0xb3c6dd),light=ink(0x73fff0),dim=metal(0x3d4958)
export function circuit(width,height,interval=1.5,yaw=.27,pitch=.28){
  const w=exhibit([0,0,0,width+.84,height+.96,yaw,pitch])
  w.interval=interval
  box(w.root,casework,width,.999*height,.26,0,0,-.36)
  box(w.root,board,width,height,.11,0,0,-.185)
  for(const x of [-1,1])for(const y of [-1,1]){
    const a=x*(width*.5-.22),b=y*(height*.5-.22)
    cyl(w.root,brass,.102,.04,a,b,-.12,16)
    cyl(w.root,graphite,.051,.042,a,b,-.11,8)
  }
  return w
}
export function lead(g,pts,m=brass,r=.024,z=-.061){
  for(let i=0;i<pts.length-1;i++)bar(g,m,r,[...pts[i],z],[...pts[i+1],z],8)
  for(const [x,y] of pts)bead(g,m,r*1.24,x,y,z,8)
}
export function chip(g,x,y,w,h,tint=casework){
  box(g,graphite,w,h,.277,x,y,.063)
  box(g,tint,w-.121,h-.121,.083,x,y,.238)
  for(let i=0,n=Math.ceil(h/.24);i<n;i++)for(const s of [-1,1]){
    box(g,nickel,.22,.084,.096,x+s*w/2,y+(i-(n-1)/2)*h/n,-.021)
  }
}
const digits=['012345','12','01643','01236','5612','05623','056432','012','0123456','012356']
export function numeral(p,x,y,z,s=1,on=light,off=dim){
  const g=group(p,null,x,y,z)
  const segments=[[0,.75],[.4,.37],[.4,-.37],[0,-.75],[-.4,-.37],[-.4,.37],[0,0]].map(([a,b])=>{
    const m=box(g,on,.661,.107,.063,a,b,0)
    if(a)m.rotation.z=Math.PI/2
    return m
  })
  g.scale.setScalar(s)
  return v=>segments.forEach((m,i)=>{m.material=digits[v]?.includes(i)?on:off})
}
export function lamp(p,x,y,on=light,r=.15,z=.19){
  cyl(p,graphite,r*1.37,.24,x,y,z-.126,22)
  cyl(p,brass,r*1.17,.044,x,y,z-.043,22)
  const dot=bead(p,on,r,x,y,z,20)
  dot.scale.z=.59
  return yes=>dot.material=yes?on:dim
}
export const smooth=v=>v*v*(3-2*v)

