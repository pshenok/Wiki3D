import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,bead,trim,cyl,tau,dark,charcoal,steel,brass} from '../gears/parts.js'
const {sin,cos}=Math
const green=metal(0x237943),black=metal(0x192332)
function wheel(w,p,x,y,z,r,d,m,rate=0){
  const s=z>0?1:-1,g=group(p,null,x,y,z)
  cyl(g,black,r,d)
  for(let i=0;i<24;i++){
    const k=group(g)
    k.rotation.z=i*tau/24
    box(k,charcoal,r*.157,.105*r,d*1.015,0,r,0)
  }
  cyl(g,m,r*.62,d*1.052)
  cyl(g,dark,r*.254,d*1.09)
  for(let i=0;i<8;i++)bead(g,steel,r*.055,r*.381*cos(i*tau/8),r*.381*sin(i*tau/8),s*d*.529,8)
  w.motion.push(t=>g.rotation.z=-t*rate/r)
}
export function create(){
  const w=exhibit([0,0.7,0,8.55,6.02,-0.611,0.351])
  const a=w.detail('wheels',[-1.46,0,1.339],[-1.46,0,1.339,4.774,3.96242,0.46,0.32])
  const b=w.detail('hood',[1.642,0.777,0.788],[1.642,0.777,0.788,4.139,3.43537,0.723,0.32])
  const c=w.detail('hitch',[-2.925,0.033,0],[-2.925,0.033,0,3.82,3.1706,-0.79,0.32])

  for(const s of [-1,1]){
    wheel(w,a,-1.379,.073,s*1.347,1.288,.719,brass,1.21)
    wheel(w,a,2.147,-.424,s*1.046,.825,.539,brass,1.21)
    box(b,green,2.252,.144,.909,-1.384,1.529,s*1.296)
    bar(c,steel,.086,[-1.78,-.238,.622*s],[-3.285,-.247,s*.856])
    bar(c,dark,.061,[-1.98,.624,.458*s],[-2.916,-.247,s*.793])
    bead(c,brass,.115,-3.285,-.247,s*.856)
  }
  box(b,green,4.721,.638,1.59,.29,.2,0)
  box(b,green,2.83,1.027,1.513,1.608,.934,0)
  for(let j=-3;j<=3;j++)box(b,black,.062,.787,.096,3.036,.962,j*.196)
  cyl(b,black,.107,1.279,.882,1.997,-.213,18,'y')
  box(b,black,.779,.193,.796,-1.405,.893,0)
  box(b,dark,.185,.777,.807,-1.736,1.189,0)
  bar(b,dark,.061,[-.364,.569,0],[-.617,1.397,0])
  trim(b,dark,.317,.046,-.617,1.397,0).rotation.x=1.23
  bar(c,brass,.078,[-1.997,.892,0],[-3.231,.694,0])
  bead(c,steel,.127,-3.231,.694,0)
  return w
}
