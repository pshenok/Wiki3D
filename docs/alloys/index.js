import {collection,bead,metal,sky,gold,coral} from '../lib/forms.js'
export function create(){
  return collection([['host',0],['replace',1],['gap',2]],(p,mode)=>{
    const host=metal(sky),guest=metal(gold),small=metal(coral)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      const swap=mode===1&&(2*i-3*j+k+7)%7===0
      bead(p,swap?guest:host,.317,i*.663,j*.663,k*.663,22)
    }
    if(mode===2)for(const i of [-1,1])for(const j of [-1,1])for(let k=0;k<3;k++){
      const point=[.3315*i,.3315*j,.663*i*j]
      bead(p,small,.14,...point.slice(k).concat(point.slice(0,k)),18)
    }
    return t=>p.rotation.set(.32,-.39+t*.19,.06)
  },3.02)
}
