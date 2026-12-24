import {T,collection,mesh,metal,sky,aqua,gold} from '../lib/forms.js'
export function create(){
  return collection([
    ['tetrix',gold],['carpet',sky],['sponge',aqua]
  ],(g,color)=>{
    const m=metal(color)
    m.flatShading=true
    const cube=new T.BoxGeometry(1,1,1),tetra=new T.TetrahedronGeometry(1,0)
    function split(x,y,z,s,n){
      if(!n){
        const obj=mesh(g,m,color===gold?tetra:cube,x,y,z)
        obj.scale.set(s,s,color===sky?.105:s)
        return
      }
      if(color===gold){
        const h=s/(2*Math.sqrt(3))
        for(const [a,b,c] of [[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]])split(x+a*h,y+b*h,z+c*h,s/2,n-1)
      }else{
        const h=s/3
        for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of color===sky?[0]:[-1,0,1]){
          if(color===sky?(a||b):Math.abs(a)+Math.abs(b)+Math.abs(c)>=2)split(x+a*h,y+b*h,z+c*h,h,n-1)
        }
      }
    }
    split(0,0,0,color===gold?1.83:2.13,color===gold?3:2)
    return t=>g.rotation.set(color===sky?.15:.34,color===sky?.28*Math.sin(t*.45):-.39-.13*t,.04)
  },3.24)
}
