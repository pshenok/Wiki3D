import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,mesh,box,cyl,trim,plate,paint,steel,dark,charcoal,brass,copper,tau} from '../gears/parts.js'

export function create(){
  const w=exhibit([-.22,.32,0,5.65,6.54,.43,.325])
  const b=w.detail('body',[.32,-.82,.83],[0,-.95,0,4.58,3.34,.86,.31])
  const s=w.detail('shackle',[-1.04,1.36,0],[-.49,1.17,-.4,5.78,5.35,.36,.79])
  const k=w.detail('cylinder',[0,-2.31,0],[0,-2.16,0,3.41,2.49,.27,-1.24])
  const blue=paint(0x2476a9)
  for(let i=0;i<11;i++){
    const sh=new T.Shape()
    sh.moveTo(-1.45,-.83).lineTo(1.45,-.83).quadraticCurveTo(1.85,-.83,1.85,-.43)
    sh.lineTo(1.85,.43).quadraticCurveTo(1.85,.83,1.45,.83)
    sh.lineTo(-1.45,.83).quadraticCurveTo(-1.85,.83,-1.85,.43)
    sh.lineTo(-1.85,-.43).quadraticCurveTo(-1.85,-.83,-1.45,-.83)
    for(const x of [-1.04,1.04]){
      const hole=new T.Path()
      hole.absarc(x,0,.323,0,tau,true)
      sh.holes.push(hole)
    }
    plate(b,i===0||i===10?dark:blue,sh,.19,0,-2.126+.2*i,0,.025).rotation.x=-Math.PI/2
  }
  for(const x of [-1.478,1.478])for(const z of [-.49,.49])cyl(b,steel,.109,2.307,x,-1.128,z,24,'y')
  for(const x of [-1.04,1.04])trim(b,brass,.331,.054,x,-.01,0).rotation.x=Math.PI/2
  const pivot=group(s,null,-1.04)
  for(const x of [0,2.08]){
    const bottom=x?-.53:-1.52
    cyl(pivot,steel,.268,1.354-bottom,x,(bottom+1.354)/2,0,36,'y')
  }
  mesh(pivot,steel,new T.TorusGeometry(1.04,.268,24,64,Math.PI),1.04,1.354,0)
  cyl(k,brass,.66,.198,0,-2.223,0,44,'y')
  cyl(k,copper,.435,.228,0,-2.233,0,44,'y')
  box(k,charcoal,.136,.069,.595,0,-2.326,0)
  box(k,charcoal,.256,.069,.142,.081,-2.326,.1)
  w.motion.push(t=>{
    const u=1-Math.cos(1.36*t)
    pivot.position.y=.79*Math.min(1,u)
    s.userData.anchor=[-1.04,1.36+pivot.position.y,0]
    pivot.rotation.y=1.27*Math.max(0,u-1)
  })
  w.update(0)
  return w
}
