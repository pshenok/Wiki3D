import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,6.87,4.83,0.33,0.32])
  const {oval,rim,sheet,batch}=scene()
  const envelope=w.detail('envelope',[-2.53,.1,0],[-2.53,.1,0,3.87,3.87,-.51,.19])
  const stacks=w.detail('stacks',[.71,.34,.38],[.71,.34,.38,3.83,3.83,0.31,0.22])
  const stroma=w.detail('stroma',[-.52,-.69,.09],[-.52,-.69,.09,4.27,4.27,0.31,0.22])

  for(const s of [1,.931]){
    sheet(envelope,66,24,(u,v)=>[2.97*s*cos(TAU*u)*cos(v*PI/2),1.77*s*sin(TAU*u)*cos(v*PI/2),-1.62*s*sin(v*PI/2)],s===1?0x178549:0x79c34d,true)
    rim(envelope,a=>[2.97*s*cos(a),1.77*s*sin(a),0],.073,s===1?0x26a55d:0xa8e768)
  }
  oval(stroma,[0,0,-.13],[2.745,1.64,.21],0xcaed9c,44)
  for(let i=-2;i<=2;i++){
    const y=.24*cos(PI*i)
    for(let j=-3;j<=3;j++){
      const h=y+j*.194
      oval(stacks,[i,h,.41],[.43,.112,.45],j%2?0x0c743c:0x279541,24)
      rim(stacks,a=>[i+.428*cos(a),h,.41+.443*sin(a)],.029,0x6bce3d,28)
    }
    if(i<2)for(let j=-1;j<=1;j++)oval(stacks,[i+.5,.39*j,.38],[.57,.05,.178],0x329c51)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
