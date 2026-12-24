import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,5.69,5.69,0.58,0.42])
  const {group,oval,rim,sheet,batch}=scene()
  const envelope=w.detail('envelope',[1.86,.91,-.31],[1.86,.91,-.31,3.98,3.98,1.07,.48])
  const chromatin=w.detail('chromatin',[-.83,1.34,.12],[-.83,1.34,.12,3.91,3.91,-.28,.34])
  const nucleolus=w.detail('nucleolus',[.16,-.16,.67],[.16,-.16,.67,3.74,3.74,.25,.18])

  const p=(a,b,r)=>[r*cos(a)*cos(b),r*sin(a)*cos(b),-r*sin(b)]
  for(const [r,c] of [[2.465,0x694aad],[2.24,0xb59cdf]]){
    sheet(envelope,80,29,(u,v)=>p(TAU*u,v*PI/2,r),c,true)
    rim(envelope,a=>p(a,0,r),.076,c)
  }
  for(let i=0;i<51;i++){
    const a=i*2.4,b=.16+1.27*(i/51)**1.7
    const aperture=group(envelope,p(a,b,2.463))
    aperture.rotation.order='ZXY'
    aperture.rotation.z=a-PI/2
    aperture.rotation.x=-b
    oval(aperture,[0,0,0],[.147,.046,.147],0x271147)
    rim(aperture,v=>[.189*cos(v),.011,.189*sin(v)],.051,0xe8b7fd,19)
  }
  for(let j=0;j<4;j++){
    const path=u=>{
      const a=TAU*(u+j*.053),r=1.41+.344*sin(7*a+j*1.71)+.13*sin(21*a+j)
      return [r*cos(a),r*sin(a),.15+.34*cos(a*5+j*1.19)-.29*j]
    }
    rim(chromatin,a=>path(a/TAU),.061,j%2?0xeb7cd6:0x976aed,170)
    for(let k=0;k<38;k++)oval(chromatin,path(k/38),.084,0xffb3da,9)
  }
  oval(nucleolus,[.16,-.16,-.1],[.935,.866,.811],0x2766c5,34)
  for(let i=0;i<90;i++){
    const a=i*2.4,b=i/45-1,d=sqrt(1-b*b)
    oval(nucleolus,[.16+.887*d*cos(a),-.16+.848*b,.794*d*sin(a)-.1],.087,i%2?0x4c87db:0x68bbec,9)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
