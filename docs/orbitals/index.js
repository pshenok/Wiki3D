import {collection,metal,bead,mesh,T,gold,aqua,sky} from '../lib/forms.js'

// Schematic contours of real orbitals. The colors distinguish opposite signs.
export function create(){
  return collection([['sphere',0],['pair',1],['clover',2],['ring',3]],(p,k)=>{
    const colors=[metal(aqua),metal(gold)]
    if(!k)bead(p,metal(sky),.92,0,0,0,42)
    if(k===3)mesh(p,colors[1],new T.TorusGeometry(.61,.21,24,60)).rotation.x=Math.PI/2
    if(k===2){
      for(const x of [-1,1])for(const y of [-1,1]){
        const obj=bead(p,colors[x*y>0?1:0],1,.476*x,.476*y,0,32)
        obj.scale.set(.66,.36,.36)
        obj.rotation.z=x*y*Math.PI/4
      }
    }else if(k){
      for(const y of [-1,1])bead(p,colors[k===1&&y<0?1:0],1,0,y*.646,0,36).scale.set(k===1?.465:.345,.632,k===1?.465:.345)
    }
    return t=>p.rotation.set(.26+.18*Math.sin(t*.74),.48*Math.sin(t*.64),k===1?-.43:k===3?.36:0)
  },2.84)
}
