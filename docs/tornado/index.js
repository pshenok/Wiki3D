import {box,metal,tau,paint,cyl,exhibit,cloud,random,field,trace} from '../lib/weather.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,2.11,0,6.8,6.22,.34,.19])
  field(w.root,2.8,0x879566)
  const base=w.detail('base',[1.37,4.18,0],[0,4.12,0,6.13,3.2,.06,-.13])
  const core=w.detail('funnel',[0,2.28,.55],[0,2.12,0,4.81,5.1,.35,.15])
  const dust=w.detail('debris',[-.89,.45,.47],[-.29,.7,0,4.39,2.6,.3,.21])
  cloud(base,0,3.95,0,2.43,.97,1.73,2,54)
  const center=u=>.315*sin(5*u-2)
  const at=(u,a,r=.0)=>[center(u)+r*cos(a),u*4.08,r*sin(a)]
  for(let i=0;i<38;i++){
    const h=i/38,r=.109+1.17*h**3.7
    const row=cyl(core,paint(i%4?0x7897af:0x99b1c7,.03,.63),r,.152,center(h),.072+4*h,0,20,'y',r+.023)
    row.rotation.x=.145
  }
  for(let j=0;j<3;j++)trace(w,core,0xcde5ff,u=>at(u,j*tau/3+22*u,.149+1.24*u**3.65),5,.51,.014)
  const seed=random()
  for(let i=0;i<62;i++){
    const r=.32+seed()*.93,h=seed()*.53+.1,a=tau*seed()
    const o=box(dust,metal([0x744427,0xd2a060,0xdac9b3][i%3]),.114,.064,.13)
    w.motion.push(t=>{o.position.set(...at(h/4,a+3.6*t,r));o.rotation.set(a,t*3,i+t)})
  }
  return w
}
