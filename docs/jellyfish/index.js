import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,oval,tube,rim,sheet,paint,batch,show,camera}=scene()
  const bell=part('bell',[-1.16,1.78,1.083])
  const canals=part('canals',[1.60,1.04,1.58])
  const arms=part('arms',[-.53,-1.37,.57])
  const threads=part('tentacles',[1.855,-1.928,.31])
  const glow=(c,e)=>paint(c,{emissive:c,emissiveIntensity:e,roughness:.22})
  const lilac=glow(0xbd7bfc,.46),blue=glow(0x72e6ff,.54),pink=glow(0xfe83c2,.41)
  const dome=(a,t)=>{
    const r=2.48*sin(PI*.54*t)*(1-.024*t*cos(16*a))
    return [r*sin(a),1.91*cos(PI*.5*t)+.107*t**4*cos(16*a),r*cos(a)]
  }
  sheet(bell,113,23,(u,v)=>dome(u*TAU,v),paint(0x9766ff,{transparent:true,opacity:.41,depthWrite:false,roughness:.16}),true)
  rim(bell,a=>dome(a,1),.056,lilac,126)
  rim(canals,a=>dome(a,.956),.035,blue,118)
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    tube(canals,points(32,t=>dome(a,.05+t*.905)),.024,i%2?lilac:blue,31,6)
    for(const s of [-1,1])
      tube(canals,points(14,t=>dome(a+s*.161*t,.54+.412*t)),.011,lilac,14,5)
  }
  oval(canals,[0,1.429,0],[.866,.476,.859],pink,26)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    const line=t=>{
      const b=a+.89*t+.126*sin(t*9)
      const r=.296+.528*t+.14*sin(t*8+a)
      return [r*sin(b),1.442-t*3.68,r*cos(b)]
    }
    tube(arms,points(38,line),t=>.184-.145*t,pink,51,8)
    const frill=(t,v)=>{
      const [x,y,z]=line(t),b=a+t*1.43+.31*sin(29*t)
      const r=(.429+.102*sin(38*t+a))*v*sin(PI*t)**.46
      return [x+r*sin(b),y+.056*sin(53*t)*v,z+r*cos(b)]
    }
    sheet(arms,61,5,(t,v)=>frill(t,v*2-1),lilac)
    for(const s of [-1,1])tube(arms,points(84,t=>frill(t,s)),.022,pink,88,5)
  }
  for(const g of [bell,arms,canals])batch(g)
  const fringe=[]
  for(let j=0;j<32;j++){
    const a=TAU*j/32,[x,y,z]=dome(a,1)
    const o=group(threads,[x,y,z])
    const len=2.09+1.27*(.5+.5*cos(j*5.19))
    const path=points(42,t=>{
      const u=-.445*t+.17*sin(11*t+j)*t
      return [u*sin(a)+.158*sin(12*t)*t,-len*t,u*cos(a)]
    })
    tube(o,path,t=>.033-.025*t,j%2?blue:lilac,39,5)
    fringe.push(o)
  }
  const frames={bell:[0,.91,0,6.94,.13,.509],canals:[0,.88,0,6.72,.23,1.145],arms:[0,-.38,0,4.91,.243,.16],tentacles:[0,-1.546,0,7.21,.17,.195]}
  function update(t=0,id=''){
    show(id)
    const q=.5+.5*sin(t*2.65)
    for(const g of [bell,canals,threads])g.scale.set(1-.148*q,1+.158*q,1-.148*q)
    fringe.forEach((m,i)=>m.rotation.z=.092*cos(t*2.65+i*.24))
    arms.rotation.y=.169*sin(t*1.37)
    root.rotation.z=.074*sin(t*1.20)
    root.position.y=.784+.141*sin(t*2.65-.931)
  }
  function view(id){
    const cf=camera(frames[id]||[0,.071,0,7.88,-.213,.266])
    if(id)cf.center[1]+=.784
    return cf
  }
  update()
  return {root,targets,update,view}
}
