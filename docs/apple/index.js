import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const skin=part('peel',[-1.946,.264,1.262]),tissue=part('flesh',[2.701,-.455,.123])
  const core=part('core',[1.55,-.638,.096]),seeds=part('seeds',[2.12,-.32,.012]),stalk=part('stem',[-1.763,1.969,.23])
  const cream=0xffefbd,honey=0xeab45a,red=0xd31e16,lime=0x83bd2b,umber=0x5a2413
  const halves=[]
  function newHalf(g,s){
    const m=group(g,[s*1.773,-.46,.016])
    halves.push({m,s})
    return m
  }
  for(const s of [-1,1]){
    const up=s===-1
    const outer=newHalf(skin,s),flesh=newHalf(tissue,s),heart=newHalf(core,s),pips=newHalf(seeds,s)
    const surface=(t,a,off=0)=>{
      const v=t*PI*.5
      const r=(1.539*(1+.029*sin(a*5)*(.52+t))*cos(v)*(1+.118*sin(v)*(up?1:-.51)))+off
      const y=(up?1:-1)*sin(v)*(1.492+.173*cos(5*a)*sin(v)**2*cos(v)-.532*t**9)
      return [r*cos(a),y,r*sin(a)]
    }
    sheet(outer,123,46,(u,v)=>surface(v,u*TAU),red,true)
    for(let j=0;j<52;j++){
      const a=j*2.399
      const line=points(27,t=>surface(.011+.742*t+.054*sin(j*13)*t,a+.039*sin(t*4.14),.003))
      tube(outer,line,t=>.011*sin(t*PI),j%2?0xff5230:0xb22115,24,5)
    }
    for(let j=0;j<121;j++){
      const a=j*2.398,t=.066+.733*((j*17)%83)/83
      oval(outer,surface(t,a,.002),.011+.008*t,0xffad54,6)
    }
    sheet(flesh,93,10,(u,v)=>{
      const [x,,z]=surface(0,u*TAU,-.047)
      return [x*v,s*.014,z*v]
    },cream,true)
    for(let i=0;i<5;i++){
      const a=TAU*i/5+.218
      const point=(u,r,y)=>[r*cos(a)-u*sin(a),y*s,r*sin(a)+u*cos(a)]
      const chamber=(u,v)=>point(.167*sin(u)*v,.352+.26*cos(u)*v,.033)
      sheet(heart,37,4,(u,v)=>chamber(TAU*u,v),0xc37a33,true)
      rim(heart,a=>chamber(a,1),.022,honey)
      for(const k of [-1,1]){
        const p=point(k*.324,.655,.023)
        tube(heart,[point(k*.137,.162,.025),point(k*.287,.523,.023),p,point(k*.171,.771,.023)],.015,honey,19,6)
      }
      const pip=oval(pips,point(.008,.386,.061),[.174,.067,.082],umber,16)
      pip.rotation.y=-a
      oval(pips,point(.006,.248,.053),[.047,.049,.054],0x946136,12)
    }
    for(const g of [outer,heart,pips])batch(g)
  }
  const twig=newHalf(stalk,-1)
  tube(twig,[[.026,.925,.03],[.041,1.531,-.012],[-.037,1.946,.018],[.318,2.574,0]],t=>.121-.051*t,0x71462a,28,11)
  const blade=(u,v)=>{
    const w=sin(PI*u)**.694
    return [.041+1.535*u,1.991+.421*u+.196*w+.338*v*w,.106*u+.143*sin(PI*u)+.139*v*w-.127*v*v*w]
  }
  sheet(twig,51,16,(u,v)=>blade(u,2*v-1),0x539b1e)
  tube(twig,points(32,t=>blade(t,0)),t=>.026-.019*t,lime,31,7)
  for(const k of [-1,1])for(let j=0;j<7;j++)tube(twig,points(11,t=>blade(.052+.111*j+.189*t,t*k)),.009,lime,11,6)
  function update(t=0,id=''){
    show(id,id==='peel'?['stem']:id==='core'||id==='seeds'?['core','seeds','flesh']:id==='stem'?['peel']:id==='flesh'?['peel','core','seeds']:[])
    const near=id==='core'||id==='seeds'||id==='flesh'
    for(const {m,s} of halves){
      m.visible=near?s===1:id==='peel'||id==='stem'?s===-1:true
      m.rotation.x=s===1?1.107+.086*sin(.921*t):.113
      m.rotation.z=s===1?0:.114
    }
  }
  const frames={peel:[-1.825,.494,0,4.644,-.296,.42],stem:[-1.306,1.432,0,2.738,.21,.144],
    core:[1.772,-.46,0,2.419,.027,.48],seeds:[1.772,-.46,.02,1.656,-.195,.61],flesh:[1.772,-.524,-.149,3.989,.381,.369]}
  const view=(id,aspect=1)=>camera(frames[id]||[-.01,.018,-.106,8.241/Math.min(1.424,Math.max(1,aspect)),.293,.347])
  update()
  return {root,targets,update,view}
}
