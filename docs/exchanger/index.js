import {exhibit} from '../lib/exhibit.js'
import {paint,group,cyl,plate,circle,steel,dark,teal,brass,copper} from '../gears/parts.js'
import {T,surface} from '../lib/forms.js'
import {flange} from '../ballvalve/index.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,0,0,7.967,4.577,.461,.29])
  const tubes=w.detail('tubes',[1.146,.536,.51],[.94,.197,.424,4.126,3.324,.747,.315])
  const shell=w.detail('shell',[-2.037,1.58,0],[-1.949,.264,0,4.136,4.024,.497,.349])
  const baffles=w.detail('baffles',[0,-.804,.898],[0,0,0,5.81,3.543,.38,.352])
  const blue=paint(0x277e96)
  blue.side=T.DoubleSide
  surface(shell,blue,(u,v)=>[5.18*(u-.5),1.24*cos(v*PI),-1.24*sin(v*PI)],12,44)
  for(const s of [-1,1]){
    cyl(tubes,steel,1.254,.112,s*2.476,0,0,56,'x')
    cyl(shell,blue,1.237,.736,s*2.89,0,0,48,'x')
    flange(shell,2.641*s,.987,blue)
    cyl(tubes,copper,.386,.569,s*3.547,0,0,32,'x')
    cyl(tubes,dark,.303,.023,s*3.836,0,0,32,'x')
    cyl(shell,teal,.341,.639,-2.036*s,s*1.496,0,32,'y')
    cyl(shell,blue,.489,.117,-2.036*s,s*1.822,0,32,'y')
    cyl(shell,dark,.308,.132,-2.036*s,s*1.822,0,32,'y')
  }
  const tube=(y,z)=>{
    cyl(tubes,copper,.09,5.122,0,y,z,20,'x')
    for(const s of [-1,1])cyl(tubes,brass,.135,.139,s*2.367,y,z,20,'x')
  }
  tube(0,0)
  for(const n of [6,12])circle(n,n*.073,tube)
  for(let i=-1;i<=1;i++){
    const section=new T.Shape()
    const a=.984
    section.absarc(0,0,1.19,a,2*PI-a,false)
    section.closePath()
    const baffle=group(baffles,null,i*1.298,0,0)
    baffle.rotation.y=PI/2
    baffle.rotation.z=i?PI/2:-PI/2
    plate(baffle,steel,section,.069,0,0,0)
  }
  return w
}
