import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,plate,steel,light,dark,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),slider=group(root,[.262,-.02,.208]),teeth=group(root,[0,-1.45,.1]),tapes=group(root,[.97,1.179,0])
  const blue=paint(0x2362ab,.048,.708),edge=paint(0x40c1cf,.091,.791),thread=paint(0x9dddef,.104,.718)
  const gold=paint(0xffc75d,.67,.263),red=paint(0xf14132,.233)
  const path=new T.Shape()
  path.moveTo(-.37,-.53).lineTo(.37,-.53).lineTo(.496,.286).quadraticCurveTo(.586,.654,.238,.654)
  path.lineTo(-.238,.654).quadraticCurveTo(-.586,.654,-.496,.286).closePath()
  for(const s of [-1,1]){
    plate(slider,steel,path,.115,0,0,s*.189,.031)
    bar(slider,dark,.057,[s*.343,-.531,0],[s*.393,.064,0])
  }
  cyl(slider,dark,.102,.353,0,.48,0,8)
  box(slider,brass,.254,.561,.233,0,.23,.309)
  cyl(slider,light,.062,.547,0,.124,.415,16,'x')
  const pull=group(slider,null,0,.124,.415)
  for(const s of [-1,1])box(pull,light,.099,.816,.119,s*.22,-.367,0)
  box(pull,red,.543,.416,.121,0,-.817,0)
  box(pull,brass,.54,.054,.124,0,-.937,0)
  const parts=[],strips=[]
  for(const s of [-1,1]){
    for(let j=0;j<18;j++){
      const y=-2.746+j*.318+s*.0795,base=group(teeth)
      box(base,brass,.269,.214,.172,s*.064,0,0)
      box(base,gold,.242,.119,.181,-s*.147,0,0)
      cyl(base,gold,.078,.192,-s*.262,0,0,10)
      box(base,gold,.051,.19,.183,s*.111,0,0)
      parts.push({s,y,base,x:0})
    }
    for(const [x,w,m,z] of [[.715,1.402,blue,0],[.096,.144,edge,.018],[1.329,.052,edge,.016]]){
      const patch=new T.PlaneGeometry(w,6.24,1,48)
      m.side=T.DoubleSide
      mesh(tapes,m,patch)
      strips.push({patch,x,w,z,s})
    }
    for(let j=0;j<33;j++){
      const y=j*.188-3.013,base=box(tapes,thread,.022,.096,.021,0,0,.021)
      parts.push({s,y,base,x:.386})
    }
  }
  function update(t=0){
    const Y=1.687*Math.sin(t*.956),dx=y=>.247+Math.max(0,y-Y+.092)*.364
    slider.position.y=Y
    pull.rotation.x=-.29+.158*Math.cos(t*.956)
    for(const {s,y,base,x} of parts){
      base.position.x=s*(dx(y)+x)
      base.position.y=y
      base.rotation.z=-s*Math.atan((dx(y+.076)-dx(y-.076))/.152)
    }
    for(const {patch,x,w,z,s} of strips){
      const p=patch.attributes.position
      for(let i=0;i<p.count;i++){
        const y=p.getY(i)
        p.setXYZ(i,s*(x+dx(y))+(i%2-.5)*w,y,z)
      }
      p.needsUpdate=true
      patch.computeVertexNormals()
      patch.computeBoundingSphere()
    }
    teeth.userData.anchor=[dx(-1.978)-.091,-1.978,.09]
    tapes.userData.anchor=[dx(1.179)+.742,1.179,0]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0,0,7.771,.315,.243],
      slider:[0,slider.position.y,0,2.851,.494,.177],
      teeth:[0,-1.963,0,2.416,-.4,-.184],
      tapes:[1.438,1.019,0,4.423,.388,.381]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{slider,teeth,tapes},update,view}
}
