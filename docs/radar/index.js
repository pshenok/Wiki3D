import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,group,mesh,cyl,bar,trim,circle,steel,light,dark,teal} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,.06,0,5.06,6.08,.29,.28])
  const globe=w.detail('radome',[-1.75,1.37,0],[0,.64,0,4.97,4.97,-1.93,.4])
  const dish=w.detail('antenna',[.81,.41,.12],[0,.51,.09,3.52,3.5,.18,.42])
  const tower=w.detail('tower',[.78,-1.95,.78],[0,-1.87,0,3.73,2.54,.54,.09])
  const shell=new T.IcosahedronGeometry(2.13,4)
  const pos=shell.attributes.position
  const mat=paint(0xb4e2ee,.19)
  mat.side=T.DoubleSide
  mat.flatShading=true
  const keep=[]
  for(let i=0;i<pos.count;i+=3){
    if(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2)>.01)continue
    keep.push(i,i+1,i+2)
    for(let j=0;j<3;j++){
      const v=k=>[pos.getX(i+k),pos.getY(i+k)+.68,pos.getZ(i+k)]
      const a=v(j),b=v((j+1)%3)
      if(a[1]>=b[1])bar(globe,steel,.011,a,b,5)
    }
  }
  shell.setIndex(keep)
  mesh(globe,mat,shell,0,.68,0)
  const pivot=group(dish,null,0,.652,0)
  const bowl=paint(0xffb443)
  bowl.side=T.DoubleSide
  const profile=Array.from({length:21},(_,i)=>new T.Vector2(i*.071,i*i*.0012))
  mesh(pivot,bowl,new T.LatheGeometry(profile,48)).rotation.x=Math.PI/2
  trim(pivot,light,1.42,.052,0,0,.48)
  circle(4,1.42,(x,y)=>bar(pivot,dark,.026,[x,y,.48],[0,0,1.133]))
  cyl(pivot,teal,.164,.44,0,0,1.187)
  cyl(pivot,steel,.251,.09,0,0,1.02)
  cyl(dish,dark,.24,1.93,0,-.27,-.28,20,'y')
  cyl(tower,teal,1.32,.243,0,-1.293,0,32,'y')
  cyl(tower,steel,1.63,.149,0,-2.656,0,32,'y')
  for(let i=0;i<4;i++){
    const side=group(tower)
    side.rotation.y=i*Math.PI/2
    for(let j of [-1,1]){
      bar(side,steel,.044,[.79*j,-2.59,.79],[-.79*j,-1.4,.79])
    }
    bar(side,light,.094,[.79,-2.59,.79],[.79,-1.4,.79])
  }
  w.motion.push(t=>{
    dish.rotation.y=.68*Math.sin(t*.61)
    pivot.rotation.x=-.31-.12*Math.sin(t*.83)
  })
  return w
}
