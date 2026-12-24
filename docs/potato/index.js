import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0.05,0,7.63,5.53,0.25,0.42])
  const {group,oval,tube,batch}=scene()
  const tuber=w.detail('tuber',[.87,-.48,.81],[.87,-.48,.81,4.95,4.95,0.31,0.22])
  const eyes=w.detail('eyes',[1.51,.48,.47],[1.51,.48,.47,3.59,3.59,0.31,0.22])
  const stolon=w.detail('stolon',[-2.08,-.48,.16],[-2.08,-.48,.16,4.02,4.02,0.31,0.22])

  oval(tuber,[.81,-.44,0],[2.314,1.49,1.39],0xd9923b,41).rotation.z=.122
  const pos=(u,a)=>[.81+2.31*u,-.44+.241*u+1.47*sqrt(1-u*u)*cos(a),1.39*sqrt(1-u*u)*sin(a)]
  for(let i=0;i<120;i++){
    const u=i/61-.98
    oval(tuber,pos(u,i*2.4),.047,0xb27031,8)
  }
  for(let i=0;i<12;i++){
    const p=pos(.82-.128*i,i*2.4)
    const g=group(eyes,p)
    oval(g,[0,0,0],[.183,.121,.156],0x81502b)
    oval(g,[.06,.044,.037],.102,0xf1c566)
    if(i!==0&&i!==3)continue
    tube(g,[[0,0,0],[.12,.42,.16],[-.09,.846,.21],[.046,1.23,.19]],u=>.124-.061*u,0xb8c655,19)
    for(const k of [-1,1])oval(g,[k*.151,1.24+k*.083,.19],[.142,.34,.117],0x60a33d).rotation.z=-.511*k
  }
  tube(stolon,[[-3.34,.59,-.32],[-2.8,-.48,.19],[-2.08,-.69,.1],[-1.18,-.74,.05]],t=>.13+.088*t,0xf5c765)
  for(let i=0;i<5;i++)tube(stolon,[[-2.66,-.496,.18],[-2.94+.16*i,-.96,.4],[-3.32+.24*i,-1.57,.54*sin(i)]],u=>.043-.038*u,0xffdb96,12)
  for(const g of Object.values(w.targets))batch(g)
  return w
}
