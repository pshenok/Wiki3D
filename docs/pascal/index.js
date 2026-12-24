import {T,model,group,mesh,bar,box,bead,metal,ink} from '../lib/forms.js'
const {floor,min,cos}=Math
const digits=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd']
const lines={a:[0,1,1],b:[.5,.5,0],c:[.5,-.5,0],d:[0,-1,1],e:[-.5,-.5,0],f:[-.5,.5,0],g:[0,0,1]}
function number(parent,n,tint){
  const string=String(n)
  for(let i=0;i<string.length;i++){
    const dx=(i-(string.length-1)/2)*.223
    for(const segment of digits[Number(string[i])]){
      const [x,y,h]=lines[segment]
      box(parent,tint,h?.138:.03,h?.03:.135,.015,dx+.142*x,.154*y,.134)
    }
  }
}

export function create(){
  const {root,part,targets}=model()
  const ends=part('edges',[-2.21,-.733,0]),interior=part('rows',[.423,-1.86,0])
  const parents=part('parents',[.427,.739,0]),child=part('sum',[0,0,.053])
  const face=ink(0xf5fbff),contrast=ink(0x142849),rim=metal(0x264563)
  const gold=ink(0xffc652),green=ink(0x42e8b6),coral=ink(0xfa8156)
  const tiles=[]
  let last=[]
  for(let n=0;n<=7;n++){
    const next=[]
    for(let k=0;k<=n;k++){
      const value=(k===0||k===n)?1:last[k-1]+last[k]
      next.push(value)
      const edge=value===1,pair=n===3&&(k===1||k===2),focus=n===4&&k===2
      const base=pair?parents:focus?child:edge?ends:interior
      const g=group(base,null,(k-n/2)*.874,(4-n)*.746,0)
      const color=pair?gold:focus?green:edge?metal(0xb64f74):metal(0x225d96)
      mesh(g,rim,new T.CylinderGeometry(.428,.415,.212,6),0,0,-.014).rotation.x=Math.PI/2
      mesh(g,color,new T.CylinderGeometry(.38,.396,.057,6),0,0,.092).rotation.x=Math.PI/2
      number(g,value,pair||focus?contrast:face)
      tiles.push({n,k,g,pair,focus,edge})
    }
    last=next
  }
  const signals=[]
  for(const s of [-1,1]){
    bar(parents,gold,.026,[s*.296,.517,.16],[s*.141,.244,.16])
    signals.push(bead(child,coral,.064,0,0,.212))
  }
  function update(t=0,id=''){
    const u=(.772*t)%1
    for(const {n,k,g,edge,pair,focus} of tiles){
      const raise=id==='edges'?edge:id==='rows'?n===7:focus||pair
      g.position.z=raise?.09:0
      if(id==='edges'&&!edge)g.position.z=-.173
    }
    for(let j=0;j<2;j++)signals[j].position.set((j?1:-1)*(.294-.149*u),.517-.271*u,.283)
    child.position.z=.052*min(1,(1+cos(u*2*Math.PI))*.65)
  }
  function view(id){
    if(id==='parents'||id==='sum')return {center:[0,.44,0],span:3.396,yaw:0,pitch:.062}
    return {center:[0,.344,0],span:8.018,yaw:id?0:-.14,pitch:id?0:.155}
  }
  update()
  return {root,targets,update,view}
}
