import {exhibit} from '../lib/exhibit.js'
import {tau,bead,cyl,bar,brass,steel,box,trim,paint} from '../gears/parts.js'
import {T,surface} from '../lib/forms.js'
const {PI,sin,cos}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),skin=paint(0xffe2aa,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,0,0,4.44,8.06,0.71,0.18])
  const shell=w.detail('shell',[0,-2.02,0.377],[0,-2.02,0.377,4.38,4.38,0.33,0.32])
  const bridge=w.detail('bridge',[0,-1.74,1.23],[0,-1.74,1.23,3.45,3.45,0.33,0.32])
  const cords=w.detail('cords',[0,0.82,0.88],[0,0.82,0.88,5.62,5.62,0.33,0.32])
  const bowl=paint(0xa3491e)
  bowl.side=T.DoubleSide
  surface(shell,bowl,(u,v)=>[1.66*cos(u*tau)*sin(v*PI/2),-1.85+1.66*sin(u*tau)*sin(v*PI/2),.11-1.6*cos(v*PI/2)])
  cyl(shell,skin,1.66,.132,0,-1.85,.14,56)
  trim(shell,wood,1.65,.061,0,-1.85,.178)
  for(let i=0;i<29;i++)bead(shell,brass,.055,1.53*cos(i*tau/29),-1.85+1.53*sin(i*tau/29),.227)
  cyl(cords,wood,.154,6.93,0,.063,-.064,28,'y')
  for(const s of [-1,1])bar(shell,amber,.112,[s*.81,-2.36,.287],[s*.81,.63,.287])
  box(bridge,amber,.76,.521,.101,0,-1.77,.263)
  box(bridge,wood,.424,.184,1.483,0,-1.77,1.04)
  for(let i=0;i<21;i++){
    const y=.076+i*.153,s=i%2?-1:1
    const p=[s*.211,-1.72,.448+i*.063]
    loop(cords,brass,.173,y,0,-.064,.031)
    bar(cords,steel,.013,[s*.171,y,.042],p)
    bar(cords,steel,.013,p,[0,-3.25,.269])
    bead(bridge,skin,.034,...p,8)
  }
  return w
}
