import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const shell=part('shell',[-1.518,.614,.02]),walls=part('septa',[-.802,-.531,-.057])
  const tubePart=part('siphuncle',[.641,.406,0]),living=part('chamber',[.58,-1.325,-.68])
  const pearl=0xfff0cd,cream=0xffda82,brown=0xa53526,sky=0x5dcfda
  // A half-shell open along the symmetry plane. Neighboring turns meet at
  // a shared spiral radius when the width ratio is tanh(πk).
  const k=.173,w=Math.tanh(k*PI),angle=16.504,body=.853
  const level=(t,x,z)=>{
    const a=(t-1)*angle-.475,r=2.052*Math.exp(k*(a+.475))
    return [-.429+r*(1+w*x)*cos(a),.44+r*(1+w*x)*sin(a),w*r*z]
  }
  const surface=(t,u,shift=0)=>level(t,(1+shift)*cos(u*PI),-(1+shift)*sin(u*PI))
  const fill=(g,from,to,c)=>sheet(g,Math.ceil((to-from)*157),34,(t,u)=>surface(from+(to-from)*t,u),c)
  fill(shell,0,body,0xe8b886)
  fill(living,body,1,pearl)
  for(let i=0;i<59;i++){
    const t=i/59
    const band=(u,v)=>{
      const a=t+.006*(1+v)+.004*sin(PI*6*u)
      return surface(a,u,.012)
    }
    sheet(shell,24,4,band,brown)
  }
  for(let side of [0,1]){
    tube(shell,points(181,t=>surface(t,side)),t=>.009+.044*t,cream,176,8)
  }
  tube(shell,points(39,t=>surface(1,t)),.062,pearl,49,8)
  const wall=(t,u,v)=>{
    const b=u*PI,x=v*cos(b),z=-v*sin(b)
    return level(t-.00917*(1-x*x-z*z),x,z)
  }
  for(let j=0;j<=24;j++){
    const t=j*body/24
    sheet(walls,19,11,(u,v)=>wall(t,u,v),j%2?0xdd8668:0xc2643d)
    tube(walls,points(17,q=>level(t-.00917*(1-(2*q-1)**2),2*q-1,0)),.005+.032*t,pearl,19,7)
  }
  const line=points(137,t=>level(t*body,0,.007))
  tube(tubePart,line,t=>.011+.033*t,sky,133,12)
  const beads=[]
  for(let i=0;i<8;i++)beads.push(oval(tubePart,[0,0,0],.049,0xd0ffff,8))
  for(const g of [shell,walls,living])batch(g)
  function update(t=0,id=''){
    show(id,id==='shell'?['chamber']:id==='septa'?['shell','chamber']:id==='chamber'?['shell','septa']:['septa'])
    beads.forEach((m,i)=>{
      const u=(i/8+.069*t)%1
      m.position.set(...level(u*body,0,.023))
      m.scale.setScalar(.016+.052*u)
    })
    root.rotation.y=.174*sin(.87*t)
  }
  const frames={septa:[-.338,.176,0,4.311,.059,.23],siphuncle:[-.477,.254,-.083,3.817,-.108,-.273],chamber:[.465,-.709,0,4.591,.232,.342]}
  const view=id=>camera(frames[id]||[.011,.112,-.163,6.149,.389,.112])
  update()
  return {root,targets,update,view}
}
