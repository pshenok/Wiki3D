import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bar,bead,trim,plate,circle,steel,light,dark,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),wheel=group(root,[0,-1.543,0]),pawl=group(root,[-1.31,.142,0],2.612,1.554,.051),pivot=group(root,[2.612,1.554,.388])
  const blue=paint(0x226caa),R=1.511,N=14
  const s=new T.Shape()
  for(let i=0;i<N;i++)for(let j=0;j<=10;j++){
    const r=R+.474*j/10,a=Math.PI/2+tau*(i+j/10)/N
    s[i+j===0?'moveTo':'lineTo'](r*Math.cos(a),r*Math.sin(a))
  }
  s.closePath()
  circle(6,.941,(x,y)=>{
    const hole=new T.Path()
    hole.absarc(x,y,.293,0,tau,true)
    s.holes.push(hole)
  })
  const spin=group(wheel)
  plate(spin,blue,s,.477,0,0,0,.017)
  trim(spin,teal,1.387,.044,0,0,.248)
  cyl(spin,brass,.531,.629)
  cyl(spin,dark,.364,.742,0,0,0,12)
  box(spin,steel,.461,.461,.976,0,0,0)
  bead(spin,light,.078,0,.438,.325)
  const arm=new T.Shape()
  arm.moveTo(-2.62,0).lineTo(-2.577,.391).quadraticCurveTo(-2.573,.593,-2.291,.579)
  arm.lineTo(.124,.264).lineTo(.15,-.241).lineTo(-2.137,.254).closePath()
  plate(pawl,brass,arm,.341,0,0,0,.023)
  cyl(pawl,brass,.318,.426)
  cyl(pivot,steel,.196,.789,2.612,1.554,0,28)
  cyl(pivot,dark,.108,.827,2.612,1.554,0,6)
  bar(pivot,dark,.293,[0,0,-.565],[2.612,1.554,-.565],20)
  function update(t=0){
    const a=t*1.347,u=a%1
    spin.rotation.z=-Math.floor(a)*tau/N-Math.min(1,u/.907)*tau/N
    const h=u<.907?u/.907:(1-u)/.093
    pawl.rotation.z=-Math.asin(h*.474/2.612)
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[.406,.098,0,6.652,.428,.216,1.16],
      wheel:[0,0,0,4.925,-.416,.275],
      pawl:[1.249,1.514,0,3.912,.297,.274,1.58],
      pivot:[2.521,1.576,0,1.989,.502,.243]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{wheel,pawl,pivot},update,view}
}
