import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0.14,0,7.61,6.05,0.33,0.27])
  const {group,oval,tube,rim,batch}=scene()
  const rhizome=w.detail('rhizome',[-.33,-.36,.497],[-.33,-.36,.497,5.08,5.08,0.31,0.22])
  const shoots=w.detail('shoots',[1.41,1.47,.04],[1.41,1.47,.04,4.12,4.12,0.31,0.22])
  const roots=w.detail('roots',[-1.724,-1.36,1.1],[.74,-1.62,.61,4.55,4.55,0.31,0.22])

  for(const [x,z,a,l] of [[-.33,0,0,2.74],[-1.34,.86,-1.11,1.29],[1.03,-.91,-.94,1.49],[1.96,.72,.86,1.46],[-2,-.76,.94,1.41]]){
    const g=group(rhizome,[x,-.39,z])
    g.rotation.y=-a
    oval(g,[0,0,0],[l,.578,.69],0xd59a54,26)
    for(let i=-3;i<=3;i++){
      const v=i/4.2,r=sqrt(1-v*v)
      rim(g,b=>[v*l+.073*sin(b),r*.58*cos(b),.69*r*sin(b)],.041,0xbb8042,19)
    }
    for(let j=0;j<4;j++){
      const d=j*.39-.63
      tube(roots,[[x+d*.3,-.71,z],[x+d*.61,-1.36,z+.24*cos(j)],[x+d,-2.05+.45*sin(x+j),z+.3*sin(j)]],u=>.091-.078*u,0xf5d7a1,16)
    }
  }
  for(const [x,z,h] of [[1.42,-1.18,2.19],[-1.86,1.49,.64],[2.64,1.39,.51]]){
    tube(shoots,[[x,-.31,z],[x-.08,.62*h,z],[x+.14,h,z]],u=>.243-.163*u,0x86a639)
    for(const j of [-1,1])oval(shoots,[x+.39*j,h*.79+.22*j,z],[.21,h*.49,.171],0x62ad39,21).rotation.z=-j*.57
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
