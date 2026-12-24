import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,6.06,6.31,0.33,0.39])
  const {oval,tube,sheet,batch}=scene()
  const clove=w.detail('clove',[1.02,.02,1.33],[1.02,.02,1.33,4.46,4.46,.49,.28])
  const wrapper=w.detail('wrapper',[-1.68,-.51,0],[-1.68,-.51,0,5.31,5.31,-.81,.32])
  const base=w.detail('base',[0,-1.68,.83],[0,-1.68,.83,3.74,3.74,.34,-.54])

  for(let i=0;i<9;i++){
    const a=i*TAU/9
    sheet(clove,28,22,(u,v)=>{
      const r=sin(v*PI)**.51*(.83-.34*v),d=.12+1.183*cos(v*PI/2)+.93*r*cos(TAU*u)
      const e=r*.77*sin(TAU*u)
      return [d*cos(a)-e*sin(a),-1.52+3.53*v,e*cos(a)+d*sin(a)]
    },i%2?0xffe3b1:0xfff1d7,true)
  }
  for(let j=0;j<8;j++){
    sheet(wrapper,12,28,(u,v)=>{
      const a=-.61-3.51*(u+j)/8,d=.361+1.784*sin(PI*v**.77)**.81+.064*cos(u*TAU)
      return [d*cos(a),-1.73+3.96*v,d*sin(a)]
    },j%2?0xe7b49e:0xf2c6ae)
  }
  oval(wrapper,[0,1.54,0],[.338,1.046,.338],0xb5894a)
  oval(base,[0,-1.54,0],[1.64,.246,1.64],0xc78743,32)
  for(let i=0;i<53;i++){
    const a=i*2.4,d=.171*sqrt(i),x=d*cos(a),z=d*sin(a)
    tube(base,[[x,-1.64,z],[x*1.16,-2.08,z*1.16],[x*1.37+.16*sin(i),-2.44+.193*cos(i),z*1.38]],u=>.041-.035*u,0xd6b071,12)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
