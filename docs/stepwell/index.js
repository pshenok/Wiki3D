import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),stairs=group(root,[1.927,0.044,0.649]),water=group(root,[0.089,-0.817,-0.367]),pavilion=group(root,[0,1.142,-2.25])
  const stone=paint(0xdfb178,.112,.65),sand=paint(0xffda9f,.14,.641),brick=paint(0xb15d37,.117,.643),wood=paint(0x743620,.147,.53)

  const earth=paint(0xab673d,.14,.681),limestone=paint(0xe3a563,.157,.621)
  const gap=.352,H=.409,base=-1.585,back=2.183,Z=.416
  box(stairs,brick,6.143,.201,6.146,0,base-.093,.419)
  function tier(side,angle,j){
    const d=.903+j*gap,high=base+j*H
    const edge=group(stairs,null,0,0,Z)
    edge.rotation.y=angle
    const start=side>0?-d:side<0?-back:-d
    const end=side<0?d:side>0?back:d
    const runs=2*Math.max(1,Math.round((end-start)/1.634))
    const w=(end-start)/(runs*6)
    box(edge,earth,end-start,j*H+.028,.241,(start+end)/2,base+(j*H-.028)/2,d+.119)
    for(let i=0;i<runs*6;i++){
      const step=Math.abs((i%12)-5.5)+.5,h=step*H/6
      box(edge,j%2?stone:limestone,w-.004,h,.242,start+(i+.5)*w,high+h/2,d+.121)
    }
    const ext=side?gap:gap*2,x=(start+end-side*gap)/2
    box(edge,brick,end-start+ext,(j+1)*H,gap-.239,x,base+(j+1)*H/2,d+.295)
    box(edge,sand,end-start+ext,.044,.136,x,high+H,d+.295)
  }
  for(let i=0;i<6;i++){
    tier(0,0,i)
    tier(1,Math.PI/2,i)
    tier(-1,-Math.PI/2,i)
  }
  box(pavilion,earth,6.012,1.416,.794,0,-.873,-2.157)
  box(pavilion,wood,5.988,2.682,.217,0,1.078,-2.471)
  for(let j=0;j<3;j++){
    const y=j*.786-.169
    box(pavilion,stone,6.065,.124,.963,0,y,-2.119)
    for(let i=0;i<9;i++){
      const x=(i-4)*.712
      box(pavilion,limestone,.143,.729,.332,x,y+.371,-1.899)
      box(pavilion,sand,.251,.129,.434,x,y+.667,-1.899)
      if(i<8)mesh(pavilion,stone,new T.TorusGeometry(.286,.059,6,12,Math.PI),x+.356,y+.401,-1.88)
    }
    box(pavilion,brick,1.573,.146,1.371,0,y,-2.031)
    for(const s of [-1,1])box(pavilion,sand,.136,.747,.183,s*.61,y+.401,-1.512)
  }
  box(pavilion,sand,6.158,.169,1.231,0,2.236,-2.101)
  for(const x of [-2.339,0,2.339])box(pavilion,brick,1.028,.143,1.146,x,2.383,-2.139)
  for(let j=0;j<6;j++){
    box(stairs,earth,6.052,.092,.036,0,base+.189+H*j,3.433)
    for(const s of [-1,1])box(stairs,earth,.036,.092,5.196,s*3.015,base+.189+H*j,.836)
  }
  const basin=box(water,teal,1,1,1,0,0,0)
  function update(t=0){
    const h=.624+.479*Math.sin(t*.968),r=.934+h*gap/H
    basin.position.set(0,base+h/2,Z+(r-back)/2)
    basin.scale.set(r*2,h,r+back)
    water.userData.anchor=[.089,base+h,-.367]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0.077,0.03,10.954,0.754,0.879,1.078],
      stairs:[0.822,0.342,0.817,6.218,-0.487,0.859],
      water:[0,-0.626,-0.166,5.521,0.165,1.266],
      pavilion:[0,0.984,-1.943,7.362,0.407,0.269,1.582]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{stairs,water,pavilion},update,view}
}
