import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,paint,cyl,steel,light,dark,charcoal,brass,teal,tau} from '../gears/parts.js'
const {sin,cos}=Math
function panel(g,x,y,z,w,h,n=6,k=3){
  const tile=paint(0x204798,.25,.24)
  box(g,steel,w,h,.052,x,y,z)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)
    box(g,tile,w/n-.022,h/k-.02,.023,x+w*((i+.5)/n-.5),y+h*((j+.5)/k-.5),z+.032)
}
export function create(){
  const w=exhibit([0,0.183,0,7.01,7.954,0.449,0.47])
  const shield=w.detail('shield',[-1.28,1.52,.642],[0,1.298,0,4.946,4.45,-.22,.736])
  const antennas=w.detail('fields',[2.62,1.95,0],[.85,1.61,.207,6.177,5.478,.419,.849])
  const cup=w.detail('cup',[0,1.09,2.195],[0,.714,1.724,3.37,3.381,-.62,.68])
  cyl(shield,brass,1.012,2.37,0,-.513,0,8,'y')
  cyl(shield,charcoal,1.052,.462,0,-1.25,0,8,'y')
  for(let j=0;j<8;j++){
    const a=j*tau/8
    bar(shield,steel,.044,[.868*cos(a),.612,.868*sin(a)],[1.346*cos(a+.3),1.169,1.346*sin(a+.3)])
  }
  cyl(shield,dark,2.01,.378,0,1.318,0,32,'y')
  cyl(shield,light,2.019,.073,0,1.54,0,32,'y')
  for(let i=0;i<4;i++){
    const arm=group(antennas)
    arm.rotation.y=i*tau/4+.321
    bar(arm,steel,.047,[.78,.527,0],[2.186,.953,0])
    bar(arm,brass,.052,[2.186,.953,0],[3.053,2.837,0])
    bead(arm,charcoal,.122,2.19,.953,0)
  }
  bar(antennas,steel,.051,[.473,-1.573,0],[.473,-3.518,0])
  bar(cup,steel,.077,[0,-.238,.802],[0,.76,2.274])
  cyl(cup,steel,.221,.432,0,.894,2.274,32,'y',.361)
  cyl(cup,charcoal,.301,.027,0,1.117,2.274,32,'y')
  for(let i=0;i<4;i++){
    const m=bead(cup,teal,.064)
    w.motion.push(t=>m.position.set(.152*cos(i*2),1.18+1.733*(1-(t*.619+i/4)%1),2.274+.152*sin(i*2)))
  }
  for(let s of [-1,1]){
    const g=group(shield,null,s*.96,.051,0)
    g.rotation.z=-s*1.101
    panel(g,s*.913,0,0,1.77,.883)
  }
  return w
}
