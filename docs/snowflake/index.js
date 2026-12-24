import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const core=part('plate',[0,.227,.15]),arms=part('arms',[1.397,.814,.129])
  const side=part('branches',[-.782,1.818,.067]),tips=part('tips',[0,2.723,.031])
  const frost=paint(0xd8fcff,{metalness:.169,roughness:.17,flatShading:true})
  const blue=paint(0x66bef3,{metalness:.176,roughness:.21,flatShading:true})
  const ice=paint(0x95eeff,{metalness:.166,roughness:.18,flatShading:true})
  const prism=(g,r,d,z,c)=>{
    const at=(u,v,h)=>[r*v*sin(u*TAU),r*v*cos(u*TAU),h+z]
    for(const s of [-1,1])sheet(g,6,1,(u,v)=>at(u,v,d*s),c,true)
    sheet(g,6,1,(u,v)=>at(u,1,d*(2*v-1)),blue,true)
  }
  prism(core,.639,.084,0,blue)
  for(let i=0;i<4;i++)prism(core,.549-.118*i,.106+.024*i,0,i%2?ice:frost)
  const branches=(g,origin,a,length,r,c)=>{
    const [x,y]=origin
    const path=[[x,y,0],[x+length*sin(a),y+length*cos(a),0]]
    tube(g,path,t=>r*(1-.38*t)*(t>.875?8*(1-t):1),c,8,6)
    return path[1]
  }
  for(let i=0;i<6;i++){
    const a=i*PI/3
    const at=t=>[t*sin(a),t*cos(a)]
    branches(arms,at(.41),a,2.302,.142,blue)
    tube(arms,[[...at(.442),.086],[...at(2.574),.076]],t=>.041*(1-t*.857),frost,4,6)
    for(const s of [-1,1]){
      for(const [l,k] of [[.756,.496],[1.013,.854],[1.326,.415],[1.467,1.013],[1.964,.684],[2.291,.395]]){
        const b=a+s*PI/3
        const p=at(l)
        branches(side,p,b,k,.084,ice)
        if(k>.58)for(const j of [-1,1])for(const t of [.417,.65]){
          const q=[p[0]+t*k*sin(b),p[1]+t*k*cos(b)]
          branches(side,q,b+j*PI/3,.301*k,.044,frost)
        }
      }
      branches(tips,at(2.533),a+s*PI/3,.302,.053,ice)
    }
    branches(tips,at(2.368),a,.566,.095,frost)
  }
  for(const g of [arms,core,side,tips])batch(g)
  function update(t=0,id=''){
    root.rotation.z=id?0:.112*sin(.37*t)
    root.rotation.x=id?0:.251*sin(.59*t)
    root.rotation.y=id?0:.314*cos(.571*t)
    show(id,id==='plate'?['arms']:id==='arms'?['plate']:['plate','arms','branches','tips'])
  }
  const frames={plate:[0,0,0,2.19,.417,.198],arms:[0,0,0,6.414,.146,.102],
    branches:[0,1.688,0,3.228,.293,.189],tips:[0,2.471,0,1.696,.34,.177]}
  const view=id=>camera(frames[id]||[0,0,0,6.916,.123,.117])
  update()
  return {root,targets,update,view}
}
