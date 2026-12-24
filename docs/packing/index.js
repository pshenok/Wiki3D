import {collection,bead,bar,metal,ink,aqua,sky,gold} from '../lib/forms.js'
export function create(){
  return collection([
    ['simple',sky],['body',gold],['face',aqua]
  ],(g,c)=>{
    const h=.86,m=metal(c),center=metal(0xff8669),wire=ink(0xafcbec)
    for(const x of [-h,h])for(const y of [-h,h])for(const z of [-h,h]){
      const v=[x,y,z]
      bead(g,m,.23,x,y,z,20)
      v.forEach((u,i)=>{if(u<0)bar(g,wire,.019,v,v.map((a,j)=>j===i?h:a),7)})
    }
    if(c===gold)bead(g,center,.33,0,0,0,24)
    if(c===aqua)for(const s of [-h,h])for(let i=0;i<3;i++){
      const v=[0,0,0]
      v[i]=s
      bead(g,center,.24,...v,20)
    }
    return t=>g.rotation.set(.39,-.54-t*.12,.04)
  },3.47)
}
