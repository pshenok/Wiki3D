import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,trim,circle,steel,light,dark,charcoal,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),red=paint(0xd94e24),oak=paint(0xb86a32,.074,.582)
  const axle=group(root,[0,0,.371],-2.754,0,0)
  const handles=group(root,[6.183,1.654,1.356],-2.754,0,0),load=group(handles,[2.351,1.249,.66])
  trim(axle,charcoal,.754,.236,0,0,0,54)
  cyl(axle,red,.596,.36)
  cyl(axle,steel,.149,1.127)
  circle(26,.958,(x,y,a)=>box(axle,dark,.075,.116,.316,x,y,0).rotation.z=a)
  for(const s of [-1,1]){
    trim(axle,light,.509,.04,0,0,.195*s)
    cyl(axle,dark,.108,.136,0,0,.588*s,6)
    bar(handles,oak,.114,[-.243,-.062,s*.331],[6.237,1.667,s*1.273])
    bar(handles,teal,.137,[5.219,1.395,s*1.124],[6.339,1.696,s*1.291])
    bar(handles,steel,.079,[2.671,.689,s*.761],[3.427,-.924,s*.861])
    bar(handles,steel,.079,[3.427,-.924,s*.861],[3.927,-.924,s*.882])
    bar(handles,steel,.079,[3.927,-.924,s*.882],[3.667,.991,s*.902])
    bar(handles,steel,.064,[.673,.202,s*.451],[1.924,.962,s*.914])
    bar(handles,oak,.121,[1.489,.405,s*.574],[1.515,.972,s*.511])
  }
  box(load,teal,2.48,.147,1.786,2.599,1.037,0)
  const top=[[.12,2.214,1.287],[4.226,2.214,1.287],[4.226,2.214,-1.287],[.12,2.214,-1.287]]
  const floor=[[1.379,1.028,.888],[3.838,1.028,.888],[3.838,1.028,-.888],[1.379,1.028,-.888]]
  const m=paint(0x1db488);m.side=T.DoubleSide
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...top[i],...top[j],...floor[i],...floor[j]],3))
    g.setIndex([0,1,2,1,3,2]);g.computeVertexNormals()
    mesh(load,m,g)
    bar(load,teal,.062,top[i],top[j])
  }
  const rocks=[dark,steel,paint(0x9b866a,.064,.915)]
  for(let j=0;j<20;j++){
    const x=1.155+.68*(j%5),y=1.561+(j>=15?.621:.073*Math.cos(j)),z=((Math.floor(j/5)%3)-1)*.636
    mesh(load,rocks[j%3],new T.DodecahedronGeometry(.484),x,y,j>=15?.194:z).rotation.set(j,j*.31,j*.153)
  }
  function update(t=0){handles.rotation.z=.135*(1-Math.cos(t*1.58))}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,1.119,0,9.374,.752,.322,1.391],
      axle:[-2.74,0,0,2.874,-.611,.199],
      load:[-.592,2.113,0,5.723,.437,.631],
      handles:[1.752,1.631,0,5.944,.758,.438]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{axle,load,handles},update,view}
}
