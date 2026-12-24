import {exhibit} from '../lib/exhibit.js'
import {bar,metal,bead,aqua,coral,cyl,casework,graphite,brass,nickel,dim,numeral} from '../lib/digital.js'
const edges=[[0,1,1],[1,2,2],[0,2,3],[3,4,4],[2,3,5],[1,3,6],[0,4,7],[2,4,8]]
export function connect(){
  let color=[0,1,2,3,4]
  const keep=[],frames=[]
  for(const [a,b,cost] of edges.slice().sort((a,b)=>a[2]-b[2])){
    const x=color[a],y=color[b]
    if(x!==y){
      color=color.map(c=>c===x?y:c)
      keep.push(cost)
    }
    frames.push({cost,keep:keep.slice()})
    if(keep.length===4)break
  }
  return frames
}
export function create(){
  const w=exhibit([0,0,0,8.8,6.47,.17,.25])
  w.interval=1.64
  const town=w.detail('vertices',[-3.38,-1.97,0],[0,0,0,8.55,6.18,.43,.28])
  const road=w.detail('weights',[1.51,1.16,0],[1.45,0,0,5.28,5.87,-.13,.24])
  const cycle=w.detail('cycle',[-1.58,-1.04,0],[-1.64,0,0,5.09,5.96,.27,.29])
  const pos=[[-3.3,-2,.4],[-2.48,2,-.39],[0,0,.28],[2.48,2,-.39],[3.3,-2,.4]]
  const teal=metal(aqua),red=metal(coral),frames=connect()
  for(const [x,y,z] of pos){
    cyl(town,casework,.48,.74,x,y,z)
    cyl(town,nickel,.38,.82,x,y,z)
    bead(town,teal,.305,x,y,z+.29)
  }
  edges.forEach(([a,b,n])=>{
    const g=n===3?cycle:road
    const [x,y,z]=pos[a].map((v,k)=>(v+pos[b][k])/2)
    const link=bar(g,dim,.126,pos[a],pos[b])
    const ring=cyl(g,brass,.38,.24,x,y,z+.09)
    cyl(g,graphite,.33,.275,x,y,z+.1)
    numeral(g,x,y,z+.266,.27)(n)
    w.motion.push(t=>{
      const {cost,keep}=frames[Math.min(frames.length-1,Math.floor(t/w.interval)%(frames.length+1))]
      link.material=ring.material=n===cost&&!keep.includes(n)?red:keep.includes(n)?teal:n<cost?casework:dim
      ring.scale.setScalar(n===cost?1.31:1)
    })
  })
  return w
}
