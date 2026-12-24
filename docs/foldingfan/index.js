import * as T from '../lib/three.module.min.js'
import {group,mesh,box,cyl,bead,paint,brass,copper,teal} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,1.9,0,8.32,4.93,.24,.29])
  const fan=w.detail('leaf',[.08,3.5,.1],[0,2.98,0,7.93,3.93,.18,.31])
  const ribs=w.detail('sticks',[-1,.92,0],[0,1.21,0,4.67,3.35,.21,.28])
  const guard=w.detail('guards',[1.84,1.13,.12],[0,1.45,0,8.22,4.34,-.27,.18])
  const joint=w.detail('pivot',[0,0,.19],[0,.13,0,2.57,2.13,.35,.23])
  const wood=paint(0xce7442),ivory=paint(0xffedbe),red=paint(0xe95349)
  const N=16
  cyl(joint,brass,.17,.436)
  for(const s of [-1,1]){
    cyl(joint,copper,.111,.065,0,0,.226*s)
    bead(joint,teal,.079,0,0,.257*s)
  }
  const strips=[]
  for(let i=0;i<=N;i++){
    const isGuard=i===0||i===N
    const g=group(isGuard?guard:ribs,null,0,0,.016*(i-N/2))
    box(g,isGuard?wood:ivory,isGuard?.186:.09,isGuard?4.19:3.89,.014,0,isGuard?1.952:1.841,0)
    box(g,brass,.036,1.368,.021,0,1.121,0)
    if(isGuard)for(let j=0;j<6;j++)cyl(g,brass,.053,.027,0,2.29+.3*j,0,10)
    strips.push(g)
  }
  const cloth=[]
  for(let i=0;i<2*N;i++){
    const palette=[brass,i%2?teal:paint(0x3187ad),ivory,i%2?red:copper,brass]
    const rr=[1.873,1.96,3.417,3.52,3.894,3.955]
    for(let j=0;j<5;j++){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(new Array(12).fill(0),3))
      geo.setIndex([0,1,3,0,3,2])
      const mat=palette[j].clone()
      mat.side=T.DoubleSide
      mesh(fan,mat,geo).frustumCulled=false
      cloth.push({i,geo,lo:rr[j],hi:rr[j+1]})
    }
  }
  w.motion.push(t=>{
    const a=.785+.552*cos(t*1.12)
    const point=(i,r)=>{
      const theta=a*(i/N-1),b=i%2?sqrt(.087**2-(sin(a/N))**2):0
      return [r*sin(theta),r*cos(theta),.016*(i/2-N/2)+r*b+.014]
    }
    strips.forEach((obj,i)=>obj.rotation.z=a*(1-2*i/N))
    guard.userData.anchor=point(2*N,2.4)
    ribs.userData.anchor=point(6,1.41)
    for(const {i,geo,lo,hi} of cloth){
      const v=geo.attributes.position
      v.setXYZ(0,...point(i,lo));v.setXYZ(1,...point(i+1,lo))
      v.setXYZ(2,...point(i,hi));v.setXYZ(3,...point(i+1,hi))
      v.needsUpdate=true
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
    }
  })
  w.update()
  return w
}
