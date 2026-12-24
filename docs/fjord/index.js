import {T,exhibit,mesh,box,paint,random,ink,bar,path} from '../lib/weather.js'
import {surface} from '../lib/forms.js'
const {sin,cos,exp}=Math
export function create(){
  const w=exhibit([0,.46,0,9.87,8.79,-.574,.531])
  const side=w.detail('valley',[-1.95,.53,2.25],[0,.22,1.2,7.5,5.6,.16,.24])
  const water=w.detail('fjord',[.06,.07,1.28],[0,.24,0,5.74,7.13,.14,.91])
  const ledge=w.detail('hanging',[2.41,1.45,-.46],[2.12,1.37,-.55,4.37,3.53,-.82,.39])
  const falls=w.detail('waterfall',[1.99,.64,-.46],[1.91,.76,-.42,2.95,2.57,-.53,.16])
  const seed=random(61)
  const center=z=>.21*sin(z*1.1),cut=(s,z)=>s===1?exp(-((z+.46)**2)/.26):0
  const wall=(s,z,i)=>{
    const h=cut(s,z),d=.17*sin(3.61*z+s)+.077*cos(8*z)
    const x=[0,.95,1.35,1.71,1.983,2.31,2.68,3.15,3.59][i]
    const y=[-1.28,-1.19,-.86,-.1,.76,1.58,2.05,2.61,2.24][i]
    const height=i<5?y:y+(i===5?.251:.4)*(sin(z*2+s)+.41*cos(z*6.2))
    return [center(z)+s*(x+(i>1?d*.54:0)),i>=5?height*(1-h)+1.45*h:height,z]
  }
  function stone(color){
    const m=paint(color,.04,.89)
    m.flatShading=true;m.side=T.DoubleSide
    return m
  }
  const levels=[0x34526d,0x426680,0x55748e,0x798a84,0x638577,0x658475,0x87a08a,0x8b9f9b]
  const blend=(a,b,v)=>a.map((x,i)=>x+(b[i]-x)*v)
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      for(const [start,end] of [[-3.26,-.94],[-.94,.02],[.02,3.26]]){
        const part=s===1&&i>=5&&start===-.94?ledge:side
        surface(part,stone(levels[i]),(u,v)=>wall(s,start+(end-start)*u,i+v),Math.round(9*(end-start)),1)
      }
      for(const z of [-3.26,3.26]){
        surface(side,stone(0x405368),(u,v)=>{
          const a=blend(wall(s,z,i),wall(s,z,i+1),u)
          return [a[0],a[1]*(1-v)-1.56*v,z]
        },1,1)
      }
    }
    surface(side,stone(0x405368),(u,v)=>{
      const a=wall(s,u*6.52-3.26,8)
      return [a[0],a[1]*(1-v)-1.56*v,a[2]]
    },64,1)
    for(let j=0;j<36;j++){
      const z=seed()*6.21-3.11
      if(cut(s,z)>.04)continue
      const [x,y]=wall(s,z,6),h=.167+.361*seed()
      mesh(side,paint(j%2?0x145b54:0x246751),new T.ConeGeometry(.112,h,7),x+.14*seed()*s,y+h*.34,z)
    }
  }
  box(side,stone(0x3c4959),7.2,.037,6.52,0,-1.56,0)
  const sea=paint(0x187ca6,.11,.18)
  sea.side=T.DoubleSide
  surface(water,sea,(u,v)=>{
    const z=6.52*u-3.26
    return [center(z)+4.23*(v-.5),0,z]
  },62,2)
  for(const z of [-3.259,3.259]){
    const glass=ink(0x15abdf,.55)
    for(const s of [-1,1])for(let i=0;i<4;i++)surface(water,glass,(u,v)=>{
      const a=blend(wall(s,z,i),wall(s,z,i+1),u)
      return [a[0],Math.min(a[1],0)*(1-v),z+.009*Math.sign(z)]
    },6,1)
  }
  const white=ink(0xc5f3ff)
  for(let j=-1;j<=1;j++){
    const z=-.46+.068*j
    path(ledge,ink(0x61cef9),u=>[3.5-1.39*u,1.501,z+.041*sin(u*5)],.05,35)
    const stream=u=>[2.19-.697*u,1.485-1.461*u*u,z-.039]
    path(falls,ink(0x87deff),stream,.036,36)
    for(let i=0;i<7;i++){
      const drop=bar(falls,white,.021,[0,-.036,0],[0,.036,0],7)
      w.motion.push(t=>drop.position.set(...stream((i/7+t*.87+j*.021+1)%1)))
    }
  }
  for(let i=0;i<28;i++)bar(water,ink(0x88cdec),.012,[-.09,0,0],[.16,0,.05],6).position.set(2.51*seed()-1.255,.02,6.26*seed()-3.13)
  return w
}
