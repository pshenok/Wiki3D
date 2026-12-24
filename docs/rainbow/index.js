import {ink,bar,bead,tau,path,exhibit,trace} from '../lib/weather.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([-.32,-.25,0,8.9,7.58,.11,.13])
  const entry=w.detail('entry',[-2.31,1.69,0],[-1.91,1.46,0,4.47,3.89,.12,.23])
  const rear=w.detail('reflection',[2.1,.42,0],[1.21,.39,0,4.74,4.29,.22,.09])
  const exit=w.detail('spectrum',[-1.37,-2.64,0],[-1.41,-2.28,0,5.9,4.21,.18,.11])
  const radius=2.16
  bead(w.root,ink(0x42bbff,.105),radius,0,0,0,56)
  for(const k of [0,1,2])path(w.root,ink(0x65dcff,k===0?.88:.35),u=>[radius*cos(u*tau)*cos(k*PI/3),radius*sin(u*tau),radius*cos(u*tau)*sin(k*PI/3)],k===0?.028:.014,80,true)
  const a=59.4*PI/180
  const point=t=>[radius*cos(t),radius*sin(t),0]
  const start=point(PI-a)
  trace(w,entry,0xfffff1,u=>[-4.13+(4.13+start[0])*u,start[1],0])
  const colors=[0xff423b,0xff9524,0xffe03a,0x52ff6c,0x11dcf5,0x3e8aff,0xc365ff]
  colors.forEach((color,i)=>{
    // Dispersion is exaggerated to keep adjacent rays distinct.
    const refraction=Math.asin(sin(a)/(1.319+i*.0089))
    const arc=PI-2*refraction
    const x=point(PI-a-arc),y=point(PI-a-2*arc)
    const angle=PI+4*refraction-2*a
    const tip=[y[0]+3.71*cos(angle),y[1]+3.71*sin(angle),0]
    const m=ink(color)
    bar(rear,m,.021,start,x);bar(rear,m,.026,x,y)
    bar(exit,m,.038,y,tip)
    bead(exit,m,.068,...tip,10)
  })
  return w
}
