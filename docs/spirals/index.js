import {collection,path,bead,ink,metal,tau,sky,coral,gold} from '../lib/forms.js'
const {cos,sin,exp}=Math
export function create(){
  const flat=r=>u=>[r(u)*cos(4*tau*u),r(u)*sin(4*tau*u),0]
  return collection([
    ['archimedean',sky,flat(u=>1.34*u)],
    ['logarithmic',coral,flat(u=>1.35*exp(3.1*(u-1)))],
    ['helix',gold,u=>[.84*cos(3*tau*u),2.26*(u-.5),.84*sin(3*tau*u)]]
  ],(p,c,f)=>{
    path(p,metal(c),f,.043,240)
    const b=bead(p,ink(0xfffbe7),.083)
    return t=>{
      b.position.fromArray(f((.88+.07*t)%1))
      p.rotation.y=.24*sin(.48*t)
      p.rotation.x=c===gold?.32:.06
    }
  },3.05)
}
