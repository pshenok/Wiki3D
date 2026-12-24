import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,6.49,6.44,0.29,0.17])
  const {oval,tube,rim,batch}=scene()
  const branches=w.detail('branches',[-.74,.55,.56],[-.74,.55,.56,4.31,4.31,0.31,0.22])
  const joints=w.detail('joints',[-.73,-1.32,.18],[-.73,-1.32,.18,3.06,3.06,0.31,0.22])
  const cone=w.detail('cone',[1.84,1.31,0],[1.84,1.31,0,3.21,3.21,0.31,0.22])

  for(let i=0;i<2;i++){
    const x=i?1.87:-.77,y=i?.965:2.72,r=i?.271:.186
    tube(joints,[[x,-2.81,0],[x,y,0]],r,i?0xd1b57e:0x759f3c,5,16)
    for(let j=0;j<7;j++){
      const h=-2.49+j*(y+2.08)/6
      rim(joints,a=>[x+r*cos(a),h,r*sin(a)],.082,i?0x7b5537:0x45482a,18)
      for(let k=0;k<9;k++){
        const a=k*TAU/9+.417*j
        const at=(d,v)=>[x+d*cos(a),h+v,d*sin(a)]
        tube(joints,[at(r,-.13),at(r+.085,.192)],u=>.085-.08*u,0x7f6434,4)
        if(i)continue
        const len=1.94-.183*j
        tube(branches,[at(r,.058),at(len*.55,.25),at(len,.85)],u=>.067-.049*u,0x82c941,12)
        oval(branches,at(len*.55,.25),.075,0x528634,8)
      }
    }
  }
  oval(cone,[1.87,1.59,0],[.412,.841,.412],0xb47939,21)
  for(let i=0;i<98;i++){
    const a=i*2.4,y=(i-48)/50,r=.4*sqrt(1-y*y)
    oval(cone,[1.87+r*cos(a),1.6+.821*y,r*sin(a)],.112,i%3?0xf0ae5b:0xc0803e,9)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
