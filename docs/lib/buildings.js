// Construction kit for the architectural studies. Y is up, +Z faces the visitor.
import {T,model,metal,bar,box,mesh,bead,group,tau,path,surface} from './forms.js'
import {cyl,plate} from '../gears/parts.js'
export {T,metal,bar,box,mesh,bead,group,tau,path,surface}
export const {sin,cos,PI}=Math
export const stone=metal(0xe7cda2), ivory=metal(0xffe9c4), trim=metal(0xc99b65),
  warm=metal(0xbe5734), bronze=metal(0xffb64b), dark=metal(0x644232), tile=metal(0x27626e),
  slate=metal(0x304861), water=metal(0x33c2d9), jade=metal(0x6da963), moss=metal(0x386f58)
export function round(p,m,r,h,x,y,z,top=r,n=48){
  return cyl(p,m,r,h,x,y,z,n,'y',top)
}
export function poly(p,m,points,d,x=0,y=0,z=0){
  const s=new T.Shape(points.map(q=>new T.Vector2(...q)))
  return plate(p,m,s,d,x,y,z,0)
}
export function ring(p,m,r,y,gauge=.045,start=0,end=tau){
  return path(p,m,u=>[r*sin(start+u*(end-start)),y,r*cos(start+u*(end-start))],gauge,72,end-start===tau)
}
export function onCircle(p,n,r,f,start=0,end=tau){
  for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n,b=group(p,null,r*sin(a),0,r*cos(a))
    b.rotation.y=a
    f(b,i,a)
  }
}
export function tree(p,x,z,s=1,y=0){
  const g=group(p,null,x,y,z)
  round(g,dark,.073,.62,0,.31,0,.05,8)
  round(g,moss,.33,.78,0,.78,0,.05,9)
  round(g,jade,.26,.69,0,1.1,0,.012,9)
  g.scale.setScalar(s)
}
export function steps(p,w,d,h=.17,n=3){
  for(let i=0;i<n;i++)box(p,i%2?trim:stone,w-i*.32,h,d-i*.32,0,(i+.5-n)*h,0)
}
export function column(p,x,y,z,h,r,m=ivory){
  box(p,trim,2.83*r,.1*h,2.83*r,x,y+.05*h,z)
  round(p,m,r,h*.79,x,y+.49*h,z,.86*r,16)
  round(p,trim,1.03*r,.084*h,x,y+.92*h,z,1.53*r,16)
  box(p,m,3.04*r,.046*h,3.04*r,x,y+.977*h,z)
}
export {exhibit} from './exhibit.js'
