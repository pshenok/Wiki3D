import * as T from '../lib/three.module.min.js'
import {group,paint,box,bar,bead,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),terraces=group(root,[2.82,-0.893,-0.327]),stairs=group(root,[0,-0.696,2.54]),temple=group(root,[0,1.446,-0.336])
  const stone=paint(0xdfb178,.112,.65),sand=paint(0xffda9f,.14,.641),brick=paint(0xb15d37,.117,.643),wood=paint(0x743620,.147,.53)

  const terracesMat=paint(0xd48148,.148)
  for(const [w,h,d,y,z] of [[5.72,1.487,4.121,-1.004,-.713],[4.19,.794,2.695,.139,-.986],[2.798,.493,1.764,.781,-1.146]]){
    box(terraces,terracesMat,w,h,d,0,y,z)
    box(terraces,stone,w+.034,.098,d+.034,0,y+h/2-.049,z)
    for(const s of [-1,1])for(let i=0;i<9;i++){
      box(terraces,stone,.137,h,.113,(i-4)*(w-.18)/8,y,z+s*d/2)
      box(terraces,brick,.082,h,.108,s*w/2,y,z+(i-4)*(d-.18)/8)
    }
  }
  const flight=(x,z,a,w,n,h,d,y)=>{
    const row=group(stairs,null,x,y,z)
    row.rotation.y=a
    for(let i=0;i<n;i++){
      box(row,brick,w,(i+1)*h,.147,0,(i+1)*h/2,(n-i-.5)*d)
      box(row,sand,w,.036,d,0,(i+1)*h,(n-i-.5)*d)
    }
    for(const s of [-1,1])bar(row,stone,.068,[s*w/2,.083,d*n],[s*w/2,n*h+.056,0],8)
  }
  flight(0,1.986,0,.921,16,.093,.137,-1.748)
  for(const s of [-1,1])flight(.413*s,1.687,s*Math.PI/2,.64,16,.093,.147,-1.748)
  box(stairs,brick,1.018,1.484,.714,0,-1.008,1.662)
  for(const s of [-1,1])box(stairs,stone,.192,.746,.477,s*.397,.111,1.585)
  box(stairs,sand,1.142,.172,.573,0,.496,1.585)
  flight(0,.365,0,.613,8,.1,.122,-.264)
  flight(0,-.282,0,.543,5,.097,.124,.538)
  box(temple,teal,1.747,.742,1.136,0,1.399,-1.156)
  box(temple,brass,1.838,.115,1.212,0,1.783,-1.156)
  box(temple,wood,.332,.58,.07,0,1.303,-.569)
  for(const s of [-1,1])box(temple,brass,.112,.743,.138,s*.763,1.396,-.567)
  const marker=bead(stairs,teal,.1,0,0,0)
  function update(t=0){
    const u=(t%4)/4
    marker.position.set(0,-1.538+u*1.488,4.178-u*2.192)
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-0.31,0.112,8.917,0.577,0.412,1.424],
      terraces:[0.166,-0.473,-0.385,7.841,1.05,0.334,1.33],
      stairs:[0,-0.506,1.979,6.122,0.315,0.463,1.215],
      temple:[0,1.221,-1.076,3.19,0.48,0.344]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{terraces,stairs,temple},update,view}
}
