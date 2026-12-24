import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0.15,0,5.94,6.36,0.42,0.25])
  const {group,oval,tube,rim,batch}=scene()
  const shoots=w.detail('shoots',[.43,-.74,.66],[.43,-.74,.66,3.99,3.99,0.31,0.22])
  const seta=w.detail('seta',[-.29,1.14,.32],[-.29,1.14,.32,3.31,3.31,0.31,0.22])
  const capsule=w.detail('capsule',[.32,2.48,.08],[.32,2.48,.08,3.69,3.69,0.31,0.22])

  for(let i=0;i<15;i++){
    const a=2.4*i,r=.44*sqrt(i),x=r*cos(a),z=r*sin(a),y=.25+.32*sin(4*i)
    tube(shoots,[[x,-2.24,z],[x,y,z]],.065,0x657825,5)
    for(let j=0;j<14;j++){
      const b=a+j*2.4,h=-1.83+(y+1.83)*j/14
      const leaf=oval(shoots,[x+.235*cos(b),h,z+.235*sin(b)],[.116,.45,.175],j%3?0x6cbb31:0xb2d936,10)
      leaf.rotation.order='YXZ'
      leaf.rotation.y=-b
      leaf.rotation.z=-.74
    }
    if(i>5)continue
    const h=2.18+.402*sin(i*4),d=x+.36*cos(i)
    tube(seta,[[x,y-.26,z],[x+.07,1.48,z],[d,h,z]],.048,0xcb6734,21)
    const g=group(capsule,[d,h,z])
    g.rotation.z=-.83
    oval(g,[0,.224,0],[.167,.399,.167],0xb36c21,21)
    rim(g,v=>[.151*cos(v),.438,.151*sin(v)],.029,0xf6bf54,24)
    oval(g,[0,.535,0],[.132,.129,.132],0xf0a340)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
