import {T,box,metal,mesh,bead,collection} from '../lib/forms.js'
const {sin,floor}=Math
export function create(){
  return collection([['igneous',0],['sedimentary',1],['metamorphic',2]],(g,k)=>{
    const minerals=[0x3b4156,0xffd0b6,0xaaa9a6,0xc78370,0x635973].map(metal)
    let seed=274
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    if(k===0){
      box(g,minerals[2],1.94,1.62,1.59)
      for(let i=0;i<8;i++)for(let j=0;j<7;j++)for(let d=0;d<6;d++){
        if(i&&i!==7&&j&&j!==6&&d&&d!==5)continue
        const m=minerals[floor(rand()*5)]
        const b=mesh(g,m,new T.IcosahedronGeometry(.159+rand()*.079),.266*(i-3.5),.247*(j-3),.29*(d-2.5))
        b.rotation.set(rand()*3,rand()*4,rand()*2)
      }
    }
    if(k===1){
      const layers=[0xad582a,0xe9a453,0xf7ca84,0x974033].map(metal)
      for(let j=0;j<9;j++)box(g,layers[(j*3)%4],2.19,.195,1.72,0,.196*(j-4),0)
      for(let j=0;j<102;j++){
        const b=bead(g,layers[j%4],.036+.062*rand(),2.04*(rand()-.5),.887,1.51*(rand()-.5),10)
        b.scale.set(1.18,.65,1)
      }
    }
    if(k===2){
      for(let i=0;i<34;i++){
        const x=2.22*(i/33-.5)
        for(let j=0;j<13;j++){
          const m=minerals[[0,4,2,1,2,4][j%6]]
          box(g,m,.071,.122,1.69,x,.122*(j-6)+.186*sin(4*x+.063*j),0)
        }
      }
    }
    return t=>g.rotation.set(.39+.14*sin(.66*t),.43+t*.163,.04)
  },3.36)
}
