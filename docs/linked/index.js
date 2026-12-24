import {exhibit} from '../lib/exhibit.js'
import {group,box,numeral,metal,casework,brass,ink,light,graphite,bead,sky,mint,gold,coral,path,bar,T} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,0,0,8.98,6.31,.36,.27])
  w.interval=1.45
  const head=w.detail('head',[-3.55,1.13,.34],[-2.43,1.03,0,4.6,3.56,.25,.29])
  const nodes=w.detail('node',[-.91,1.12,.44],[0,1.11,0,4.5,2.83,-.34,.31])
  const links=w.detail('next',[2.8,.27,.09],[2.4,.34,0,4.26,5.79,.42,.12])
  const stop=w.detail('null',[-.69,-1.41,.29],[-1.22,-1.33,0,4.25,2.53,.13,.32])
  const points=[[-2.91,1.24,0],[-.36,1.24,0],[2.26,1.24,0],[1.73,-1.36,0],[-1.34,-1.36,0]]
  points.forEach(([x,y,z],i)=>{
    const g=group(i===0?head:i===4?stop:nodes,null,x,y,z)
    box(g,metal([coral,sky,mint,gold,sky][i]),1.43,1.24,.84,-.21,0,0)
    numeral(g,-.26,0,.441,.55,ink(0xfeffff),casework)([2,7,3,6,1][i])
    box(g,casework,.493,1.22,.84,.787,0,0)
    const glint=box(g,light,1.94,.107,.91,0,-.683,0)
    w.motion.push(t=>glint.visible=Math.floor(t/w.interval)%5===i)
    if(i===4){
      bar(g,ink(0xffae43),.044,[.61,-.48,.458],[.962,.48,.458]);return
    }
    const [a,b]=points[i+1],from=[x+.787,y,.5]
    const end=i<2?[a-.98,b,.28]:[a,b+.699,.022]
    const pts=i<2?[from,[x+1.19,y,.83],end]:[from,[x+1.63,y-.45,.59],[x+.61,y-.97,.758],[a,b+1.12,.58],end]
    const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)))
    path(links,brass,u=>curve.getPoint(u).toArray(),.053,30)
    bead(links,light,.096,...from,12)
    const arrow=new T.Mesh(new T.ConeGeometry(.146,.32,12),brass)
    links.add(arrow)
    const v=curve.getTangent(1).normalize()
    arrow.position.copy(curve.getPoint(1)).addScaledVector(v,-.142)
    arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)
  })
  return w
}
