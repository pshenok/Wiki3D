import {globe} from '../jupiter/index.js'
import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,mesh,bead,steel,light} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,-.79,0,5.19,6.31,.22,-.45])
  const shell=w.detail('crust',[-.55,.73,1.59],[0,0,0,4.55,4.55,-.43,.53])
  const cracks=w.detail('stripes',[.34,-1.81,.14],[0,-1.69,0,3.64,3.44,.27,-1.412])
  const jets=w.detail('jets',[0,-2.79,0],[0,-2.61,0,4.8,3.09,.22,.06])
  const {sin,cos,sqrt}=Math
  globe(shell,1.918,(x,y,z)=>{
    const n=sin(54*x+sin(33*y)+z*31)+cos(z*26+y*17+sin(x*21))+cos(65*x+43*y)
    const c=new T.Color(0x95c5df).lerp(new T.Color(0xf6ffff),.68+.111*n)
    return [c,.0043*n]
  },144)
  const trench=paint(0x2380ae,.16)
  for(let i=0;i<4;i++){
    const points=Array.from({length:28},(_,j)=>{
      const x=(i-1.5)*.349+.065*sin(j*.35)+.024*cos(21*j+i),z=(j-13.5)*.081
      return new T.Vector3(x,-sqrt(1.934**2-x*x-z*z),z)
    })
    mesh(cracks,trench,new T.TubeGeometry(new T.CatmullRomCurve3(points),65,.05,6))
    for(let j=0;j<45;j++){
      const origin=points[[5,13,22][j%3]]
      const mote=bead(jets,j%2?steel:light,.023+.009*(j%3),0,0,0,8)
      w.motion.push((t,id)=>{
        const u=(t*.38+i*.27+j*.044)%1
        mote.position.copy(origin).addScaledVector(origin,u*.91).add(new T.Vector3(u*.57*sin(j),-u*.27*cos(32*j),u*.59*cos(j)))
        mote.scale.setScalar(id==='stripes'?.2:1-u*u)
      })
    }
  }
  return w
}
