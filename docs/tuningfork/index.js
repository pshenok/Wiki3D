import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,brass,dark,steel,box,mesh,trim,paint} from '../gears/parts.js'
import {T,path} from '../lib/forms.js'
const {PI,sin,cos}=Math
const red=paint(0xcf3441,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,0.07,0,4.41,8.47,0.47,0.23])
  const arms=w.detail('arms',[0.73,1.28,0.212],[0.73,1.28,0.212,4.51,4.51,0.33,0.32])
  const tips=w.detail('tips',[-0.91,3.55,0.13],[-0.91,3.55,0.13,4.19,2.81,0.35,0.44])
  const stem=w.detail('stem',[0,-1.85,0.09],[0,-1.85,0.09,4.21,4.21,0.33,0.32])
  // Approximate the first bending mode with a clamped cubic profile.
  const bendAt=(u,t)=>.382*u*u*(3-u)*.5*sin(3.21*t)
  for(const sign of [-1,1]){
    const rod=mesh(arms,steel,new T.BoxGeometry(.37,4.22,.437,1,38,1),sign*.82,1.49,0)
    const geometry=rod.geometry,pos=geometry.attributes.position
    const start=pos.array.slice()
    const cap=box(tips,brass,.398,.212,.451,sign*.82,3.5,0)
    const mark=bead(tips,red,.119,sign*.82,3.5,.213)
    w.motion.push(t=>{
      for(let i=0;i<pos.count;i++){
        const u=start[3*i+1]/4.22+.5
        pos.setX(i,start[3*i]+sign*bendAt(u,t))
      }
      pos.needsUpdate=true
      geometry.computeVertexNormals()
      geometry.computeBoundingSphere()
      const x=sign*(.82+bendAt(.976,t))
      cap.position.x=mark.position.x=x
      cap.rotation.z=-sign*bendAt(1,t)*1.5/4.22
      if(sign<0)tips.userData.anchor=[x,3.5,.213]
    })
  }
  path(stem,steel,u=>[-.82*cos(PI*u),-.62-.82*sin(PI*u),0],.213,52)
  cyl(stem,steel,.177,2.19,0,-2.404,0,32,'y')
  cyl(stem,brass,.197,.557,0,-1.68,0,32,'y')
  for(let i=0;i<9;i++)loop(stem,dark,.18,-2.42-i*.109,0,0,.022)
  bead(stem,steel,.28,0,-3.51,0,24)
  return w
}
