import * as T from '../lib/three.module.min.js'
import {group,box,cyl,plate,paint,brass,copper,teal,steel,light,dark,tau} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,asin}=Math
export function create(){
  const w=exhibit([0,0,0,6.62,4.48,.42,.29])
  const left=w.detail('input',[-2.14,0,.31],[-1.58,-.36,0,4.12,3.6,.94,.38])
  const disk=w.detail('disc',[0,1.11,0],[0,0,0,4.87,4.16,-.69,.26])
  const right=w.detail('output',[2.14,0,.31],[1.8,.36,0,4.57,3.61,-.74,.16])
  const radius=1.346,half=.174
  for(const sign of [-1,1]){
    const g=sign<0?left:right,finish=sign<0?teal:brass
    g.position.y=.36*sign
    cyl(g,finish,radius,.35,sign*.636,0,0,64,'x')
    cyl(g,finish,.724,.46,sign*1.01,0,0,42,'x')
    cyl(g,steel,.369,1.79,sign*2.044,0,0,42,'x')
    box(g,light,1.63,.102,.167,sign*2.084,.36,0)
    cyl(g,dark,.225,.026,sign*2.951,0,0,32,'x')
    const bar=box(g,light,.231,2.47,.316,sign*.347,0,0)
    if(sign>0)bar.rotation.x=PI/2
    for(let i=0;i<8;i++){
      const a=i*tau/8
      cyl(g,i?steel:copper,.094,.058,sign*.829,1.122*cos(a),1.122*sin(a),6,'x')
    }
    // Two circular segments on each face form a slot through the disc rim.
    const cap=new T.Shape(),cut=asin(half/radius)
    cap.absarc(0,0,radius,cut,PI-cut,false)
    cap.closePath()
    for(let i=0;i<2;i++){
      const node=group(disk,null,sign*.307,0,0)
      node.rotation.x=i*PI+(sign<0?PI/2:0)
      plate(node,paint(0xff6362),cap,.232,0,0,0,.009).rotation.y=PI/2
    }
  }
  cyl(disk,copper,radius,.39,0,0,0,66,'x')
  w.motion.push((t,id)=>{
    const a=.88*t
    const gap=id ? .97 : .59*(.5+.5*cos(.83*t))**2
    const hubs=[left,right]
    hubs.forEach((p,i)=>{
      p.position.x=i?gap:-gap
      p.rotation.x=a
    })
    disk.rotation.x=a
    // Intersection of the two perpendicular guide axes in the YZ plane.
    disk.position.set(0,.36*cos(2*a),.36*sin(2*a))
  })
  return w
}
