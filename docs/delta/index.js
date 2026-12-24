import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const main=part('river',[.116,.081,-1.668]),branches=part('channels',[.981,.07,.672])
  const marsh=part('marsh',[-1.108,.183,.09]),plumes=part('plumes',[-.593,.017,2.137])
  // A trunk and four outlets. Neighboring banks delimit the marsh strips.
  const river=t=>.168*sin(TAU*t)
  const axis=(i,t)=>[
    [-.175-2.457*t+.114*sin(8*t),-.809+1.748*t],
    [-.066-.754*t+.225*sin(7*t),-.809+2.48*t],
    [.066+.994*t-.145*sin(5*t),-.809+2.192*t],
    [.169+2.199*t-.112*sin(7*t),-.809+1.534*t]
  ][i]
  const width=(i,t)=>(i===1?.153:.114)+.029*cos(5*t)+.018*cos(i+13*t)
  const point=(i,z)=>{
    const t=(z+.809)/(axis(i,1)[1]+.809)
    const [x]=axis(i,t)
    return [x,width(i,t)]
  }
  const ocean=group()
  const water=0x1689ac
  const side=(x,z,g,c)=>{
    sheet(g,1,1,(t,v)=>[x(t),-.481*v,z(t)],c)
  }
  for(const s of [-1,1]){
    side(t=>s*3.288,t=>5.867*t-2.613,ocean,0x155f80)
    side(t=>6.576*t-3.288,t=>s<0?-2.613:3.254,ocean,0x126e91)
  }
  for(const v of [0,1])sheet(ocean,3,3,(x,z)=>[x*6.576-3.288,-.481*v,z*5.867-2.613],v?0x155f80:water)
  // The green surfaces fall through a thin sandy margin into the water.
  function island(n,start,end,bounds){
    const bank=(t,u,level=1)=>{
      const z=start+(end-start)*t,[left,right]=bounds(z,t)
      const x=left+u*(right-left)
      const edge=Math.pow(Math.max(0,sin(PI*u)),.361)
      const toe=start< -2?1:Math.min(1,(1-t)*12)
      return [x,level*(.081+.087*edge+.021*sin(8*x+5*z)+.017*sin(13*z))*toe,z]
    }
    sheet(marsh,63,12,(t,u)=>bank(t,u),n%2?0x79af48:0x92b54c)
    for(const s of [0,1]){
      sheet(marsh,63,2,(t,v)=>bank(t,s,v),0xe5b970)
      tube(marsh,points(42,t=>bank(t,s,.964)),.016,0xf6d989,57,5)
    }
    sheet(marsh,14,1,(u,v)=>bank(0,u,v),0xb18855)
    for(let j=0;j<27;j++){
      const p=bank(.19+.581*((j*.38192)%1),.23+.54*((j*.6812)%1))
      const r=.034+.051*((j*.837)%1)
      oval(marsh,p,[r,r*1.206,r],j%3?0x337e4d:0x44934b,8)
    }
  }
  const outer=(s,t)=>s*(3.036-.147*t+.127*sin(13*t)+.072*sin(22*t))
  for(const s of [-1,1]){
    island(s,-2.613,-.809,(z,t)=>{
      const x=river(t)+s*(.273+.031*cos(11*t))
      return s<0?[outer(s,t),x]:[x,outer(s,t)]
    })
    const i=s<0?0:3
    island(i,-.809,axis(i,1)[1]-.057,(z,t)=>{
      const [x,w]=point(i,z),p=x+s*w
      const q=outer(s,1)*(1-t)+p*t+.174*s*sin(11*t)*(1-t)
      return s<0?[q,p]:[p,q]
    })
  }
  for(let i=0;i<3;i++){
    const end=Math.min(axis(i,1)[1],axis(i+1,1)[1])+.156
    island(i,-.435,end,(z,t)=>{
      const [x,w]=point(i,z),[x2,w2]=point(i+1,z)
      const mid=.5*(x+x2),width=Math.max(.003,(x2-x-w-w2)*.5)*Math.min(1,t**.487*2.63,(1-t)**.677*2.035)*(1+.105*sin(8*t+i*3)+.048*cos(29*t))
      return [mid-width,mid+width]
    })
  }
  const flow=[]
  function stream(g,at,width,count){
    sheet(g,67,1,(t,u)=>{
      const [x,z]=at(t)
      return [x+width(t)*(2*u-1),g===main?.029:.023,z]
    },g===main?0x4accd7:0x5ecfce)
    for(let j=0;j<count;j++)flow.push({particle:oval(g,[0,0,0],.031,0xd8ffff,8),at,offset:j/count})
  }
  stream(main,t=>[river(t),-2.613+1.804*t],t=>.318+.021*cos(t*11),10)
  for(let i=0;i<4;i++){
    stream(branches,t=>axis(i,t),t=>width(i,t)+.137*(1-t)**9,8)
    const [x,z]=axis(i,1),k=[-.328,-.113,.162,.486][i]
    const at=(t,u,layer)=>[x+k*t+u*((.166+.405*sin(PI*t*.778))*(1-.367*t))*(1-.192*layer),.004+.003*layer,z+t*(1.245-.139*layer)*(1-.516*u*u)+.091*sin(5*u+i*2.92)*t+.026*sin(11*u)*t]
    for(let j=0;j<4;j++)sheet(plumes,18,24,(t,u)=>at(t,2*u-1,j),[0x32a3b1,0x6db4ad,0xb4c595,0xe6c677][j])
  }
  for(const g of [ocean,marsh,plumes])batch(g)
  function update(t=0){
    for(const {particle,at,offset} of flow){
      const [x,z]=at((offset+t*.157)%1)
      particle.position.set(x,.054,z)
    }
  }
  const frames={river:[0,.031,-1.512,3.086,.337,1.037],channels:[0,.044,.395,5.839,.023,1.219],
    marsh:[-1.37,.057,.016,3.669,.274,.783],plumes:[.426,.026,1.866,4.147,-.324,1.154]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,-.079,.342,8.864/Math.max(1,Math.min(1.179,aspect)),.323,.972])
  update()
  return {root,targets,update,view}
}
