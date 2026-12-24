import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {bead,group,box,bar,trim,cyl,tau,dark,steel,brass} from '../gears/parts.js'
const {PI,sin,cos}=Math
const red=metal(0xd6492b),green=metal(0x237943),black=metal(0x192332)

export function create(){
  const w=exhibit([0,0.962,0,8.788,6.34,0.674,0.351])
  const a=w.detail('roll',[2.401,-0.378,0],[2.401,-0.378,0,4.45,3.6935,0.46,0.32])
  const b=w.detail('boiler',[0.238,1.333,0.354],[0.238,1.333,0.354,5.67,4.7061,0.46,0.32])
  const c=w.detail('rear',[-1.925,-0.06,1.014],[-1.925,-0.06,1.014,4.32,3.5856,0.46,0.32])

  const front=group(a,null,2.329,-.311,0)
  cyl(front,steel,.974,2.68)
  cyl(front,green,.791,2.701)
  cyl(front,brass,.226,2.81)
  for(const s of [-1,1]){
    for(let i=0;i<8;i++)bead(front,brass,.055,.611*cos(i*tau/8),.611*sin(i*tau/8),s*1.361)
    bar(a,dark,.109,[2.329,-.311,s*1.404],[2.329,1.151,s*1.367])
    const g=group(c,null,-1.793,0,1.136*s)
    cyl(g,steel,1.285,.904)
    cyl(g,black,1.057,.937)
    for(let j=0;j<12;j++)bar(g,red,.077,[0,0,s*.485],[1.036*cos(j*tau/12),1.036*sin(j*tau/12),s*.485])
    cyl(g,red,.279,1.177)
    w.motion.push(t=>g.rotation.z=-t/1.285)
  }
  bar(a,green,.156,[2.329,1.151,-1.367],[2.329,1.151,1.367])
  cyl(b,green,.724,4.566,.082,1.141,0,36,'x')
  for(let i=-2;i<=2;i++)trim(b,brass,.736,.041,i*.884,1.141,0).rotation.y=PI/2
  cyl(b,dark,.198,1.571,1.651,2.422,0,28,'y')
  cyl(b,black,.289,.194,1.651,3.211,0,28,'y')
  cyl(b,brass,.32,.434,.329,1.995,0,24,'y')
  trim(b,red,.635,.074,-.691,1.77,.861)
  box(c,green,1.446,.671,1.607,-2.382,.86,0)
  w.motion.push(t=>front.rotation.z=-t/.974)
  return w
}
