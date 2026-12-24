import {collection,metal,bead,frosted,coral,sky,ink,path,tau} from '../lib/forms.js'
export function create(){
  return collection([['protium',1],['deuterium',2],['tritium',3]],(p,n)=>{
    const dots=metal(coral),neutrons=metal(sky)
    const radius=[0,0,.302,.352][n]
    for(let i=0;i<n;i++){
      const a=tau*i/n+.24
      bead(p,i?neutrons:dots,.321,radius*Math.cos(a),radius*Math.sin(a),0,32)
    }
    bead(p,frosted(0x77cfee,.105),1.05,0,0,0,36)
    for(let i=0;i<3;i++){
      const ring=path(p,ink(0x89e6fc,.52),u=>[1.058*Math.cos(u*tau),1.058*Math.sin(u*tau),0],.009,64,true)
      ring.rotation.y=i*Math.PI/3
    }
    return t=>p.rotation.set(.24,.58*Math.sin(t*.5),.36)
  },2.58)
}
