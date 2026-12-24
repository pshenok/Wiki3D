import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,6.29,6.29,-0.53,0.35])
  const {oval,tube,rim,sheet,batch}=scene()
  const zest=w.detail('zest',[-2.39,.31,-.12],[-2.39,.31,-.12,4.08,4.08,-.84,.39])
  const pith=w.detail('pith',[1.99,.13,0],[1.99,.13,0,3.74,3.74,.74,.28])
  const segments=w.detail('segments',[0,.14,.11],[0,.14,.11,5.61,5.61,.02,.07])

  sheet(zest,88,28,(u,v)=>[2.713*cos(TAU*u)*cos(v*PI/2),2.713*sin(TAU*u)*cos(v*PI/2),-2.52*sin(v*PI/2)],0xf07d12,true)
  for(let i=0;i<353;i++){
    const a=i*2.4,v=i/353,r=sqrt(1-v*v)
    oval(zest,[2.713*cos(a)*r,2.713*sin(a)*r,-2.52*v],.043,0xffaf21,8)
  }
  rim(zest,a=>[2.67*cos(a),2.67*sin(a),0],.083,0xff8d13)
  oval(pith,[0,0,-.043],[2.642,2.642,.142],0xffe5b1,55)
  for(let j=0;j<10;j++){
    const a=j*TAU/10
    for(let i=0;i<5;i++){
      const b=a+(i+.64)*.119
      for(let k=0;k<4;k++){
        const r=.461+.52*k
        oval(segments,[r*cos(b),r*sin(b),.129],[.36,r*.063,.135],(j+i+k)%3?0xff9c17:0xffba21,14).rotation.z=b
      }
    }
    tube(pith,[[0,0,.12],[2.34*cos(a),2.34*sin(a),.12]],.033,0xffefbe,7)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
