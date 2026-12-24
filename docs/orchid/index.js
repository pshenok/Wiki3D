import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const sepals=part('sepals',[.174,2.151,-.14]),petals=part('petals',[-2.141,.708,.516])
  const lip=part('lip',[.416,-.976,1.184]),column=part('column',[.031,.029,.894])
  const white=0xfff2ee,pearl=0xf0b8d8,plum=0x922658,magenta=0xb61063,blush=0xe974a7,gold=0xffc22b
  // A flower viewed along its axis. The three sepals lie behind the petals.
  for(const [angle,len,width,isPetal]of [[0,2.412,1.12,false],[-2.271,2.481,.961,false],[2.271,2.481,.961,false],
      [1.292,2.941,1.409,true],[-1.292,2.941,1.409,true]]){
    const parent=isPetal?petals:sepals
    const blade=(t,v,d=0)=>{
      const w=width*sin(PI*t)**(isPetal?.486:.637)*(.406+1.013*t)
      const r=len*t+.029*w*sin(14.4*v)
      const h=w*v+.031*w*cos(11.54*t+angle)
      const curl=.249*(v*v+.096*sin(19*v))*sin(PI*t)
      const z=isPetal?.619*sin(PI*t*.871)+.232*t:-.35*t+.068*sin(PI*t)
      return [r*sin(angle)+h*cos(angle),r*cos(angle)-h*sin(angle),z+curl+.126*cos(12.57*t+angle)*t+d]
    }
    sheet(parent,50,27,(t,u)=>blade(t,u*2-1),isPetal?white:pearl)
    for(const s of [-1,1])tube(parent,points(54,t=>blade(t,s,.007)),.019,blush,54,5)
    for(let j=-4;j<=4;j++){
      const strand=t=>blade(t,.177*j*(.411+.59*t),.007)
      tube(parent,points(27,strand),t=>.012-.007*t,isPetal?pearl:blush,29,5)
      if(j%2)for(let i=0;i<9;i++){
        const u=.127+i*.059+.019*cos(j*2.416+i*4.39),v=.207*j+.113*sin(i*2.862)
        const q=oval(parent,blade(u,v,.011),[.053-.016*u,.032,.022],j>0?blush:plum,9)
        q.rotation.z=.5*PI-angle
      }
    }
  }
  const apron=(u,v,d=0)=>{
    const r=.627*sin(u*PI)**.462*(1+.424*cos(2.21*PI*u))+.056
    return [r*v,-.153-1.317*u+.324*(1-v*v)*u**4,.246+1.287*u+.515*sin(PI*u)+.193*v*v+d]
  }
  sheet(lip,54,24,(t,v)=>apron(t,2*v-1),magenta)
  for(const s of [-1,1]){
    tube(lip,points(57,t=>apron(t,s,.009)),.031,blush,51,6)
    tube(lip,points(44,t=>apron(t*.819,.364*s,.013)),t=>.055-.044*t,gold,38,6)
    const horn=points(48,t=>[s*(.369+.296*t+.107*sin(t*PI*2)),-1.321+.362*t,1.618+.486*t])
    tube(lip,[apron(.891,s),...horn],t=>.062-.048*t,magenta,58,7)
    const cup=(t,v)=>{
      const r=sin(PI*t)**.623
      return [s*(.133+.563*t+.094*r*v),-.439+.586*t+.27*v*r,.657+.438*t-.13*v*v]
    }
    sheet(lip,31,21,(t,v)=>cup(t,v*2-1),0xd51b61)
    for(let j=0;j<10;j++)oval(lip,cup(.244+.067*j,.32*cos(j*3)),.039,white,9)
  }
  tube(column,[[0,.052,-.248],[0,.167,.173],[0,.211,.591],[0,.124,.889]],t=>.211+.072*t,white,22,17)
  oval(column,[0,.087,.918],[.265,.181,.093],pearl,23)
  for(let s of [-1,1])oval(column,[s*.097,.061,1.009],[.081,.079,.036],gold,14)
  for(const g of [sepals,petals,lip,column])batch(g)
  function update(t=0,id=''){
    show(id,id==='lip'?['column']:[])
    root.rotation.y=.142*sin(.713*t)
    root.rotation.z=.054*cos(.781*t)
  }
  const frames={sepals:[0,.102,0,6.345,.236,.076],lip:[0,-.564,1.043,2.719,.542,.336],
    column:[0,.124,.371,1.75,.679,.031],petals:[0,.416,.392,7.32,.218,.084]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.218,.514,7.304/Math.min(1.172,Math.max(1,aspect)),.084,.086])
  update()
  return {root,targets,update,view}
}
