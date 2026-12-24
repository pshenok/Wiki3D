import * as T from '../lib/three.module.min.js'
import {group,paint,box,bead,trim,annulus,plate,light,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),source=group(root,[-2.98,-0.714,0.116]),shafts=group(root,[-1.538,0.956,0]),channel=group(root,[1.538,-0.872,0.077])
  const stone=paint(0xdfb178,.112,.65),sand=paint(0xffda9f,.14,.641),brick=paint(0xb15d37,.117,.643),wood=paint(0x743620,.147,.53),grass=paint(0x748c4a,.062,.841)

  const deep=paint(0x255b8f,.133),soil=paint(0xa2633e,.14,.74)
  const surface=x=>.422-.464*x,bed=x=>-.621-.083*x
  function layer(g,m,a,b,lo,hi,depth,z){
    const shape=new T.Shape()
    shape.moveTo(a,lo(a)).lineTo(b,lo(b)).lineTo(b,hi(b)).lineTo(a,hi(a)).closePath()
    plate(g,m,shape,depth,0,0,z,0)
  }
  layer(channel,soil,-3.679,3.979,()=>-1.721,x=>bed(x)-.143,1.876,-.801)
  layer(source,deep,-3.679,-1.914,x=>bed(x)-.491,x=>bed(x)-.143,.086,.156)
  for(let j=0;j<36;j++)bead(source,teal,.026,-3.577+1.512*((j*1.217)%1),-.682-.147*Math.sin(j*4.366),.216,7)
  const pits=[-3.028,-1.538,-.048,1.442]
  const edges=[-3.679,...pits,2.228]
  for(let j=1;j<edges.length;j++){
    const a=edges[j-1]+(j>1?.138:0),b=edges[j]-(j<edges.length-1?.138:0)
    layer(shafts,stone,a,b,x=>bed(x)+.193,surface,.337,-.051)
    layer(shafts,brick,a,b,x=>surface(x)-.073,surface,.054,.139)
  }
  layer(shafts,wood,-3.679,2.228,bed,surface,1.507,-.984)
  layer(shafts,sand,-3.679,2.228,surface,x=>surface(x)+.036,1.568,-.981)
  for(const x of pits){
    const cap=group(shafts,null,x,surface(x)+.06,-.043)
    cap.rotation.z=-.435
    const rim=group(cap)
    rim.rotation.x=-Math.PI/2
    annulus(rim,brick,.159,.344,.143,0,.011)
    trim(rim,stone,.296,.043,0,0,.083)
  }
  layer(channel,teal,-3.679,3.979,x=>bed(x)-.146,bed,.462,-.029)
  layer(channel,grass,2.226,3.979,x=>bed(x)-.168,x=>bed(x)+.047,1.464,-.987)
  for(let i=0;i<4;i++){
    const x=2.479+i*.38
    box(channel,stone,.044,.099,1.354,x,bed(x)+.031,-.969)
    for(let j=0;j<5;j++)bead(channel,grass,.122,x+.17,bed(x)+.048,-.462-j*.251,9)
  }
  const drops=Array.from({length:19},()=>bead(channel,light,.043,0,0,.224,8))
  function update(t=0){
    drops.forEach((p,i)=>{
      const x=-3.089+(i*.363+t*1.079)%6.919
      p.position.set(x,bed(x)-.059,.177)
    })
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0.127,0.132,-0.392,9.285,0.302,0.343,1.676],
      source:[-2.764,-0.514,0.038,2.611,0.162,0.243],
      shafts:[-1.348,0.581,-0.036,5.466,0.363,0.398,1.372],
      channel:[1.653,-0.577,-0.075,5.913,0.331,0.257,1.719]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{source,shafts,channel},update,view}
}
