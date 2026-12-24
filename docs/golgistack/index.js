import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,7.51,6.21,0.36,0.38])
  const {group,oval,sheet,batch}=scene()
  const cis=w.detail('cis',[-1.42,1.4,.21],[-1.42,1.4,.21,4.24,4.24,0.31,0.22])
  const sacs=w.detail('sacs',[.56,.08,.61],[.56,.08,.61,4.92,4.92,0.31,0.22])
  const trans=w.detail('trans',[1.47,-1.39,.33],[1.47,-1.39,.33,4.07,4.07,0.31,0.22])

  for(let j=-3;j<=3;j++){
    const g=j>1?cis:j< -1?trans:sacs
    const c=j>1?0x43cfb6:j< -1?0xfb9f43:0x2683d3
    const at=(u,v)=>{
      const x=(2*u-1)*(2.43+.171*sin(j*1.48))
      const z=(.324+.75*sin(PI*u)**.35)*sin(v)
      const y=.44*j+.11*x*x+.16*z*z+(.137+.094*cos(2*PI*u))*cos(v)-.263
      return [x,y,z]
    }
    sheet(g,36,60,(u,v)=>at(v,u*TAU),c,true)
    for(const u of [0,1])oval(g,at(u,PI),[.244,.271,.321],c,18).position.y+=.232
  }
  // The carrier paths are schematic. Cargo sorting is not a fixed conveyor.
  for(const sign of [-1,1]){
    const g=sign>0?cis:trans
    for(let j=0;j<7;j++){
      const carrier=group(g)
      oval(carrier,[0,0,0],.167+.06*cos(j),sign>0?0x4fdccb:0xf69335,16)
      const x=sin(j*5+.1)*1.91
      w.motion.push(t=>{
        const f=(t*.33+j/7)%1,d=sign>0?1-f:f
        carrier.position.set(x+.66*sin(j)*d,sign*(1.49+1.079*d)+.091*x*x-.243,.681*cos(7*j)+.28*sin(t*.73+j))
        carrier.scale.setScalar(.5+.5*sin(f*PI))
      })
    }
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
