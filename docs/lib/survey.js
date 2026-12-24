import {T,metal,bead,path,tau,box} from './forms.js'
import {globe} from '../jupiter/index.js'
import {exhibit} from './exhibit.js'

export const sand=metal(0xf3bd79),bed=metal(0x99644b),shale=metal(0x694e56)
export const sea=metal(0x197dae),grass=metal(0x88b65c),snow=metal(0xeff9ff)
const {sin,cos,sqrt}=Math
export function ball(g,m,x,y,z,a,b,c){
  const p=bead(g,m,1,x,y,z,24)
  p.scale.set(a,b,c)
  return p
}
export function rim(g,m,x,y,z,a,b,r=.05){
  return path(g,m,t=>[x+a*cos(t*tau),y,z+b*sin(t*tau)],r,54,true)
}
export function track(w,g,m,f,n=6,rate=.21,r=.03){
  path(g,m,f,r,68)
  for(let i=0;i<n;i++){
    const dot=bead(g,m,3*r,0,0,0,10)
    w.motion.push(t=>dot.position.set(...f((i/n+t*rate)%1)))
  }
}
// Vertical strips let the front face of a landscape expose the layer below.
export function terrain(g,start,end,height,base,depth,top=grass,soil=bed,n=54){
  const dx=(end-start)/n
  for(let i=0;i<n;i++){
    const x=start+(i+.5)*dx,y=height(x)
    box(g,soil,dx+.001,y-base,depth,x,(y+base)/2,0)
    box(g,top,dx+.002,.081,depth+.012,x,y,0)
  }
}
export function planet(g,r=.76){
  globe(g,r,(x,y,z)=>{
    const n=sin(5*x+7*y)+cos(8*z+5*x)+.45*sin(23*y+18*x)
    return [new T.Color(Math.abs(y)>.91?0xeaf3ff:n>.51?0x53b493:0x206ddb)]
  },58)
}
// Relief and markings are illustrations, not geographic coordinates.
export function rock(g,r,col,shape=()=>0){
  return globe(g,r,(x,y,z)=>{
    const n=sin(x*22+z*11)*cos(33*y+z*21)+.55*sin(74*x+55*y+22*z)
    let f=1+.16*n,h=.009*n
    for(let i=0;i<54;i++){
      const v=(i+.5)/27-1,a=i*2.397,s=sqrt(1-v*v)
      const q=((x-s*cos(a))**2+(y-v)**2+(z-s*sin(a))**2)/(.082+.04*sin(i*3.1))**2
      if(q<1.38){f*=q<1?.69:1.29;h+=q<1?-.031*(1-q):.014}
    }
    return [new T.Color(col).multiplyScalar(f),h+shape(x,y,z)]
  },128)
}
export function mid(pitch=.35,yaw=.37){
  return exhibit([0,0,0,9.72,6.85,yaw,pitch])
}
