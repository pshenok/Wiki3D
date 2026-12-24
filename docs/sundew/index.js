import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,6.57,6.45,0.32,0.55])
  const {group,oval,tube,batch}=scene()
  const blades=w.detail('blades',[-1.21,-1.51,.39],[-1.21,-1.51,.39,4.69,4.69,-.28,.92])
  const drops=w.detail('drops',[1.29,-.92,.89],[1.29,-.92,.89,3.64,3.64,.61,1])
  const flowers=w.detail('flowers',[.6,2.1,0],[.6,2.1,0,3.64,3.64,0.31,0.22])

  for(let i=0;i<9;i++){
    const angle=i*TAU/9
    const polar=(x,y,z)=>[x*cos(angle)-z*sin(angle),y,x*sin(angle)+z*cos(angle)]
    tube(blades,[polar(0,-1.67,0),polar(.74,-1.57,0),polar(1.91,-1.25,0)],.069,0x719634,9)
    const leaf=oval(blades,polar(1.93,-1.28,0),[.708,.111,.479],0xadce45,21)
    leaf.rotation.y=-angle
    for(let j=0;j<24;j++){
      const a=j*2.4,r=sqrt(j/24),x=.65*r*cos(a),z=.43*r*sin(a)
      const start=polar(1.93+x,-1.235,z),end=polar(1.93+x*1.424,-.98+.171*r,z*1.56)
      tube(drops,[start,end],.02,0xc7283e,3,6)
      oval(drops,end,.074,j%4?0xf63b48:0xffaf62,9)
    }
  }
  tube(flowers,[[0,-1.71,0],[.18,.14,0],[-.18,1.76,0],[.17,2.45,0],[.86,2.63,0]],t=>.081-.041*t,0x859532)
  const nodes=[[.18,.14,0],[-.18,1.76,0],[.17,2.45,0],[.86,2.63,0]]
  for(let i=0;i<4;i++){
    const g=group(flowers,[[.23,1.16,.18],[-.52,1.9,.28],[.23,2.45,.21],[.83,2.67,.16]][i])
    tube(flowers,[nodes[i],g.position.toArray()],.049,0x79aa31,5)
    for(let j=0;j<5;j++){
      const a=j*TAU/5
      oval(g,[.229*cos(a),.229*sin(a),0],[.221,.14,.062],0xffc6de).rotation.z=a
    }
    oval(g,[0,0,.09],.129,0xffb54a)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
