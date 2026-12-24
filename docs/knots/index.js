import {collection,metal,path,bead,coral,aqua,gold,tau} from '../lib/forms.js'
const {sin,cos}=Math

export function create(){
  return collection([
    ['trefoil',2,3,aqua],['cinquefoil',2,5,coral],['eight',3,4,gold]
  ],(g,p,q,tint)=>{
    function at(u){
      const r=.88+.39*cos(tau*q*u),a=p*tau*u
      return [r*cos(a),r*sin(a),.39*sin(tau*q*u)]
    }
    path(g,metal(tint),at,.118,224,true)
    const tracer=bead(g,metal(0xf7fbff),.161,0,0,0,20)
    return t=>{
      tracer.position.set(...at((t%13)/13))
      g.rotation.set(.35+.31*sin(.45*t),.2,.07*t)
    }
  },3)
}
