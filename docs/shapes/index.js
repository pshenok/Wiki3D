import {collection,metal,bar,bead,coral,aqua,grape,gold,sky,tau} from '../lib/forms.js'
const {sin,cos,sqrt}=Math
export function create(){
  const tri=Array.from({length:3},(_,i)=>[cos(i*tau/3),0,sin(i*tau/3)])
  const axis=[[0,1,0],[0,-1,0]]
  const cross=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]
  const tetra=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(v=>v.map(x=>x/sqrt(3)))
  return collection([
    ['linear',cross.slice(0,2),sky],['planar',tri,gold],['tetrahedral',tetra,coral],
    ['bipyramid',[...tri,...axis],grape],['octahedral',[...axis,...cross],aqua]
  ],(p,points,color)=>{
    const m=metal(color),wire=metal(0x9eb0c5)
    bead(p,metal(0xeafaff),.324,0,0,0,24)
    for(const xyz of points){
      bead(p,m,.238,...xyz,20)
      bar(p,wire,.071,[0,0,0],xyz)
    }
    return t=>p.rotation.set(points.length===3?1.12:.42,points.length===2?.3*sin(t):.56+t*.22,.15)
  },2.8)
}
