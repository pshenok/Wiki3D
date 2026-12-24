import {bar,box,group,metal,bead,collection} from '../lib/forms.js'
import {ivory} from '../lib/kinetics.js'
const {sin,cos}=Math
// These three blocks are successive moments in one hypothetical outcrop.
export function create(){
  return collection([['buried',0],['cast',1],['exposed',2]],(g,k)=>{
    const sand=metal(0xd5955c),shale=metal(0x79535b),silt=metal(0xf3c583)
    for(let i=0;i<4;i++)box(g,[shale,sand,shale,silt][i],2.36,.172,1.73,0,-.699+i*.173,0)
    const shell=group(g,null,-.306,-.058,.213)
    const m=k?metal(0x88583f):ivory
    const centers=[],grains=[]
    for(let j=0;j<15;j++){
      const a=-1.14+j*2.28/14
      const end=[.809*sin(a),.099+.064*cos(a),.79*cos(a)-.21]
      centers.push(end)
      bar(shell,m,.064,[0,.036,-.406],end)
      bead(shell,m,.069,...end,10)
    }
    for(let j=1;j<centers.length;j++)bar(shell,m,.067,centers[j-1],centers[j])
    if(k===0){
      for(let j=0;j<54;j++){
        const grain=bead(g,j%2?sand:silt,.039)
        wisp(grain,j)
      }
    }
    function wisp(grain,i){
      grain.position.set(2.18*((i*.618)%1-.5),0,1.52*((i*.341)%1-.5))
      grains.push(grain)
    }
    if(k===1)for(let i=0;i<3;i++)box(g,i===1?shale:sand,2.36,.176,1.73,0,.61+i*.185,0)
    if(k===2)for(let i=0;i<4;i++)box(g,i%2?sand:shale,.86-.119*i,.181,1.73,.751+.059*i,.099+.183*i,0)
    return t=>{
      g.rotation.set(.545+.08*cos(t*.64),-.46+.16*sin(.69*t),0)
      grains.forEach((b,i)=>b.position.y=.125+1.09*(1-(t*.361+.19*i)%1))
    }
  },3.56)
}
