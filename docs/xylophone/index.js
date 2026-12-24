import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,trim,steel,light,dark,copper,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),oak=paint(0xb4562c,.089,.522),cherry=paint(0x914424,.098,.469)
  const foam=paint(0x18b9af,.059,.706),gold=paint(0xf0b144,.59,.245)
  const bars=group(root,[-1.62,.117,1.201]),pipes=group(root,[-3.249,-1.492,.299])
  const mallet=group(root,[0,0,0])
  let flex
  for(let j=-6;j<=6;j++){
    const len=3.25-.188*j,x=.576*j,h=1.45-.117*j
    const barGeo=new T.BoxGeometry(.515,.169,len,1,1,28)
    mesh(bars,j===0?paint(0xd47c3d):j%2?oak:cherry,barGeo,x,0,0)
    if(!j)flex=barGeo
    for(const s of [-1,1]){
      const z=len*s*.274
      cyl(bars,dark,.057,.178,x,0,z,12,'y')
      cyl(bars,steel,.029,.191,x,0,z,12,'y')
    }
    cyl(pipes,gold,.216,h,x,-.264-h/2,0,22,'y')
    cyl(pipes,dark,.19,.029,x,-.258,0,22,'y')
    trim(pipes,light,.214,.019,x,-.267,0,22).rotation.x=Math.PI/2
    cyl(pipes,copper,.229,.086,x,-.264-h,0,24,'y')
  }
  for(const s of [-1,1]){
    box(root,teal,7.685,.191,.237,0,-.196,.891*s).rotation.y=.089*s
    for(const j of [-1,1]){
      const x=3.48*j,z=s*(.891-.309*j)
      bar(root,dark,.086,[x,-.203,z],[x,-2.641,s*1.049])
      box(root,steel,.42,.094,.286,x,-2.643,s*1.049)
    }
    box(root,dark,.167,.193,2.26,s*3.48,-2.538,0)
    box(root,dark,7.352,.143,.108,0,-.505,.287*s)
  }
  bead(mallet,foam,.243,0,0,0,26)
  bar(mallet,light,.053,[0,0,0],[2.013,.858,.696])
  bar(mallet,teal,.076,[1.916,.817,.663],[2.632,1.119,.911])
  const pos=flex.attributes.position,before=pos.array.slice()
  function update(t=0){
    const u=t%3.19,d=u-.88
    mallet.position.y=.329+Math.min(1,Math.abs(d)*1.29)**1.3
    const a=d<0?0:-.139*Math.sin(17*d)*Math.exp(-3*d)
    for(let j=0;j<pos.count;j++){
      pos.setY(j,before[3*j+1]+a*Math.cos(Math.PI*pos.getZ(j)/1.782))
    }
    pos.needsUpdate=true
    flex.computeVertexNormals()
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.242,0,9.719,-.533,.412,1.33],
      bars:[0,0,0,8.989,-.367,.866,1.39],
      mallet:[.794,1.061,.34,4.302,.363,.234,1.227],
      pipes:[-1.28,-1.139,0,5.757,-.341,-.344,1.31]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{bars,mallet,pipes},update,view}
}
