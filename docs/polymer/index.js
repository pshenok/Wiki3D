import {collection,metal,bar,bead,gold,coral,aqua,grape} from '../lib/forms.js'
export function create(){
  return collection([['linear',0],['branched',1],['network',2]],(p,mode)=>{
    const main=metal(aqua),side=metal(gold),link=metal(coral)
    function chain(coords,m,attached=false){
      coords.forEach((point,i)=>{
        if(i||!attached)bead(p,m,.117,...point,18)
        if(i)bar(p,m,.049,coords[i-1],point,10)
      })
    }
    const strip=(y=0)=>Array.from({length:11},(_,i)=>[(i-5)*.245,y+.095*(-1)**i,.29*Math.sin(i*.85+y)])
    const line=strip()
    chain(line,main)
    if(mode===1)for(const i of [2,5,8]){
      const [x,y,z]=line[i],s=(-1)**i
      chain([line[i],[x+.06,y+s*.28,z],[x-.07,y+s*.54,z+.08],[x+.035,y+s*.81,z]],side,true)
    }
    if(mode===2)for(const y of [-.79,.79]){
      const row=strip(y)
      chain(row,metal(y>0?grape:gold))
      for(const i of (y>0?[2,8]:[0,5,10])){
        const mid=line[i].map((c,j)=>(c+row[i][j])/2)
        bar(p,link,.06,line[i],row[i])
        bead(p,link,.12,...mid,16)
      }
    }
    return t=>p.rotation.set(.32*Math.sin(t),.32*Math.cos(.8*t),.33)
  },3.22)
}
