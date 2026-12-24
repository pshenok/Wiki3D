import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0.1,0,4.8,6.8,0.37,0.12])
  const {oval,tube,batch}=scene()
  const cap=w.detail('cap',[0,-2.15,.31],[0,-2.15,.31,2.93,2.93,0.31,0.22])
  const growth=w.detail('growth',[.4,-.5,.5],[.4,-.5,.5,3.24,3.24,0.31,0.22])
  const hairs=w.detail('hairs',[-.81,1.53,.34],[-.81,1.53,.34,4.57,4.57,0.31,0.22])

  oval(cap,[0,-2.05,0],[.8,.92,.8],0xff9440,32)
  for(let i=0;i<10;i++){
    const a=i*TAU/10
    for(let j=0;j<2;j++)oval(cap,[.68*cos(a),-1.96+.31*j,.68*sin(a)],[.21,.32,.21],j?0xffbc65:0xf89146)
  }
  let y=-1.52
  // Short cells near the tip and longer ones farther back.
  for(const h of [.18,.2,.26,.39,.58,.71,.71,.71,.7]){
    const g=y<.62?growth:hairs
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      oval(g,[.54*cos(a),y+h*.5,.54*sin(a)],[.189,h*.705,.189],i%2?0xffdb91:0xf2ba7e)
    }
    y+=h
  }
  tube(growth,[[0,-1.6,0],[0,2.9,0]],.405,0xff9c54,4,24)
  for(let i=0;i<80;i++){
    const a=i*2.4,y=.97+.024*i,d=1.6+.42*sin(7*a)
    tube(hairs,[[.6*cos(a),y,.6*sin(a)],[1.04*cos(a),y-.16,1.04*sin(a)],[d*cos(a+.21),y+.18*sin(i),d*sin(a+.21)]],t=>.069-.05*t,0xffecb9,11,6)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
