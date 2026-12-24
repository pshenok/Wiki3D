import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0.1,0,5.75,5.81,0.53,0.83])
  const {oval,tube,rim,sheet,batch}=scene()
  const cortex=w.detail('cortex',[-1.9,.68,0],[-1.9,.68,0,4.17,4.17,-.51,.61])
  const bundles=w.detail('bundles',[.83,1.13,1.23],[.83,1.13,1.23,4.03,4.03,.55,.78])
  const pith=w.detail('pith',[0,1.18,0],[0,1.18,0,4.79,4.79,.23,1.2])

  // Outer sleeve, cut back to show the transport strands.
  for(let i=0;i<40;i++){
    const a=i*TAU/40
    tube(cortex,[[2.08*cos(a),-1.6,2.08*sin(a)],[2.08*cos(a),.51,2.08*sin(a)]],.183,i%2?0x37985a:0x53b966,4)
  }
  for(const [r,y,c] of [[1.97,.41,0xc0db79],[1.03,1.07,0xffde8f]]){
    const g=r>1.1?cortex:pith
    const at=(a,d,h)=>[d*cos(a*TAU),h,d*sin(a*TAU)]
    sheet(g,62,3,(u,v)=>at(u,r,-1.64+v*(1.64+y)),c,true)
    for(const h of [-1.64,y])sheet(g,62,3,(u,v)=>at(u,r*v,h),c,true)
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    for(const [d,s,c,h] of [[1.31,.202,0x167dbb,1.71],[1.72,.156,0xff6542,1.54]]){
      const x=d*cos(a),z=d*sin(a)
      tube(bundles,[[x,-1.57,z],[x,h,z]],s,c,4,12)
      rim(bundles,b=>[x+s*cos(b),h,z+s*sin(b)],.037,0xffeca1,18)
      oval(bundles,[x,h-.08,z],[s,.03,s],0x173c5d)
    }
  }
  for(let i=0;i<28;i++){
    const a=i*2.4,d=.16*sqrt(i)
    oval(pith,[d*cos(a),1.06,d*sin(a)],[.199,.13,.199],i%2?0xffecaf:0xffdb93)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
