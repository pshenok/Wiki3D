import {T,model,mesh,bead,ink,paint,tau,path} from '../lib/forms.js'
const {cos,sin,min,max,PI}=Math
export function create(){
  const {root,targets,part}=model()
  const eye=part('eye',[0,.44,0]),wall=part('eyewall',[.84,1.67,-.14])
  const bands=part('rainbands',[-2.21,.75,1.07]),flow=part('inflow',[2.95,.29,.33])
  const water=paint(0x10689d,.29,.54), deep=paint(0x114769,.14,.46)
  mesh(root,deep,new T.CylinderGeometry(4.15,4.15,.34,92),0,-.56,0)
  mesh(root,water,new T.CylinderGeometry(4.15,4.15,.15,92),0,-.32,0)
  mesh(eye,ink(0x28bbd3),new T.CylinderGeometry(.545,.545,.024,46),0,-.235,0)
  const moving=[]
  let seed=713343
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  for(let i=0;i<90;i++){
    const a=rand()*tau,r=1.1+rand()*2.86
    const splash=bead(root,ink(0x48accc),.088,r*cos(a),-.239,r*sin(a),6)
    splash.scale.set(1.3,.08,.31)
    splash.rotation.y=-a+PI/2
  }
  const whites=[0x92c6de,0xbfe0ef,0xf2fbff].map(c=>paint(c,.036,.87))
  const puff=new T.IcosahedronGeometry(1,1)
  for(let j=0;j<51;j++){
    const a=tau*j/51,r=.782+.05*rand(),h=1.6+.36*rand()
    const tower=mesh(wall,whites[0],new T.CylinderGeometry(.333,.14,h,8),r*cos(a),.5*h-.19,r*sin(a))
    tower.rotateY(-a).rotateZ(-.119)
    for(let k=0;k<3;k++){
      const d=r+.14*k
      mesh(wall,whites[2-k%2],puff,d*cos(a),h-.23-.09*k,d*sin(a)).scale.set(.205,.289*rand()+.121,.209)
    }
  }
  for(let j=0;j<4;j++)for(let i=0;i<56;i++){
    const u=i/55,r=1.11+2.71*u,q=j*tau/4+2.52*(1-u)**1.56
    const d=r+.18*(rand()-.5),h=.66+.51*(1-u)+rand()*.17
    const size=(.138+.12*rand())*(1-.46*u)
    const cloud=mesh(bands,whites[rand()>.42?2:1],puff,d*cos(q),h,-d*sin(q))
    cloud.scale.set(size*1.38,size,size*1.52)
    if(i%2===0){
      const rain=mesh(bands,ink(0xa7e6ff,.64),new T.CylinderGeometry(.011,.011,.27,5))
      moving.push(t=>rain.position.set(r*cos(q),h-.23-((i/11+t*1.27)%1)*(h-.19),-r*sin(q)))
    }
  }
  for(let j=0;j<3;j++){
    const at=u=>{
      const r=3.97-2.92*u,q=j*tau/3+u*2.48
      return [r*cos(q),.12+.11*u,-r*sin(q)]
    }
    path(flow,ink(0xffc157,.94),at,.017,54)
    for(let k=0;k<4;k++){
      const dot=bead(flow,ink(0xffe28c),.063,0,0,0,8)
      moving.push(t=>dot.position.set(...at((t*.26+k*.25)%1)))
    }
  }
  for(let i=0;i<17;i++){
    const sink=bead(eye,ink(0x45eff8),.047,.24*cos(i*2.4),0,.24*sin(i*2.4),8)
    moving.push(t=>sink.position.y=1.94-2.04*((t*.33+i/17)%1))
  }
  function update(t=0,id=''){
    wall.rotation.y=t*.26
    bands.rotation.y=t*.136
    bands.visible=id!=='inflow'
    for(const fn of moving)fn(t)
  }
  function view(id,aspect=1){
    if(id==='eye')return {center:[0,1.27,0],span:3.75,yaw:.2,pitch:1.42}
    if(id==='rainbands')return {center:[0,.87,0],span:8.86,yaw:bands.rotation.y,pitch:1.35}
    if(id==='eyewall')return {center:[0,1.14,0],span:4.88,yaw:.34,pitch:.48}
    return {center:[0,.46,0],span:9.36/min(1.15,max(1,aspect)),yaw:-.46,pitch:id==='inflow'?1.25:.86}
  }
  update()
  return {root,targets,update,view}
}
