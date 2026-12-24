import {exhibit} from '../lib/exhibit.js'
import {tau,bead,cyl,brass,teal,plate,group,mesh,trim,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {PI,sin,cos,sqrt}=Math
const red=paint(0xcf3441,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,0.19,0,5.4,7.54,0.15,0.34])
  const cavity=w.detail('cavity',[-1.31,-0.768,0.8],[-1.31,-0.768,0.8,4.71,4.71,0.33,0.32])
  const plug=w.detail('plug',[0,2.27,0.03],[0,2.27,0.03,2.87,2.87,0.31,0.4])
  const gas=w.detail('gas',[0.33,-0.77,0.31],[0.33,-0.77,0.31,4.17,4.17,0.33,0.32])
  // Cut away a quarter of the vessel to expose the moving air.
  const profile=[[0,-2.65],[1.891,-2.65],[1.891,-.11],[1.77,.39],[1.326,.754],[.662,.985],[.662,3.185],[.556,3.185],[.556,.842],[1.234,.623],[1.647,.241],[1.734,-.11],[1.734,-2.52],[0,-2.52]]
  const ring=profile.map(([x,y])=>new T.Vector2(x,y))
  const m=paint(0x146397,.29,.24)
  m.side=T.DoubleSide
  mesh(cavity,m,new T.LatheGeometry(ring,60,PI/4,PI*1.5))
  const face=new T.Shape(ring)
  for(const sign of [-1,1])plate(cavity,brass,face,.028,0,0,0,.004).rotation.y=sign===1?-PI/4:-.75*PI
  loop(cavity,brass,.61,3.17,0,0,.074)
  const slug=group(plug)
  for(let j=-1;j<=1;j++)for(let i=0;i<9;i++)bead(slug,brass,.115,.316*cos(i*tau/9),j*.2,.316*sin(i*tau/9),12)
  const up=group(plug,null,0,0,.9)
  cyl(up,red,.051,.63,0,0,0,18,'y')
  cyl(up,red,.16,.317,0,.412,0,18,'y',.009)
  const cloud=group(gas,null,0,-2.51,0)
  for(let j=0;j<6;j++)for(let i=0;i<20;i++){
    const a=i*2.399+j*.13,r=1.362*sqrt((i+.5)/20)
    bead(cloud,teal,.113,r*cos(a),.185+.488*j,r*sin(a),12)
  }
  w.motion.push(t=>{
    const y=2.019+.517*sin(t*2.16)
    slug.position.y=y
    up.position.y=y
    up.rotation.z=cos(t*2.16)<0?PI:0
    cloud.scale.y=1+.095*sin(t*2.16)
    plug.userData.anchor=[0,y,.52]
  })
  return w
}
