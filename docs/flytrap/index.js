import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,max}=Math
export function create(){
  const w=exhibit([0,0.25,0,6.77,5.87,0.36,0.35])
  const {group,oval,tube,sheet,batch}=scene()
  const lobes=w.detail('lobes',[-.86,.58,0],[-.86,.58,0,4.24,4.24,-.52,.39])
  const hairs=w.detail('hairs',[.61,1,.14],[.61,1,.14,4.29,4.29,.37,.54])
  const fringe=w.detail('fringe',[1.66,1.94,.2],[1.66,1.94,.2,4.33,4.33,.43,.45])

  oval(lobes,[0,-1.41,0],[.59,1.59,.219],0x80b83d,27)
  tube(lobes,[[0,-2.85,.16],[0,-.88,.22],[0,.19,0]],.081,0xaccf43)
  for(const side of [-1,1]){
    const paired=[lobes,hairs,fringe].map(p=>group(p))
    const [g,b,c]=paired
    const at=(a,v)=>[side*2.45*v*cos(a),.13+.32*v*v,1.67*v*sin(a)]
    for(const [r,color] of [[1,0x8ece36],[.864,0xe84347]]){
      sheet(g,36,14,(u,v)=>{
        const [x,y,z]=at(PI*(u-.5),r*v)
        return [x,y+(r===1?0:.036),z]
      },color)
    }
    for(let i=0;i<16;i++){
      const a=(i/16-.478)*PI,P=at(a,1)
      const [x,y,z]=P
      tube(c,[P,[x+.16*side*cos(a),y+.271,z+.205*sin(a)],[x+.22*side*cos(a),y+.703,z+.263*sin(a)]],u=>.067-.058*u,0xb2d942,10)
      oval(c,P,.087,0x88c730,9)
    }
    for(let j=-1;j<=1;j++){
      const [x,y,z]=at(.76*j,.53)
      tube(b,[[x,y,z],[x-.09*side,y+.28,z],[x-.27*side,y+.79,z+.033]],u=>.059-.043*u,0xfde7a9,9)
    }
    w.motion.push(t=>{
      const angle=.447+.687*max(0,sin(t*1.14-2.1))**.44
      for(const p of paired)p.rotation.z=side*angle
    })
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
