import {scene,V,TAU,points} from '../lib/organics.js'
const {sin,cos,PI}=Math
const gold=0xffb62c
export function create(){
  const {root,targets,part,oval,tube,sheet,batch}=scene()
  const pair=part('pair',[0.344,2.53,0.015])
  const wings=part('wings',[-2.118,1.17,0.14])
  const spin=part('spin',[-0.49,0,0])
  const russet=0xab3621,ochre=0xe8963c
  const fruit=(seed,wing,base,axis,side,depth)=>{
    const point=(u,v,z)=>base.clone().addScaledVector(axis,u).addScaledVector(side,v).addScaledVector(depth,z).toArray()
    oval(seed,base.toArray(),[.452,.378,.349],russet,22)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      tube(seed,points(12,u=>point(.408*cos(PI*u),.358*sin(PI*u)*cos(a),.339*sin(PI*u)*sin(a))),.037,ochre,15)
    }
    const web=(u,v,h=0)=>{
      const t=sin(PI*u)**.531
      return point(3.57*u,-.211*u+t*(v-.337)*(.416+1.131*u),.196*sin(PI*u*.48)+h+.27*v*t*u)
    }
    for(let i=0;i<5;i++){
      sheet(wing,58,4,(u,v)=>web(u,(i+v)/5),[0xbc4321,0xd85e21,0xe47221,0xe68d24,0xea9c27][i])
    }
    tube(wing,points(51,u=>web(u,0)),u=>.082-.046*u,russet,65)
    tube(wing,points(51,u=>web(u,1)),.031,gold,65)
    for(let i=0;i<12;i++){
      tube(wing,points(24,u=>web(.062+i*.054+u*(.739-.049*i),u**1.4,.009)),u=>.021-.012*u,i%2?0xffbb45:0xcd5721,32,5)
    }
  }
  tube(pair,[[0,2.654,.01],[.136,3.372,-.142],[.592,3.86,.04]],u=>.091-.031*u,0x577d17,28,9)
  for(const s of [-1,1]){
    fruit(pair,wings,V([s*.372,2.559,0]),V([s*.775,-.632,0]),V([-.632*s,-.775,0]),V([0,0,1]))
  }
  fruit(spin,spin,V([-.56,0,0]),V([.971,.239,0]),V([0,0,1]),V([-.239,.971,0]))
  for(const g of Object.values(targets))batch(g)
  function update(t=0){
    // Show one separated fruit in a frame following its descent.
    spin.position.y=-2.221
    spin.rotation.y=1.92*t-1.54
    phase=t
  }
  let phase=0
  const frames={
    pair:[0,2.59,0.064,3.823,3.42,0.198,0.321],
    wings:[-1.687,1.813,0.071,4.824,4.597,-0.518,0.457],
    spin:[0,-1.641,0,7.864,7.841,0,0.803]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.213,0,7.54,7.39,0.11,0.52]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
