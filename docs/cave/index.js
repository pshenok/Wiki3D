import {T,model,mesh,box,bead,ink,paint,tau,surface} from '../lib/forms.js'
const {sin,cos,min,max,pow}=Math
export function create(){
  const {root,targets,part}=model()
  const top=part('stalactite',[-1.67,1.22,.39]),base=part('stalagmite',[-1.67,-1.19,.39])
  const shaft=part('column',[1.28,.22,.18]),water=part('drops',[-1.67,.01,.38])
  const stone=c=>new T.MeshStandardMaterial({color:c,roughness:.75,side:T.DoubleSide,flatShading:true})
  for(const side of [1,-1]){
    box(root,stone(0x584447),6.66,.32,2.94,0,2.55*side,0)
    box(root,stone(0x9c6b4d),6.66,.119,2.94,0,2.345*side,0)
    box(root,stone(0x754f3e),6.66,.218,2.94,0,2.18*side,0)
    for(let j=0;j<57;j++){
      const x=3.04*cos(11.02*j),z=1.154*sin(5.46*j),r=.08+.24*cos(j)**2
      const b=mesh(root,stone(j%2?0x92715b:0x986848),new T.IcosahedronGeometry(r,0),x,side*2.08,z)
      b.scale.set(1,.91,1.04)
    }
  }
  box(root,stone(0x302539),6.65,4.21,.144,0,0,-1.392)
  for(let j=0;j<27;j++){
    const x=-3.11+.24*j
    mesh(root,stone(j%3?0x493444:0x3a3143),new T.CylinderGeometry(.126+.21*cos(j)**2,.114+.15*sin(j)**2,4.22,7),x,0,-1.255)
  }
  function calcite(g,x,z,r,h,side,shade){
    const mat=stone(shade)
    mat.roughness=.46
    surface(g,mat,(u,v)=>{
      const a=tau*u
      const width=r*((g===shaft?.17:.046)+pow(1-v,side>0?1.23:.68))*(1+.154*sin(11*a+x+v)+.053*cos(43*v+4*a)+.087*sin(7*a+2*v))
      return [x+width*cos(a),side*(2.14-v*h),z+width*sin(a)]
    },28,18)
    bead(g,mat,.049*r,x,side*(2.14-h),z,9)
  }
  calcite(top,-1.67,.39,.481,1.78,1,0xffd58f)
  calcite(base,-1.67,.39,.563,1.46,-1,0xf5b45b)
  for(const side of [1,-1]){
    calcite(shaft,1.28,.18,.556,2.62,side,0xf0a155)
    for(let j=0;j<8;j++)calcite(shaft,1.28+.18*cos(j*tau/8),.18+.18*sin(j*tau/8),.183,1.62+.62*cos(j),side,j%2?0xf4b974:0xc87c42)
    for(let j=0;j<15;j++){
      const x=3.16*cos(11.9*j),z=-.72+.27*sin(12*j)
      calcite(side>0?top:base,x,z,.137+.147*sin(j)**2,.28+1.14*cos(j+.3*side)**2,side,j%2?0xde9560:0xae7859)
    }
  }
  const drop=bead(water,ink(0x5deaff),.068,-1.67,.36,.39,13)
  const lens=bead(water,paint(0x3dd2e6,.27,.22),.49,.04,-2.05,.61,22)
  lens.scale.set(1.84,.094,1)
  const splash=mesh(water,ink(0x6ae6ff),new T.TorusGeometry(.09,.013,5,18),-1.67,-.73,.39)
  splash.rotation.x=Math.PI/2
  function update(t=0){
    const u=(t*.83)%1
    drop.position.y=.32-1.06*u*u
    drop.scale.set(.91,1.17+.56*u,.91)
    splash.scale.setScalar(max(.005,min(1.18,u*9,1.78-u*7)))
  }
  function view(id,aspect=1){
    const [x,y,z,d]=({stalactite:[-1.67,1.13,.39,2.95],stalagmite:[-1.67,-1.3,.39,2.75],column:[1.28,0,.18,5.59],drops:[-1.67,-.21,.39,2.09]})[id]||[0,0,0,8.12/min(1.25,max(1,aspect))]
    return {center:[x,y,z],span:d,yaw:id?-.21:-.239,pitch:id?.079:.206}
  }
  update()
  return {root,targets,update,view}
}
