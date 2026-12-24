import {collection,metal,frosted,mesh,bar,T,bead,path,tau,aqua,sky,coral,gold} from '../lib/forms.js'
export function create(){
  return collection([
    ['cylinder',sky,new T.CylinderGeometry(.81,.81,1.85,54),()=>.81,u=>1.85*(u-.5)],
    ['cone',gold,new T.ConeGeometry(.97,2.1,54),u=>.97*(1-u),u=>2.1*(u-.5)],
    ['sphere',aqua,new T.SphereGeometry(1.07,50,32),u=>1.07*Math.sin(Math.PI*u),u=>-1.07*Math.cos(Math.PI*u)],
    ['torus',coral,new T.TorusGeometry(.84,.41,30,58).rotateX(Math.PI/2),u=>.84+.41*Math.cos(tau*u),u=>.41*Math.sin(tau*u)]
  ],(g,color,shape,r,h)=>{
    mesh(g,frosted(color,.49),shape)
    const steel=metal(0xe8ffff), bright=metal(color)
    bar(g,steel,.019,[0,-1.31,0],[0,1.31,0])
    const edge=path(g,bright,u=>[r(u),h(u),0],.038,56)
    const tip=bead(g,steel,.082,0,0,0)
    for(const j of [.2,.5,.8]){
      path(g,bright,u=>[r(j)*Math.cos(tau*u),h(j),r(j)*Math.sin(tau*u)],.012,64,true)
    }
    g.rotation.x=.37
    return t=>{
      const a=t*.87-1.04,u=(1+Math.sin(.7*t))*.5
      edge.rotation.y=a
      tip.position.set(r(u)*Math.cos(a),h(u),-r(u)*Math.sin(a))
    }
  },3.05)
}
