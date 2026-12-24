import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bead,trim,annulus,circle,steel,dark,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),oak=paint(0xa3582b,.053,.64),ash=paint(0xdd9347,.02,.61)
  const water=paint(0x188dc6,.19,.23),foam=paint(0x77e5ff,.04,.36),brown=paint(0x773c22,.132,.525)
  const flume=group(root,[-1.816,2.791,.38]),buckets=group(root,[1.874,.41,.708])
  const axle=group(root,[0,0,1.769]),rotor=group(buckets)
  box(root,water,8.85,.16,4.018,-.72,-2.508,0)
  for(let j=0;j<24;j++)box(root,foam,.49+.31*Math.sin(2*j),.018,.048,-4.491+(j*2.41)%7.82,-2.424,-1.79+(j*.885)%3.63)
  for(const s of [-1,1]){
    const frame=group(root,null,0,-2.422,s*1.25)
    box(frame,oak,1.827,.223,.481,0,.111,0)
    box(frame,brown,.397,2.386,.362,0,1.193,0)
    for(const k of [-1,1])box(frame,ash,.216,1.891,.254,k*.416,.977,0).rotation.z=k*.385
    box(frame,dark,.667,.492,.462,0,2.41,0)
    cyl(frame,steel,.39,.461,0,2.418,0,28)
    box(flume,oak,4.48,.452,.139,-2.525,2.789,s*.527)
    for(let j=0;j<3;j++)box(flume,brown,.251,5.18,.213,-4.48+j*1.67,.096,s*.569)
    const face=group(rotor,null,0,0,s*.681)
    annulus(face,oak,1.641,2.2,.147)
    trim(face,dark,2.159,.038,0,0,s*.081)
    trim(face,ash,1.717,.044,0,0,s*.084)
    circle(8,.993,(x,y,a)=>{
      box(face,ash,1.568,.196,.191,x,y,0).rotation.z=a
      cyl(face,dark,.071,.249,x*1.84,y*1.84,0,8)
    })
    cyl(face,brown,.492,.279)
    trim(face,brass,.38,.04,0,0,s*.154)
  }
  cyl(axle,brown,.225,3.826)
  for(const s of [-1,1]){
    cyl(axle,dark,.311,.253,0,0,s*1.853)
    cyl(axle,brass,.127,.133,.132,0,s*1.964)
  }
  cyl(rotor,oak,1.724,1.244,0,0,0,48)
  const cells=[]
  circle(20,1.937,(x,y,a)=>{
    const b=group(rotor,null,x,y,0)
    b.rotation.z=a
    box(b,ash,.535,.087,1.29,0,-.248,0).rotation.z=-.303
    cells.push([a,box(b,water,.348,.413,1.137,-.028,.013,0)])
  })
  box(flume,brown,4.48,.125,1.064,-2.525,2.576,0)
  box(flume,water,4.48,.176,.932,-2.525,2.726,0)
  const run=Array.from({length:60},(_,i)=>bead(flume,i%4?water:foam,.081,0,0,0,8))
  function update(t=0){
    rotor.rotation.z=axle.rotation.z=-t*.578
    for(const [a,cell] of cells){
      const angle=a+rotor.rotation.z
      cell.visible=Math.cos(angle)>.085&&Math.sin(angle)>-.703
      cell.scale.x=.85+.141*Math.sin(angle)
    }
    run.forEach((b,i)=>{
      const f=(t*1.833+i*.097)%1
      b.position.set(-.322+.778*f,2.737-.698*f*f,(i%7-3)*.119)
    })
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-.718,.204,0,10.685,.652,.324,1.36],
      flume:[-1.617,2.344,0,5.925,-.563,.438,1.62],
      buckets:[1.273,.476,0,4.848,.945,.376],
      axle:[0,0,1.182,2.977,.728,.269]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{flume,buckets,axle},update,view}
}
