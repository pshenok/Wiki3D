import {metal,group,box,bar,path,bead,ink,tau} from './forms.js'
import {cyl,brass,steel,dark,copper} from '../gears/parts.js'
const {cos,sin}=Math
export const red=metal(0xf44a38),blue=metal(0x2574df),white=metal(0xecf2ea),teal=metal(0x10c8bd),amber=ink(0xffc441)

export function wire(p,points,m=steel,r=.047){
  points.forEach((v,i)=>{
    if(i)bar(p,m,r,points[i-1],v)
    if(i&&i<points.length-1)bead(p,m,r,...v,12)
  })
}
export function winding(p,r,h,n,m=copper,gauge=.066){
  const at=u=>[r*cos(tau*n*u),h*(u-.5),r*sin(tau*n*u)]
  path(p,m,at,gauge,n*24)
  return [at(0),at(1)]
}
export function scale(p,r,arc=.93,n=20){
  const point=(a,k)=>[k*sin(a),k*cos(a),0]
  path(p,steel,u=>point(arc*(2*u-1),r),.025)
  for(let i=0;i<=n;i++){
    const a=arc*(2*i/n-1)
    bar(p,i===n/2?brass:steel,i%5?.017:.034,point(a,r),point(a,r-(i%5?.115:.24)))
  }
}
export function pointer(p,r){
  const g=group(p)
  cyl(g,red,.074,r,0,r/2,.1,12,'y',.011)
  cyl(g,brass,.17,.23,0,0,.1)
  cyl(g,dark,.095,.25,0,0,.1)
  return g
}
export function sign(p,x,y,z,plus,m=white){
  box(p,m,.265,.055,.041,x,y,z)
  if(plus)box(p,m,.055,.265,.041,x,y,z)
}
export function resistor(p,x,y,angle=0,colors=[red,red,metal(0x633125)]){
  const g=group(p,null,x,y,.18)
  g.rotation.z=angle
  cyl(g,steel,.044,2.1,0,0,0,12,'x')
  const body=metal(0xffdeae)
  cyl(g,body,.202,1.22,0,0,0,32,'x')
  for(const s of [-1,1])cyl(g,body,.24,.24,s*.54,0,0,32,'x')
  ;[...colors,brass].forEach((m,i)=>cyl(g,m,i===0||i===3?.247:.209,.084,[-.49,-.21,.046,.49][i],0,0,32,'x'))
  return g
}

export function trace(p,x,y,width,height,f,m=teal,n=96,z=.34){
  const at=u=>[x+width*u,y+height*f(u),z]
  path(p,m,at,.038,n)
  const dot=bead(p,amber,.108)
  return u=>dot.position.set(...at(u))
}
